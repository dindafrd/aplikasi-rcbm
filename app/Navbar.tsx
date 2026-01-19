// components/TopNavbar.tsx
import { clearSession } from "@/utils/session";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Image } from "react-native";
import React, { useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width } = Dimensions.get("window");

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const translateX = useState(new Animated.Value(-width))[0];
  const router = useRouter();

  const toggleDrawer = () => {
    if (drawerOpen) {
      Animated.timing(translateX, {
        toValue: -width,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setDrawerOpen(false));
    } else {
      setDrawerOpen(true);
      Animated.timing(translateX, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Konfirmasi Logout",
      "Apakah Anda yakin ingin keluar?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya",
          style: "destructive",
          onPress: async () => {
            try {
              await clearSession();
              Alert.alert("Berhasil", "Anda telah logout.");
              router.replace("/LoginScreen");
            } catch (error) {
              Alert.alert("Error", "Gagal logout, coba lagi.");
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const menuItems = [
    { label: "Home", icon: "home-outline" as const, path: "/(tabs)/" as const },
    { label: "History", icon: "time-outline" as const, path: "/(tabs)/history" as const },
    { label: "Vibrasi", icon: "pulse-outline" as const, path: "/(tabs)/vibrasi" as const },
  ];

  const iconColor = "#808080";

  return (
    <>
      {/* Navbar utama */}
      {drawerOpen && (
        <TouchableOpacity style={styles.overlay} onPress={toggleDrawer} />
      )}

      <View style={styles.navbar}>
        <TouchableOpacity onPress={toggleDrawer}>
          <Ionicons name="menu" size={28} color="#1E1E1E" />
        </TouchableOpacity>

        {/* Logo Vibrasi */}
        <View style={styles.logoWrapper}>
          <Image
            source={{
              uri: "https://gvjkofakwglhtrqvmddd.supabase.co/storage/v1/object/public/images/logo.png",
            }}
            style={styles.logoImage}
            resizeMode="contain"
          />

          <Text style={styles.logoText}>Vibrasi</Text>
        </View>


        {/* History shortcut */}
        <TouchableOpacity onPress={() => router.push("/(tabs)/history")}>
          <Ionicons name="time-outline" size={26} color="#1E1E1E" />
        </TouchableOpacity>
      </View>

      {/* Overlay */}

      {/* Drawer */}
      <Animated.View
        style={[
          styles.drawer,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        <Text style={styles.drawerTitle}>Menu</Text>

        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.drawerItem}
            onPress={() => {
              toggleDrawer();
              router.push(item.path);
            }}
          >
            <View style={styles.itemRow}>
              <Ionicons name={item.icon} size={22} color={iconColor} />
              <Text style={styles.drawerText}>{item.label}</Text>
            </View>
          </TouchableOpacity>
        ))}

        <View style={styles.divider} />

        <TouchableOpacity style={styles.drawerItem} onPress={handleLogout}>
          <View style={styles.itemRow}>
            <Ionicons name="log-out-outline" size={22} color={iconColor} />
            <Text style={[styles.drawerText, { color: "#d9534f" }]}>Logout</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fff",
    elevation: 2,
    zIndex: 1,
  },

  logoWrapper: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logoText: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1E1E1E",
    letterSpacing: 0.5,
  },
  logoImage: {
    width: 32,
    height: 32,
    marginRight: 8,
  },

  drawer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: width * 0.7,
    backgroundColor: "#fff",
    paddingTop: 30,
    paddingHorizontal: 20,
    elevation: 8,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    zIndex: 999,
  },
  drawerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1E1E1E",
    marginBottom: 40,
    borderBottomWidth: 2,
    borderColor: "#f5b700",
    paddingBottom: 6,
  },
  drawerItem: {
    paddingVertical: 12,
  },
  drawerText: {
    fontSize: 16,
    color: "#1E1E1E",
    fontWeight: "500",
    marginLeft: 14,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 12,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.4)",
    zIndex: 2, // ⬅️ di atas navbar
  },

});
