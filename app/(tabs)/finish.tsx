import { generateReportHTML } from "@/utils/generateReportHtml"; // ✅ HTML generator
import { getSession } from "@/utils/session";
import { supabase } from "@/utils/supabase";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as XLSX from "xlsx";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FinishPage() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [loading, setLoading] = useState(false);

  // 🔹 Fungsi bantu konversi Base64 → binary
  const decodeBase64 = (base64: string) => {
    const binary = globalThis.atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
    return bytes.buffer;
  };

  async function getLastVibrationData(equipmentName: string) {
    // ganti "vibrasi" sesuai tabel kamu (bisa juga "measurements_log" jika di situ disimpan)
    const { data, error } = await supabase
      .from("measurements_log")
      .select("created_at, vibration")
      .ilike("equipment", equipmentName) // pencarian nama alat
      .order("created_at", { ascending: false })
      .limit(3); // ambil 3 data terakhir

    if (error) {
      console.error("Gagal ambil data vibrasi:", error.message);
      return [];
    }

    return (
      data?.map((row) => ({
        date: new Date(row.created_at),
        points: row.vibration,
      })) || []
    );
  }


  // ======================================================
  // ✅ Fungsi utama: Simpan & upload PDF + Excel
  // ======================================================
  const handleSave = async () => {
    try {
      setLoading(true);

      const session = await getSession();
      if (!session) throw new Error("User tidak ditemukan. Harap login ulang.");

      // Field non-vibrasi
      const excluded = [
        "tech",
        "jenisPekerjaan",
        "unit",
        "equipment",
        ...Array.from({ length: 6 }, (_, i) => [
          `v${i + 1}`,
          `h${i + 1}`,
          `a${i + 1}`,
        ]).flat(),
      ];

      const parameters: Record<string, any> = {};
      const vibration: Record<string, any> = {};

      Object.entries(params).forEach(([key, value]) => {
        if (excluded.includes(key)) return;
        parameters[key] = value;
      });

      for (let i = 1; i <= 6; i++) {
        vibration[`v${i}`] = params[`v${i}`] || "-";
        vibration[`h${i}`] = params[`h${i}`] || "-";
        vibration[`a${i}`] = params[`a${i}`] || "-";
      }

      // ======================================================
      // 🧩 Ambil 2 data vibrasi terakhir dari database
      // ======================================================
      const { data: previousLogs, error: prevError } = await supabase
        .from("measurements_log")
        .select("created_at, vibration")
        .eq("equipment", params.equipment)
        .order("created_at", { ascending: false })
        .limit(2);

      if (prevError) console.warn("Gagal ambil data sebelumnya:", prevError);

      const previousVibrationData = (previousLogs || []).map((log) => ({
        month: new Date(log.created_at).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
        }),
        points: Object.entries(log.vibration || {})
          .filter(([_, val]) => val !== "-" && val !== "" && !isNaN(Number(val)))
          .map(([key, val]) => ({
            label: key.toUpperCase(),
            value: Number(val),
          })),
      }));

      // 🔹 Format data vibrasi
      const vibrationData = [
        {
          month: new Date().toLocaleDateString("en-US", {
            day: "2-digit",
            month: "short",
          }),
          points: Array.from({ length: 6 }, (_, i) => {
            const index = i + 1;
            const entries = [
              { label: `${index}V`, value: params[`v${index}`] },
              { label: `${index}H`, value: params[`h${index}`] },
              { label: `${index}A`, value: params[`a${index}`] },
            ];

            return entries.filter(
              (e) =>
                e.value !== undefined &&
                e.value !== null &&
                e.value !== "" &&
                e.value !== "-" &&
                !isNaN(Number(e.value))
            );
          })
            .flat()
            .map((e) => ({ label: e.label, value: Number(e.value) })),
        },
      ];


      // 🔹 Nama alat
      const equipmentName = params.equipment
        ?.toString()
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "");

      // 🔹 Path foto di Supabase Storage
      const fotoAlatPath = `alat/${equipmentName}.png`;
      const fotoPointPath = `pengukuran/${equipmentName}.png`;

      const { data: alatPublic } = supabase.storage
        .from("images")
        .getPublicUrl(fotoAlatPath);
      const { data: pointPublic } = supabase.storage
        .from("images")
        .getPublicUrl(fotoPointPath);

      const fotoAlatUrl = alatPublic?.publicUrl || null;
      const fotoPointUrl = pointPublic?.publicUrl || null;

      // 🔹 Ambil data vibrasi 2-3 kali terakhir dari database

      // 🔹 Gabungkan data baru + data lama (urutan lama → baru)
      // Gabungkan data lama (maks 2x) + data baru
      const combinedVibrationData = [...previousVibrationData, ...vibrationData];



      // ======================================================
      // 🧾 1. Generate dan Upload PDF
      // ======================================================
      const html = await generateReportHTML(
        combinedVibrationData,  // ← gunakan gabungan data
        fotoAlatUrl ?? undefined,
        fotoPointUrl ?? undefined,
        equipmentName
      );


      const { uri } = await Print.printToFileAsync({ html });
      const pdfName = `laporan-vibrasi-${Date.now()}.pdf`;
      const pdfPath = FileSystem.documentDirectory + pdfName;

      // Pindahkan file ke direktori aman
      await FileSystem.moveAsync({ from: uri, to: pdfPath });

      // Baca file sebagai base64
      const pdfBase64 = await FileSystem.readAsStringAsync(pdfPath, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Upload ke bucket "reports" dalam folder "pdf"
      const { error: pdfError } = await supabase.storage
        .from("reports")
        .upload(`pdf/${pdfName}`, decodeBase64(pdfBase64), {
          contentType: "application/pdf",
          upsert: true,
        });

      if (pdfError) throw pdfError;

      // 🔹 Ambil URL publik (pastikan bucket "reports" sudah Public)
      const { data: pdfPublic } = supabase.storage
        .from("reports")
        .getPublicUrl(`pdf/${pdfName}`);

      const pdfUrl = pdfPublic.publicUrl;
      console.log("✅ PDF URL:", pdfUrl);

      // ======================================================
      // 📊 2. Generate dan Upload Excel
      // ======================================================
      const rows: any[] = [
        ["LAPORAN VIBRASI"],
        [],
        ["Teknisi", params.tech],
        ["Unit", params.unit],
        ["Equipment", params.equipment],
        ["Jenis Pekerjaan", params.jenisPekerjaan],
        [],
        ["Label", "Nilai (mm/s)"],
      ];

      vibrationData.forEach((monthData) => {
        rows.push([]);
        rows.push([`Bulan: ${monthData.month}`]);
        monthData.points.forEach((p) => rows.push([p.label, p.value]));
      });

      const ws = XLSX.utils.aoa_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Vibrasi");

      // Convert ke Base64
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });
      const excelName = `laporan-vibrasi-${Date.now()}.xlsx`;

      // Upload ke bucket "reports" dalam folder "excel"
      const { error: excelError } = await supabase.storage
        .from("reports")
        .upload(`excel/${excelName}`, decodeBase64(wbout), {
          contentType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          upsert: true,
        });

      if (excelError) throw excelError;

      // Ambil URL publik
      const { data: excelPublic } = supabase.storage
        .from("reports")
        .getPublicUrl(`excel/${excelName}`);

      const excelUrl = excelPublic.publicUrl;
      console.log("✅ Excel URL:", excelUrl);

      console.log(pdfPublic, excelPublic);



      // ======================================================
      // 💾 3. Simpan metadata ke database
      // ======================================================
      const { error: dbError } = await supabase.from("measurements_log").insert([
        {
          tech: params.tech,
          jenis_pekerjaan: params.jenisPekerjaan,
          unit: params.unit,
          equipment: params.equipment,
          parameters,
          vibration,
          user_id: session.id,
          full_name: session.full_name || session.username,
          pdf_url: pdfUrl,
          excel_url: excelUrl,
          foto_alat: fotoAlatUrl,
          foto_point: fotoPointUrl,
        },
      ]);

      if (dbError) throw dbError;

      // ======================================================
      // 🔁 4. Arahkan ke halaman hasil
      // ======================================================
      router.push({
        pathname: "/(tabs)/finally",
        params: {
          pdfPath: `pdf/${pdfName}`,      // path di Supabase
          excelPath: `excel/${excelName}`, // path di Supabase
        },
      });

    } catch (err: any) {
      console.error(err);
      Alert.alert("Gagal", err.message);
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // 🔹 Preview Data
  // ======================================================
  const renderDataPreview = () => {
    const vibrationData = [1, 2, 3, 4, 5, 6].map((i) => ({
      v: params[`v${i}`],
      h: params[`h${i}`],
      a: params[`a${i}`],
    }));

    return (
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>🧰 Informasi Umum</Text>
        <Text>Teknologi: {params.tech}</Text>
        <Text>Jenis Pekerjaan: {params.jenisPekerjaan}</Text>
        <Text>Unit: {params.unit}</Text>
        <Text>Equipment: {params.equipment}</Text>

        <Text style={styles.sectionTitle}>⚙️ Parameter Operasi</Text>
        {Object.entries(params)
          .filter(
            ([key]) =>
              ![
                "tech",
                "jenisPekerjaan",
                "unit",
                "equipment",
                ...Array.from({ length: 6 }, (_, i) => [
                  `v${i + 1}`,
                  `h${i + 1}`,
                  `a${i + 1}`,
                ]).flat(),
              ].includes(key)
          )
          .map(([key, value]) => (
            <View key={key} style={styles.row}>
              <Text style={styles.key}>{key}</Text>
              <Text style={styles.value}>{value}</Text>
            </View>
          ))}

        <Text style={styles.sectionTitle}>📈 Pengukuran Vibrasi</Text>
        {vibrationData.map((item, index) => (
          <View key={index} style={styles.row}>
            <Text style={styles.key}>Titik {index + 1}</Text>
            <Text style={styles.value}>
              {index + 1}V:{item.v || "-"} | {index + 1}H:{item.h || "-"} |{" "}
              {index + 1}A:{item.a || "-"}
            </Text>
          </View>
        ))}
      </View>
    );
  };

  // ======================================================
  // 🔹 Tampilan Utama
  // ======================================================
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.content}>
          <Text style={styles.title}>Konfirmasi Pengukuran</Text>
          <Text style={styles.subtitle}>
            Pastikan semua data sudah benar sebelum menyimpan.
          </Text>

          {renderDataPreview()}

          <TouchableOpacity
            style={styles.button}
            onPress={handleSave}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>💾 Simpan & Upload PDF + Excel</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ======================================================
// 🎨 Style
// ======================================================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafc" },
  scrollView: { flex: 1 },
  content: { padding: 20 },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    textAlign: "center",
    fontSize: 15,
    color: "#666",
    marginBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 16,
    marginTop: 12,
    marginBottom: 6,
    color: "#000",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 0.5,
    borderColor: "#ddd",
    paddingVertical: 6,
  },
  key: { fontWeight: "600", color: "#333" },
  value: { color: "#444" },
  button: {
    backgroundColor: "#FFD560",
    paddingVertical: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
