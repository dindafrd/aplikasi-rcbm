// app/(tabs)/vibrasi.tsx
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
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

export default function VibrasiPage() {
  const router = useRouter();
  const { tech } = useLocalSearchParams<{ tech?: string | string[] }>();

  // normalisasi tech jadi string (menghindari array)
  const techLabel = Array.isArray(tech) ? tech.join(", ") : tech ?? "Vibrasi";

  // state
  const [jenisPekerjaan, setJenisPekerjaan] = useState<string>("");
  const [unit, setUnit] = useState<string>("");
  const [equipment, setEquipment] = useState<string>("");
  const [keterangan, setKeterangan] = useState<string>("");

  // options
  const unitOptions = ["Unit 1", "Unit 2", "Unit 3", "Coal Handling"];
  const equipmentOptions: Record<string, string[]> = {
    "Unit 1": ["IDF 1A", "IDF 1B", "PAF 1A", "PAF 1B", "SAF 1A", "SAF 1B", "Turbin Generator Unit 1",
      "CEP 1A",
      "CEP 1B",
      "Vacuum Pump 1A",
      "Vacuum Pump 1B",
      "BFP 1A",
      "BFP 1B",
      "CCCWP 1A",
      "CCCWP 1B",
      "CWP 1A",
      "CWP 1B",
      "BWRO 1A",
      "BWRO 1B",
      "SWRO 1A",
      "SWRO 1B",
      "AC Oil Pump 1",
      "DC Oil Pump 1"],
    "Unit 2": [
      "IDF 2A",
      "IDF 2B",
      "PAF 2A",
      "PAF 2B",
      "SAF 2A",
      "SAF 2B",
      "Turbin Generator Unit 2",
      "CEP 2A",
      "CEP 2B",
      "Vacuum Pump 2A",
      "Vacuum Pump 2B",
      "Boiler Feed Pump 2A",
      "Boiler Feed Pump 2B",
      "CCCWP 2A",
      "CCCWP 2B",
      "CWP 2A",
      "CWP 2B",
      "AC Oil Pump 2",
      "DC Oil Pump 2",      
    ],
    "Unit 3": [
      "IDF 3A",
      "IDF 3B",
      "PAF Unit 3",
      "SAF Unit 3",
      "RAF 3A",
      "RAF 3B",
      "Turbin Generator Unit 3",
      "CEP 3A",
      "CEP 3B",
      "CEP 3C",
      "CT 3A",
      "CT 3B",
      "WJP 3A",
      "WJP 3B",
      "BFP 3A",
      "BFP 3B",
      "CCWP 3A",
      "CCWP 3B",
      "CWP 3A",
      "CWP 3B",
      "BWRO 3A",
      "BWRO 3B",
      "SWRO 3A",
      "SWRO 3B",
      "Jacking Oil Pump 3A",
      "Jacking Oil Pump 3B",
      "AC Oil Pump 3",
      "DC Oil Pump 3",
      "Fire Fighting Jockey Pump 3A",
      "Fire Fighting Jockey Pump 3B",
      "Fire Fighting Pump With Motor",
      "Fire Fighting Pump With Diesel",
    ],
    "Coal Handling": [
      "BC 4_1",
      "BC 4_2",
      "BC 5_1",
      "BC 5_2",
      "BC 7_1",
      "BC 7_2",
      "BC 8_1",
      "BC 8_2",
      "BC 10_1",
      "BC 10_2",
      "ROLLER SCREEN 1",
      "ROLLER SCREEN 2",
      "Crusser 1",
      "Crusser 2",
    ],
  };

  // daftar pola jenis equipment
  const jenisList = [
    "IDF", "PAF", "SAF", "RAF",
    "CEP", "Vacuum Pump", "BFP", "Boiler Feed Pump",
    "CCCWP", "CCWP", "CWP",
    "BWRO", "SWRO",
    "Jacking Oil Pump",
    "AC Oil Pump", "DC Oil Pump", "HP Oil Pump",
    "Fire Fighting Jockey Pump",
    "Fire Fighting Pump",
    "RAW Pump", "HSD Pump",
    "Coal Feeder",
    "Shaft Seal fan",
    "Water Jet Pump",
    "BC", "ROLLER SCREEN", "Crusser"
  ];

  // fungsi untuk mendeteksi jenis equipment
  function detectJenisEquipment(equipment: string): string {
    const name = equipment.trim();

    if (/^(IDF|PAF|SAF|RAF)/i.test(name)) return "Fan";
    if (/^Shaft Seal fan/i.test(name)) return "Fan";

    if (/^BFP/i.test(name)) return "BFP";

    if (/^(CWP|CCWP|CCCWP|SWRO|BWRO)/i.test(name)) return "PumpSWL";

    if (/Pump/i.test(name)) return "PumpSWL"; // semua yang ada kata "Pump"

    if (/Coal Feeder/i.test(name)) return "PumpSWL"; // sesuai permintaan masuk SWL group

    if (/^BC/i.test(name) || /ROLLER SCREEN/i.test(name) || /Crusser/i.test(name))
      return "CoalSystem";

    if (/Turbin Generator/i.test(name)) return "TurbinGenerator";

    return "Other";
  }



  const handleSubmit = () => {
    if (!jenisPekerjaan || !unit || !equipment) {
      Alert.alert("Error", "Semua field wajib diisi!");
      return;
    }

    const jenisEquipment = detectJenisEquipment(equipment);

    const hasilInput = {
      tech: techLabel,
      jenisPekerjaan: jenisPekerjaan.toString(),
      unit: unit.toString(),
      equipment: equipment.toString(),
      jenisEquipment,
      keterangan: keterangan ? keterangan.toString() : "-",
    };

    console.log("📌 Hasil Input Vibrasi (kirim ke pilihanvib):", hasilInput);

    Alert.alert(
      "Konfirmasi Data",
      `Jenis Pekerjaan: ${jenisPekerjaan}\nUnit: ${unit}\nEquipment: ${equipment}\nKeterangan: ${keterangan || "-"}`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Lanjut",
          onPress: () => {
            router.push({
              pathname: "/(tabs)/pilihanvib",
              params: hasilInput,
            });
          },
        },
      ]
    );
  };


  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back-outline" size={26} color="#333" />
          </TouchableOpacity>

          {/* pastikan techLabel adalah string -> dibungkus Text */}
          <Text style={styles.headerTitle}>{techLabel}</Text>

          {/* placeholder kanan agar center (pakai Text kosong untuk menghindari children non-Text) */}
          <View style={{ width: 32 }}>
            <Text />
          </View>
        </View>

        {/* Jenis Pekerjaan */}
        <Text style={styles.label}>Jenis Pekerjaan</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={jenisPekerjaan}
            style={{ color: "#666" }}
            dropdownIconColor={"#666"}
            onValueChange={(val) => setJenisPekerjaan(String(val))}
          >
            <Picker.Item label="Pilih Jenis Pekerjaan" value="" />
            <Picker.Item label="Rutin" value="Rutin" />
            <Picker.Item label="Request" value="Request" />
          </Picker>
        </View>

        {/* Unit */}
        <Text style={styles.label}>Unit</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={unit}
            style={{ color: "#666" }}
            dropdownIconColor={"#666"}
            onValueChange={(val) => {
              const v = String(val);
              setUnit(v);
              setEquipment(""); // reset equipment ketika unit berubah
            }}
          >
            <Picker.Item label="Pilih Unit" value="" />
            {unitOptions.map((u) => (
              <Picker.Item label={String(u)} value={String(u)} />
            ))}
          </Picker>
        </View>

        {/* Equipment */}
        <Text style={styles.label}>Equipment</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={equipmentOptions[unit]?.includes(equipment) ? equipment : ""}
            enabled={!!unit}
            style={{ color: "#666" }}
            dropdownIconColor={"#666"}
            onValueChange={(val) => setEquipment(String(val))}
          >
            {/* selalu render satu default item (hindari boolean sebagai child) */}
            <Picker.Item label={unit ? "Pilih Equipment" : "Pilih Unit terlebih dahulu"} value="" />
            {/* render daftar equipment hanya bila unit dipilih */}
            {unit
              ? (equipmentOptions[unit] || []).map((eq) => (
                <Picker.Item label={String(eq)} value={String(eq)} />
              ))
              : null}
          </Picker>
        </View>

        {/* Keterangan */}
        <Text style={styles.label}>Keterangan</Text>
        <TextInput
          style={styles.input}
          placeholder="Masukkan keterangan"
          value={keterangan}
          onChangeText={(t) => setKeterangan(String(t || ""))}
          placeholderTextColor={"#666"}
        />

        {/* Submit */}
        <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
          <Text style={styles.submitText}>Lanjutkan</Text>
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
  label: {
    fontSize: 14,
    fontWeight: "500",
    marginTop: 10,
    marginBottom: 4,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginBottom: 12,
    color: "#666"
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
