// app/(tabs)/rekapan.tsx
import { Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import { useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import React, { useEffect, useRef, useState } from "react";
import { Animated, BackHandler } from "react-native";

import {
  ActivityIndicator,
  Alert, Modal, ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as XLSX from "xlsx";
import { supabase } from "../../utils/supabase";

export default function RekapanPage() {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [excelPath, setExcelPath] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const router = useRouter();

  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;


  // Animasi muncul & hilang
  useEffect(() => {
    if (modalVisible) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [modalVisible]);

  // Back button untuk menutup modal
  useEffect(() => {
    const backAction = () => {
      if (modalVisible) {
        setModalVisible(false);
        return true; // cegah keluar dari app
      }
      return false; // default behaviour
    };

    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);

    return () => backHandler.remove();
  }, [modalVisible]);


  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("measurements_log")
      .select("id, created_at, equipment, vibration, full_name, jenis_pekerjaan, parameters")
      .order("created_at", { ascending: true });

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      // 🧩 Parse JSON string vibration
      const parsed = (data || []).map((item) => ({
        ...item,
        vibration: typeof item.vibration === "string"
          ? JSON.parse(item.vibration)
          : item.vibration,
      }));
      setData(parsed);
    }
    setLoading(false);
    console.log();

  };

  const clean = (v: any) => {
    if (v === "-" || v === "" || v === null || v === undefined) return "";
    return v;
  };

  const generateExcel = async () => {
    if (!data.length) {
      Alert.alert("Tidak ada data untuk diekspor");
      return;
    }

    const MAX_ROWS = 28;
    console.log("Excel path:", excelPath);

    const sheetData: any[][] = [];
    for (let i = 0; i < MAX_ROWS; i++) sheetData.push([]);

    data.forEach((item) => {

      const date = new Date(item.created_at).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
      });

      // Baris 0–4
      sheetData[0].push(clean(date));
      sheetData[1].push(clean(item.equipment));
      sheetData[2].push(clean(item.jenis_pekerjaan));
      sheetData[3].push(clean(item.full_name));
      sheetData[4].push(""); // tetap kosong sebagai separator

      // Parameters
      const parameters = item.parameters || {};

      const paramList = [
        { key: "Current", label: "Current" },
        { key: "Flow", label: "Flow" },
        { key: "Speed", label: "Speed" },
        { key: "Pressure", label: "Pressure" },
        { key: "Control Valve", label: "Control Valve" },
      ];

      let paramRow = 5;
      paramList.forEach((p) => {
        const value = clean(parameters[p.key]);
        sheetData[paramRow++].push(value ? `${p.label}: ${value}` : "");
      });

      // Vibrasi V-H-A untuk 6 point
      let rowIndex = 10;

      for (let i = 1; i <= 6; i++) {
        const v = clean(item.vibration[`v${i}`]);
        const h = clean(item.vibration[`h${i}`]);
        const a = clean(item.vibration[`a${i}`]);

        sheetData[rowIndex++].push(v ? `${i}V: ${v}` : "");
        sheetData[rowIndex++].push(h ? `${i}H: ${h}` : "");
        sheetData[rowIndex++].push(a ? `${i}A: ${a}` : "");
      }
    });

    const worksheet = XLSX.utils.aoa_to_sheet(sheetData);

    // Semua kolom width 13.5
    worksheet["!cols"] = Array(sheetData[0].length).fill({ wch: 13.5 });

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Rekapan");

    const wbout = XLSX.write(workbook, { type: "base64", bookType: "xlsx" });

    const fileUri = FileSystem.documentDirectory + "rekapan_vibrasi.xlsx";

    await FileSystem.writeAsStringAsync(fileUri, wbout, { encoding: "base64" });

    setExcelPath(fileUri);
    setModalVisible(true);
  };


  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f7fa" }}>
      {/* === MODAL KONFIRMASI EXCEL === */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.4)",
            justifyContent: "center",
            alignItems: "center",
            padding: 20,
          }}
        >
          <View
            onStartShouldSetResponder={() => true}
          >
            <Animated.View
              style={{
                width: "100%",
                backgroundColor: "#fff",
                borderRadius: 14,
                padding: 20,
                opacity: opacityAnim,
                transform: [{ scale: scaleAnim }],
              }}
            >
              {/* Close Button */}
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{
                  position: "absolute",
                  top: -15,
                  right: -15,
                  zIndex: 1,
                  backgroundColor: "#f0f0f0",
                  borderRadius: 20,
                  width: 40,
                  height: 40,
                  justifyContent: "center",
                  alignItems: "center",
                  shadowColor: "#000",
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 3,
                }}
              >
                <Ionicons name="close" size={26} color="#333" />
              </TouchableOpacity>

              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "bold",
                  marginBottom: 12,
                  textAlign: "center",
                }}
              >
                Rekapan Excel Berhasil Dibuat !
              </Text>

              {/* Share File */}
              <TouchableOpacity
                onPress={async () => {
                  if (excelPath) {
                    await Sharing.shareAsync(excelPath, {
                      mimeType:
                        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                      dialogTitle: "Bagikan Rekapan Excel",
                    });
                  }
                }}
                style={{
                  backgroundColor: "#007bff",
                  paddingVertical: 12,
                  borderRadius: 10,
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{
                    color: "#fff",
                    textAlign: "center",
                    fontWeight: "bold",
                  }}
                >
                  📤 Share File
                </Text>
              </TouchableOpacity>

              {/* Buka File */}
              <TouchableOpacity
                onPress={async () => {
                  if (excelPath) {
                    const cUri = await FileSystem.getContentUriAsync(excelPath);
                    await IntentLauncher.startActivityAsync(
                      "android.intent.action.VIEW",
                      {
                        data: cUri,
                        flags: 1,
                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                      }
                    );
                  }
                }}
                style={{
                  backgroundColor: "#28a745",
                  paddingVertical: 12,
                  borderRadius: 10,
                  marginBottom: 10,
                }}
              >
                <Text
                  style={{
                    color: "#fff",
                    textAlign: "center",
                    fontWeight: "bold",
                  }}
                >
                  📂 Buka File
                </Text>
              </TouchableOpacity>

              {/* Back to Home */}
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  router.replace("/");
                }}
                style={{
                  backgroundColor: "#6c757d",
                  paddingVertical: 12,
                  borderRadius: 10,
                }}
              >
                <Text
                  style={{
                    color: "#fff",
                    textAlign: "center",
                    fontWeight: "bold",
                  }}
                >
                  ⬅️ Kembali ke Home
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </TouchableOpacity>
      </Modal>


      <ScrollView
        contentContainerStyle={{
          padding: 16,
          paddingBottom: 80, // 👈 aman dari bottom navigation
        }}
      >
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back-outline" size={26} color="#333" />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 22,
              fontWeight: "bold",
              color: "#222",
            }}
          >
            Rekapan Vibrasi
          </Text>
        </View>
        <TouchableOpacity
          onPress={generateExcel}
          style={{
            backgroundColor: "#007bff",
            paddingVertical: 14,
            borderRadius: 12,
            marginVertical: 14,
            shadowColor: "#000",
            shadowOpacity: 0.2,
            shadowRadius: 4,
            shadowOffset: { width: 0, height: 2 },
          }}
        >
          <Text
            style={{
              color: "#fff",
              textAlign: "center",
              fontWeight: "bold",
              fontSize: 16,
            }}
          >
            📤 Generate Rekapan Excel
          </Text>
        </TouchableOpacity>

        {data.map((item) => (
          <View
            key={item.id}
            style={{
              backgroundColor: "#fff",
              padding: 16,
              marginBottom: 14,
              borderRadius: 12,
              elevation: 3, // Android shadow
              shadowColor: "#000",
              shadowOpacity: 0.1,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 2 },
            }}
          >
            <Text style={{ fontWeight: "bold", fontSize: 16, color: "#333" }}>
              {new Date(item.created_at).toLocaleDateString("id-ID")}
            </Text>

            <Text style={{ marginTop: 6, color: "#555" }}>
              <Text style={{ fontWeight: "600" }}>Equipment:</Text> {item.equipment}
            </Text>

            <Text style={{ marginTop: 2, color: "#555" }}>
              <Text style={{ fontWeight: "600" }}>Technician:</Text> {item.full_name}
            </Text>

            <TouchableOpacity
              onPress={() => router.push(`/history?id=${item.id}`)}
              style={{
                backgroundColor: "#e6f0ff",
                paddingVertical: 6,
                paddingHorizontal: 12,
                borderRadius: 6,
                marginTop: 10,
                alignSelf: "flex-start",
              }}
            >
              <Text
                style={{
                  color: "#0056d6",
                  fontWeight: "600",
                  fontSize: 13,
                }}
              >
                Lihat Detail ➜
              </Text>
            </TouchableOpacity>
          </View>
        ))}


      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 12,
  },
});
