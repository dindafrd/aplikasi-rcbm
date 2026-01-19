import { getSession } from "@/utils/session";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import * as FileSystem from "expo-file-system/legacy"; // ✅ Tambahan untuk buka PDF
import { router, useLocalSearchParams } from "expo-router";
import * as Sharing from "expo-sharing"; // ✅ Tambahan untuk buka PDF
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  LayoutAnimation,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  ToastAndroid,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../utils/supabase";
import { getUserGroupId, getGroupMemberIds } from "../../utils/group";


export default function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any[]>([]);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [groupName, setGroupName] = useState("");


  const { id } = useLocalSearchParams<{ id?: string }>();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    fetchData();
  }, []);

  // Ambil data histori user
  // Ambil data histori berdasarkan kelompok
  const fetchData = async () => {
    try {
      setLoading(true);
      const user = await getSession();
      if (!user) throw new Error("User belum login");

      // 🔹 Ambil group_id user
      const groupId = await getUserGroupId();
      if (!groupId) {
        throw new Error("User belum terdaftar dalam kelompok manapun");
      }

      // 🔹 Ambil semua user_id yang ada dalam group yang sama
      const memberIds = await getGroupMemberIds(groupId);

      // 🔹 Ambil histori semua member kelompok tersebut
      const { data, error } = await supabase
        .from("measurements_log")
        .select(`
          *,
          users (
            username,
            full_name,
            user_groups (
              groups ( name )
            )
          )
        `)
        .in("user_id", memberIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setData(data || []);
      if (data && data.length > 0) {
        const userGroups = data?.[0]?.users?.user_groups;

        if (userGroups && userGroups.length > 0) {
          setGroupName(userGroups[0].groups?.name || "Tanpa grup");
        } else {
          setGroupName("Tanpa grup");
        }


      }

    } catch (err: any) {
      Alert.alert("Error", err.message || "Gagal mengambil data histori");
    } finally {
      setLoading(false);
    }
  };


  // ✅ Fungsi buka PDF
  const handleOpenPDF = async (pdfUrl: string, fileName?: string) => {
    try {
      if (!pdfUrl) {
        Alert.alert("Tidak ada file PDF", "URL PDF tidak tersedia untuk histori ini.");
        return;
      }

      const fileUri = `${FileSystem.cacheDirectory}${fileName || "laporan-vibrasi"}.pdf`;
      const downloadResumable = FileSystem.createDownloadResumable(pdfUrl, fileUri);

      const result = await downloadResumable.downloadAsync();
      if (!result || !result.uri) throw new Error("Gagal mengunduh file PDF.");
      const { uri } = result;

      if (Platform.OS === "ios") {
        await Sharing.shareAsync(uri);
      } else {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri);
        } else {
          ToastAndroid.show("File disimpan di cache", ToastAndroid.SHORT);
        }
      }
    } catch (error: any) {
      console.error("Buka PDF error:", error);
      Alert.alert("Error", error.message || "Gagal membuka PDF");
    }
  };

  // Buka otomatis card sesuai id dari query
  useEffect(() => {
    if (id && data.length > 0) {
      const foundIndex = data.findIndex((item) => String(item.id) === String(id));
      if (foundIndex !== -1) {
        setExpanded(foundIndex);
        // scroll otomatis ke card
        setTimeout(() => {
          scrollRef.current?.scrollTo({ y: foundIndex * 250, animated: true });
        }, 500);
      }
    }
  }, [id, data]);

  const handleDelete = async (id: string) => {
    Alert.alert("Hapus Data", "Yakin ingin menghapus histori ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: async () => {
          try {
            const { error } = await supabase
              .from("measurements_log")
              .delete()
              .eq("id", id);
            if (error) throw error;
            setData((prev) => prev.filter((item) => item.id !== id));
            Alert.alert("Berhasil", "Data berhasil dihapus");
          } catch (err: any) {
            Alert.alert("Error", err.message || "Gagal menghapus data");
          }
        },
      },
    ]);
  };

  const toggleExpand = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((prev) => (prev === index ? null : index));
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Mengambil data...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.title}>📜 Histori Vibrasi</Text>
        <View style={styles.placeholder} />
      </View>

      <Text style={styles.grupText}>{groupName}</Text>

      <ScrollView ref={scrollRef} style={styles.scrollContainer}>
        {data.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada data tersimpan</Text>
        ) : (
          data.map((item, idx) => {
            const isExpanded = expanded === idx;

            // Urutkan data vibrasi 1v,1h,1a,2v,2h,2a...
            let vibrationSets: { v?: string; h?: string; a?: string }[] = [];
            if (item.vibration) {
              const vibrationKeys = Object.keys(item.vibration);
              const totalSet = Math.ceil(vibrationKeys.length / 3);
              for (let i = 1; i <= totalSet; i++) {
                vibrationSets.push({
                  v: item.vibration[`v${i}`],
                  h: item.vibration[`h${i}`],
                  a: item.vibration[`a${i}`],
                });
              }
            }

            return (
              <View key={item.id || idx} style={styles.card}>
                {/* Header Card */}
                <TouchableOpacity
                  style={styles.cardHeader}
                  onPress={() => toggleExpand(idx)}
                  activeOpacity={0.7}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.equipment}>
                      ⚙️ {item.equipment?.toUpperCase() || "Unknown"}
                    </Text>


                    <Text style={styles.unit}>
                      <AntDesign name="tool" size={16} /> {"  "}
                      {item.unit} • {item.tech}
                    </Text>
                    <Text style={styles.calendar}>
                      <AntDesign name="calendar" size={16} color="#FFD560" /> {"  "}
                      {new Date(item.created_at).toLocaleString("id-ID", {
                        timeZone: "Asia/Makassar",
                      })}
                    </Text>
                    {/* 🔹 Tambahkan username di bawah nama alat */}
                    <Text style={styles.username}>
                      👤 {item.users?.full_name || "Unknown User"}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDelete(item.id)}
                    style={{ paddingHorizontal: 6 }}
                  >
                    <Ionicons name="trash-outline" size={20} color="#d9534f" />
                  </TouchableOpacity>

                  <Ionicons
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={22}
                    color="#333"
                  />
                </TouchableOpacity>


                {/* Detail */}
                {isExpanded && (
                  <View style={styles.detailSection}>
                    <Text style={styles.label}>Jenis Pekerjaan:</Text>
                    <View style={styles.boxContainer}>
                      <Text style={styles.boxText}>
                        {item.jenis_pekerjaan || "-"}
                      </Text>
                    </View>

                    <Text style={[styles.label, { marginTop: 10 }]}>
                      Parameter Operasi:
                    </Text>
                    {item.parameters ? (
                      <View style={styles.paramContainer}>
                        {Object.entries(item.parameters).map(([key, val]) => (
                          <View key={key} style={styles.paramRow}>
                            <Text style={styles.paramKey}>{key}</Text>
                            <Text style={styles.paramValue}>
                              {val?.toString() || "-"}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <Text style={styles.value}>-</Text>
                    )}

                    <Text style={[styles.label, { marginTop: 10 }]}>
                      Pengukuran Vibrasi:
                    </Text>
                    {vibrationSets.length > 0 ? (
                      <View style={styles.vibrationTable}>
                        <View style={styles.tableHeader}>
                          <Text style={[styles.tableHeaderText, { flex: 1 }]}>
                            Set
                          </Text>
                          <Text style={[styles.tableHeaderText, { flex: 1 }]}>
                            Vertikal (v)
                          </Text>
                          <Text style={[styles.tableHeaderText, { flex: 1 }]}>
                            Horizontal (h)
                          </Text>
                          <Text style={[styles.tableHeaderText, { flex: 1 }]}>
                            Aksial (a)
                          </Text>
                        </View>

                        {vibrationSets.map((set, i) => (
                          <View key={i} style={styles.tableRow}>
                            <Text
                              style={[
                                styles.tableCell,
                                { flex: 1, fontWeight: "600" },
                              ]}
                            >
                              {i + 1}
                            </Text>
                            <Text style={[styles.tableCell, { flex: 1 }]}>
                              {set.v || "-"}
                            </Text>
                            <Text style={[styles.tableCell, { flex: 1 }]}>
                              {set.h || "-"}
                            </Text>
                            <Text style={[styles.tableCell, { flex: 1 }]}>
                              {set.a || "-"}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : (
                      <Text style={styles.value}>-</Text>
                    )}

                    {/* ✅ Tombol Buka PDF */}
                    {item.pdf_url && (
                      <TouchableOpacity
                        onPress={() =>
                          handleOpenPDF(item.pdf_url, `laporan-vibrasi-${item.id}`)
                        }
                        style={styles.pdfButton}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name="document-text-outline"
                          size={18}
                          color="#fff"
                        />
                        <Text style={styles.pdfButtonText}>Bagikan PDF</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: "#fff",
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
    flex: 1,
    textAlign: "center",
    marginTop: 15,
  },
  placeholder: { width: 40 },
  scrollContainer: { flex: 1, paddingHorizontal: 16, paddingBottom: 16 },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    fontWeight: "500",
    fontSize: 16,
    backgroundColor: "#d9d9d9",
    padding: 10,
    borderRadius: 10,
  },
  card: {
    backgroundColor: "#fdfdfd",
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#eee",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  equipment: { fontSize: 18, fontWeight: "bold", color: "#333", marginBottom: 2 },
  username: { fontSize: 12, fontWeight: "bold", color: "#333", marginBottom: 2 },
  unit: { fontSize: 13, color: "#777" },
  calendar: { fontSize: 13, fontWeight: "400", color: "#333" },
  detailSection: { padding: 12, backgroundColor: "#fafafa" },
  label: { fontWeight: "600", marginTop: 8, color: "#333" },
  value: { marginLeft: 8, fontSize: 14, color: "#444" },
  boxContainer: {
    backgroundColor: "#FFDE80",
    borderRadius: 8,
    padding: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: "#ffd560",
  },
  boxText: { fontSize: 14, color: "#000", fontWeight: "500" },
  paramContainer: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    overflow: "hidden",
  },
  grupText: {
    textAlign: "center",
    fontWeight: "500",
    fontSize: 16,
    backgroundColor: "#d9d9d9",
    padding: 10,
    borderRadius: 10,
    marginHorizontal: 12,
    marginVertical: 8
  },
  paramRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  paramKey: { fontSize: 14, color: "#333", fontWeight: "600", flex: 1 },
  paramValue: { fontSize: 14, color: "#555", flex: 1, textAlign: "right" },
  vibrationTable: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#FFEFB5",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  tableHeaderText: {
    fontWeight: "700",
    fontSize: 13,
    color: "#333",
    textAlign: "center",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    paddingVertical: 4,
  },
  tableCell: { textAlign: "center", fontSize: 13, color: "#444" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // ✅ Style tambahan untuk tombol PDF
  pdfButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffd560",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginTop: 14,
    alignSelf: "flex-start",
  },
  pdfButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 6,
  },
});
