import { SafeAreaView } from "react-native-safe-area-context"; // ⬅️ Tambahkan ini
import { supabase } from "@/utils/supabase";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Navbar from "../Navbar";

interface TechButtonProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  onPress?: () => void;
}

interface VibrasiCardProps {
  title: string;
  type: string;
  status: string;
  date: string;
  user: string;
  id: string;
}

export default function HomePage() {
  const [user, setUser] = useState<{ id: string; username: string; fullName: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentData, setRecentData] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    async function loadUserAndData() {
      try {
        const session = await SecureStore.getItemAsync("session_user");
        if (session) {
          const userData = JSON.parse(session);
          setUser(userData);

          const { data, error } = await supabase
            .from("measurements_log")
            .select("*")
            .eq("user_id", userData.id)
            .order("created_at", { ascending: false })
            .limit(2);

          if (error) throw error;
          setRecentData(data || []);
        } else {
          router.replace("/LoginScreen");
        }
      } catch (err: any) {
        console.error("Error:", err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUserAndData();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" />
        <Text>Memuat data...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <Navbar />

      {/* Scroll Content */}
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Greeting */}
        <View>
          {user ? (
            <Text style={styles.text}>Halo, {user.fullName || user.username} 👋</Text>
          ) : (
            <Text style={styles.text}>Sedang memuat...</Text>
          )}
        </View>

        {/* Pilih Teknologi */}
        <Text style={styles.sectionTitle}>Pilih Teknologi</Text>
        <View style={styles.techGrid}>
          <TechButton
            icon="vibrate"
            label="Vibrasi"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "Vibrasi" } })}
          />
          <TechButton
            icon="thermometer"
            label="IR Thermography"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "IR Thermography" } })}
          />
          <TechButton
            icon="chip"
            label="MCSA"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "MCSA" } })}
          />
          <TechButton
            icon="cog-outline"
            label="Tribologi"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "Tribologi" } })}
          />
          <TechButton
            icon="flash-outline"
            label="BDV"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "BDV" } })}
          />
          <TechButton
            icon="cube-outline"
            label="DGA"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "DGA" } })}
          />
          <TechButton
            icon="pulse"
            label="PD"
            onPress={() => router.push({ pathname: "/(tabs)/vibrasi", params: { tech: "PD" } })}
          />
          <TechButton icon="file-chart" label="Rekapan Vibrasi" onPress={() => router.push("/(tabs)/rekapan")} />
        </View>

        {/* Vibrasi Sebelumnya */}
        <Text style={styles.sectionTitle}>Vibrasi Sebelumnya</Text>
        {recentData.length === 0 ? (
          <Text style={{ textAlign: "center", color: "#777", marginTop: 10 }}>
            Belum ada data vibrasi tersimpan.
          </Text>
        ) : (
          recentData.map((item) => (
            <VibrasiCard
              key={item.id}
              title={item.equipment || "Peralatan"}
              type={item.jenis_pekerjaan || "-"}
              status={item.unit}
              date={new Date(item.created_at).toLocaleDateString("id-ID", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
              user={user?.username || "-"}
              id={item.id}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/* Komponen tombol teknologi */
function TechButton({ icon, label, onPress }: TechButtonProps) {
  return (
    <TouchableOpacity style={styles.techButton} onPress={onPress}>
      <MaterialCommunityIcons name={icon} size={28} color="#333" />
      <Text style={styles.techLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

/* Komponen kartu vibrasi */
function VibrasiCard({ title, type, status, date, user, id }: VibrasiCardProps) {
  const router = useRouter();
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <View>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardText}>{type}</Text>
          <Text style={styles.cardText}>{status}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.cardDate}>{date}</Text>
          <Text style={styles.cardUser}>{user}</Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => router.push(`/history?id=${id}`)}
        style={{
          backgroundColor: "#fff",
          paddingVertical: 4,
          paddingHorizontal: 10,
          borderRadius: 5,
          width: "30%",
          marginTop: 5,
        }}
      >
        <Text style={{ color: "#000", fontWeight: "500", fontSize: 12 }}>Lihat Detail</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  text: { fontSize: 20, fontWeight: "600" },
  scrollContent: {
    paddingTop: 20, // jarak dari status bar
    paddingHorizontal: 16,
    paddingBottom: 40, // jarak dari navigation bar
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "bold",
    marginVertical: 10,
  },
  techGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  techButton: {
    width: "22%",
    aspectRatio: 1,
    backgroundColor: "#f6f6f6",
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 6,
    padding: 8,
  },
  techLabel: {
    fontSize: 10,
    marginTop: 4,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFD966",
    borderRadius: 12,
    padding: 12,
    marginVertical: 6,
  },
  cardTitle: {
    fontWeight: "bold",
    fontSize: 14,
  },
  cardText: {
    fontSize: 12,
  },
  cardDate: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardUser: {
    fontSize: 10,
    color: "#555",
  },
});
