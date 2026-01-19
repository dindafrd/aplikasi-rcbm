// app/(tabs)/pilihanbfp.tsx
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function PilihanBfpPage() {
  const router = useRouter();
  const params = useLocalSearchParams();

  // Tentukan jumlah titik berdasarkan equipment
  const totalTitik = useMemo(() => {
    const e = (params.equipment || "").toString().toLowerCase();
  
    // ---------- 6 TITIK ----------
    if (
      e.includes("idf") ||
      e.includes("bfp") ||
      e.includes("bc") ||
      e.includes("coal feeder")
    ) {
      return 6;
    }
  
    // ---------- 4 TITIK ----------
    if (
      e.includes("paf") ||
      e.includes("saf") ||
      e.includes("turbin-generator") ||
      e.includes("turbin generator") ||
      e.includes("cccwp") ||
      e.includes("crusser")
    ) {
      return 4;
    }
  
    // ---------- 3 TITIK ----------
    if (
      e.includes("cwp") ||
      e.includes("ccwp") ||
      e.includes("cep")
    ) {
      return 3;
    }
  
    // ---------- 2 TITIK ----------
    if (
      e.includes("roller screen") ||
      e.includes("bwro") ||
      e.includes("swro")
    ) {
      return 2;
    }
  
    // ---------- DEFAULT ----------
    return 4;
  }, [params.equipment]);
  

  const [measurements, setMeasurements] = useState<{ [key: string]: string }>({});

  const handleChange = (key: string, value: string) => {
    setMeasurements((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = () => {
    // urutan tetap: 1v,1h,1a, 2v,2h,2a, dst
    const requiredKeys = Array.from({ length: totalTitik }, (_, i) => [
      `v${i + 1}`,
      `h${i + 1}`,
      `a${i + 1}`,
    ]).flat();

    const kosong = requiredKeys.filter((k) => !measurements[k]);
    if (kosong.length > 0) {
      Alert.alert("Error", `Harap isi semua pengukuran! Kosong: ${kosong.join(", ")}`);
      return;
    }

    // buat hasil dengan urutan 1v,1h,1a,...,6v,6h,6a
    const hasilUrut: Record<string, string> = {};
    requiredKeys.forEach((key) => {
      hasilUrut[key] = measurements[key];
    });

    const hasil = {
      ...params,
      ...hasilUrut,
    };

    console.log("📌 Data dari pilihanbfp (urut) ->", hasil);

    router.push({
      pathname: "/(tabs)/finish",
      params: hasil,
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back-outline" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          Input Pengukuran {params.equipment} ({totalTitik} titik)
        </Text>
        <View style={{ width: 32 }} />
      </View>

      {/* Info dari step sebelumnya */}
      <View style={styles.infoBox}>
        <Text>📌 Teknologi: {params.tech}</Text>
        <Text>📌 Jenis Pekerjaan: {params.jenisPekerjaan}</Text>
        <Text>📌 Unit: {params.unit}</Text>
        <Text>📌 Equipment: {params.equipment}</Text>
        <Text>📌 Current: {params.Current}</Text>
        <Text>📌 Flow: {params.Flow}</Text>
        <Text>📌 Damper: {params.Damper}</Text>
        <Text>📌 Speed: {params.Speed}</Text>
        <Text>📌 Pressure: {params.Pressure}</Text>
        <Text>📌 Control Valve: {params.ControlValve}</Text>
      </View>

      {/* Input dinamis: 1v,1h,1a - 6v,6h,6a */}
      {Array.from({ length: totalTitik }, (_, i) => {
        const idx = i + 1;
        return (
          <View key={idx} style={styles.row}>
            <Text style={styles.label}>Set {idx}</Text>
            {["v", "h", "a"].map((axis) => (
              <TextInput
                key={`${axis}${idx}`}
                style={styles.input}
                placeholder={`${axis}${idx}`}
                value={measurements[`${axis}${idx}`] || ""}
                onChangeText={(val) => handleChange(`${axis}${idx}`, val)}
                keyboardType="numeric"
                placeholderTextColor={"#666"}
              />
            ))}
          </View>
        );
      })}

      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitText}>Submit</Text>
      </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scrollContent: {
    flexGrow: 1,
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    marginBottom: 10,
  },
  backButton: {
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
    flex: 1,
    textAlign: "center",
  },
  infoBox: {
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 6,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  label: {
    width: 50,
    fontSize: 14,
    fontWeight: "500",
    textAlignVertical: "center",
    marginRight: 5,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 8,
    marginHorizontal: 3,
  },
  submitButton: {
    backgroundColor: "#FFD966",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 20,
  },
  submitText: {
    fontWeight: "700",
    fontSize: 16,
  },
});
