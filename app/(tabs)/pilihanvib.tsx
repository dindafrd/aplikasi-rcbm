// app/(tabs)/pilihanvib.tsx
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useState } from "react";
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

export default function PilihanVibPage() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    tech?: string;
    jenisPekerjaan?: string;
    unit?: string;
    equipment?: string;
    jenisEquipment?: string;
    keterangan?: string;
  }>();

  // state dinamis
  const [form, setForm] = useState<Record<string, string>>({});

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    // validasi: semua field wajib diisi
    const requiredFields = inputConfig[params.jenisEquipment || ""] || [];
    for (const field of requiredFields) {
      if (!form[field]) {
        Alert.alert("Error", `Isi field ${field}!`);
        return;
      }
    }

    const hasil = {
      ...params,
      ...form,
    };

    console.log("📌 Data dari pilihanvib ->", hasil);

    router.push({
      pathname: "/(tabs)/pilihanbfp",
      params: hasil,
    });
  };

  // konfigurasi input per jenis equipment
  const inputConfig: Record<string, string[]> = {
    Fan: ["Current", "Damper", "Flow"],
  
    BFP: ["Current", "Speed", "Flow", "ControlValve", "Pressure"],
  
    PumpSWL: ["Current", "SWL", "Flow"],
  
    CoalSystem: ["Coal", "NoCoal"],
  
    TurbinGenerator: ["Beban"],
  
    Other: ["Current"],
  };
  

  const inputs = inputConfig[params.jenisEquipment || ""] || [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back-outline" size={26} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Parameter Operasi</Text>
        <View style={{ width: 32 }}>
          <Text />
        </View>
      </View>

      {/* Info dari step sebelumnya */}
      <View style={styles.infoBox}>
        <Text>📌 Teknologi: {params.tech}</Text>
        <Text>📌 Jenis Pekerjaan: {params.jenisPekerjaan}</Text>
        <Text>📌 Unit: {params.unit}</Text>
        <Text>📌 Equipment: {params.equipment}</Text>
      </View>

      {/* Input Dinamis */}
      {inputs.map((field) => (
        <View key={field}>
          <Text style={styles.label}>{field}</Text>
          <TextInput
            style={styles.input}
            value={form[field] || ""}
            onChangeText={(val) => handleChange(field, val)}
            keyboardType="numeric"
            placeholder={`Masukkan ${field}`}
            placeholderTextColor={"#666"}
          />
        </View>
      ))}

      <TouchableOpacity style={styles.submitButton} onPress={handleNext}>
        <Text style={styles.submitText}>Lanjutkan ke Pengukuran</Text>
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
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 10,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
  },
  submitButton: {
    backgroundColor: "#FFD966",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  submitText: {
    fontWeight: "700",
    fontSize: 16,
  },
});
