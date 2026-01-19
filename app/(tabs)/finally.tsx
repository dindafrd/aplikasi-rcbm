import * as FileSystem from "expo-file-system/legacy"; // ✅ gunakan legacy
import * as IntentLauncher from "expo-intent-launcher";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../../utils/supabase";


export default function FinallyPage() {
  const router = useRouter();
  const { pdfPath, excelPath } = useLocalSearchParams<{ pdfPath?: string; excelPath?: string }>();

  const [localPdfUri, setLocalPdfUri] = useState<string | null>(null);
  const [localExcelUri, setLocalExcelUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔹 Fungsi helper umum untuk download file dari Supabase
  const downloadFromSupabase = async (filePath: string, folder: string) => {
    const { data: blobData, error } = await supabase.storage
      .from(folder)
      .download(filePath);

    if (error || !blobData) throw new Error("Gagal mengunduh dari Supabase.");

    const fileName = filePath.split("/").pop() || "file";
    const tempPath = FileSystem.documentDirectory + fileName;

    // Convert blob → base64
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        resolve(result.split(",")[1]);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blobData);
    });

    await FileSystem.writeAsStringAsync(tempPath, base64Data, {
      encoding: FileSystem.EncodingType.Base64,
    });

    let finalUri = tempPath;

    if (Platform.OS === "android") {
      try {
        const downloadsDir = `${FileSystem.cacheDirectory}Download/`;
        await FileSystem.makeDirectoryAsync(downloadsDir, {
          intermediates: true,
        });

        const downloadPath = `${downloadsDir}${fileName}`;
        await FileSystem.writeAsStringAsync(downloadPath, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        finalUri = downloadPath;
      } catch (err) {
        console.warn("Gagal simpan ke Download:", err);
      }
    }

    return finalUri;
  };

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        if (!pdfPath && !excelPath) {
          Alert.alert("File tidak ditemukan", "Path PDF dan Excel kosong.");
          setLoading(false);
          return;
        }

        const downloadFile = async (path: string, type: "pdf" | "excel") => {
          const { data: blobData, error } = await supabase.storage
            .from("reports")
            .download(path);

          if (error || !blobData) {
            console.error(`Download ${type} error:`, error);
            return;
          }

          const fileName = path.split("/").pop() || `laporan.${type}`;
          const tempPath = FileSystem.documentDirectory + fileName;

          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              resolve(result.split(",")[1]);
            };
            reader.onerror = reject;
            reader.readAsDataURL(blobData);
          });

          await FileSystem.writeAsStringAsync(tempPath, base64Data, {
            encoding: FileSystem.EncodingType.Base64,
          });

          if (type === "pdf") setLocalPdfUri(tempPath);
          else setLocalExcelUri(tempPath);
        };

        if (pdfPath) await downloadFile(pdfPath, "pdf");
        if (excelPath) await downloadFile(excelPath, "excel");
      } catch (err: any) {
        console.error("Download catch:", err);
        Alert.alert("Kesalahan", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFiles();
  }, [pdfPath, excelPath]);


  // ✅ Fungsi buka file
  const handleOpenFile = async (uri: string | null, type: string) => {
    if (!uri) {
      Alert.alert("File belum siap", "Tunggu file selesai diunduh.");
      return;
    }

    try {
      const mimeType =
        type === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
      const fileUri = uri.startsWith("file://") ? uri : `file://${uri}`;

      if (Platform.OS === "android") {
        const contentUri = await FileSystem.getContentUriAsync(fileUri);
        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          type: mimeType,
          flags: 1 | 0x10000000,
        });
      } else {
        Alert.alert("Buka Manual", "Silakan buka melalui aplikasi Files.");
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Gagal membuka file", "Pastikan aplikasi terkait tersedia.");
    }
  };

  // ✅ Fungsi share file
  const handleShareFile = async (uri: string | null, type: string) => {
    if (!uri) {
      Alert.alert("File tidak ditemukan", "Pastikan sudah diunduh.");
      return;
    }

    const shareUri = uri.startsWith("file://") ? uri : `file://${uri}`;
    const info = await FileSystem.getInfoAsync(shareUri);
    if (!info.exists) {
      Alert.alert("File tidak ditemukan", "Silakan unduh ulang file-nya.");
      return;

    }

    await Sharing.shareAsync(shareUri, {
      mimeType:
        type === "pdf"
          ? "application/pdf"
          : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      dialogTitle: `Bagikan File ${type.toUpperCase()}`,
    });
  };

  const handleViewExcel = async () => {
    if (!localExcelUri) {
      Alert.alert("File belum siap", "Tunggu file Excel selesai diunduh.");
      return;
    }

    try {
      const fileUri = localExcelUri.startsWith("file://")
        ? localExcelUri
        : `file://${localExcelUri}`;

      // Konversi ke content:// agar bisa diakses app lain
      const contentUri = await FileSystem.getContentUriAsync(fileUri);
      const mimeType = "application/vnd.ms-excel"; // lebih umum diterima WPS/Excel

      // 🟢 Intent utama: coba buka langsung
      await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
        data: contentUri,
        type: mimeType,
        flags: 1 | 0x10000000 | 0x00000001,
      });
    } catch (error) {
      console.warn("Gagal buka langsung, tampilkan CHOOSER:", error);

      try {
        const fileUri = localExcelUri.startsWith("file://")
          ? localExcelUri
          : `file://${localExcelUri}`;
        const contentUri = await FileSystem.getContentUriAsync(fileUri);
        const mimeType = "application/vnd.ms-excel";

        await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
          data: contentUri,
          type: mimeType,
          flags: 1 | 0x10000000 | 0x00000001,
        });
      } catch (chooserError) {
        console.error("CHOOSER juga gagal:", chooserError);
        Alert.alert(
          "Gagal membuka Excel",
          "Tidak ditemukan aplikasi yang bisa membuka file Excel."
        );
      }
    }
  };




  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require("../../components/saved.png")}
          style={styles.iconImage}
        />
        <Text style={styles.title}>Data Berhasil Disimpan!</Text>
        <Text style={styles.message}>
          Pengukuran vibrasi berhasil disimpan ke database. File laporan PDF dan
          Excel telah diunggah ke Supabase.
        </Text>

        {/* Tombol PDF */}
        {pdfPath && (
          <>
            <TouchableOpacity
              style={styles.buttonOutline}
              onPress={() => handleOpenFile(localPdfUri, "pdf")}
              disabled={loading}
            >
              <Text style={styles.buttonOutlineText}>
                {loading ? "📄 Mengunduh PDF..." : "📄 Buka di PDF Viewer"}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.buttonOutline}
              onPress={() => handleShareFile(localPdfUri, "pdf")}
              disabled={loading}
            >
              <Text style={styles.buttonOutlineText}>
                {loading ? "📤 Tunggu..." : "📤 Bagikan PDF"}
              </Text>
            </TouchableOpacity>
          </>
        )}

        {/* Tombol Excel */}
        {excelPath && (
          <>
            <TouchableOpacity
              style={styles.buttonOutline}
              onPress={handleViewExcel}
              disabled={loading}
            >
              <Text style={styles.buttonOutlineText}>
                {loading ? "📊 Mengunduh Excel..." : "📊 Buka di Excel Viewer"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.buttonOutline}
              onPress={() => handleShareFile(localExcelUri, "excel")}
              disabled={loading}
            >
              <Text style={styles.buttonOutlineText}>
                {loading ? "📤 Tunggu..." : "📤 Bagikan Excel"}
              </Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={() => router.push("/(tabs)/" as any)}
        >
          <Text style={styles.buttonPrimaryText}>🏠 Kembali ke Home</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafc" },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  iconImage: { width: 220, height: 220, resizeMode: "contain" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
    lineHeight: 24,
  },
  buttonPrimary: {
    backgroundColor: "#FFD560",
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 10,
    width: "80%",
    marginTop: 10,
  },
  buttonPrimaryText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
  buttonOutline: {
    borderWidth: 2,
    borderColor: "#FFD560",
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
    width: "80%",
    marginBottom: 10,
  },
  buttonOutlineText: {
    color: "#000",
    fontSize: 16,
    fontWeight: "bold",
    textAlign: "center",
  },
});
