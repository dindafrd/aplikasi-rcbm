import { useState } from "react";
import { supabase } from "@/utils/supabase";
import { useRouter } from "expo-router";
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, Modal } from "react-native";
import bcrypt from "bcryptjs";
import { saveSession } from "@/utils/session";

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // state untuk alert custom
  const [alert, setAlert] = useState<{ visible: boolean; title: string; message: string }>({
    visible: false,
    title: "",
    message: "",
  });

  function showAlert(title: string, message: string) {
    setAlert({ visible: true, title, message });
  }

  async function handleLogin() {
    try {
      setLoading(true);

      // cari user di DB
      const { data: user, error } = await supabase
        .from("users")
        .select("*")
        .eq("username", username.trim())
        .maybeSingle();

      if (error) {
        showAlert("Error", "Gagal menghubungkan ke server");
        return;
      }

      if (!user) {
        showAlert("Error", "Username tidak ditemukan");
        return;
      }

      // cek password hash
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        showAlert("Error", "Password salah");
        return;
      }

      // simpan session
      await saveSession({
        id: user.id,
        username: user.username,
        full_name: user.full_name,
      });

      showAlert("Sukses", "Login berhasil");

      setTimeout(() => {
        setAlert({ visible: false, title: "", message: "" });
        router.replace("/(tabs)"); // masuk ke halaman utama
      }, 1500);
    } catch (err: any) {
      showAlert("Error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        placeholderTextColor={"#666"}
      />
      <TextInput
        style={[styles.input, {color: "#000"}]}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        placeholderTextColor={"#666"}
      />

      <TouchableOpacity
        style={[styles.button, loading && { opacity: 0.7 }]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
      </TouchableOpacity>

      <View style={styles.registerContainer}>
        <Text style={styles.registerText}>Tidak punya akun? </Text>
        <TouchableOpacity onPress={() => router.push("/RegisterScreen")}>
          <Text style={[styles.registerText, styles.registerLink]}>Register</Text>
        </TouchableOpacity>
      </View>

      {/* Custom Alert */}
      <Modal transparent visible={alert.visible} animationType="fade">
        <View style={styles.alertOverlay}>
          <View style={styles.alertBox}>
            <Text style={styles.alertTitle}>{alert.title}</Text>
            <Text style={styles.alertMessage}>{alert.message}</Text>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={() => setAlert({ visible: false, title: "", message: "" })}
            >
              <Text style={styles.alertButtonText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  button: { backgroundColor: "#feba00", padding: 15, borderRadius: 8, marginTop: 10 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "600" },
  registerContainer: { flexDirection: "row", justifyContent: "center", marginTop: 16 },
  registerText: { fontSize: 14, color: "#333" },
  registerLink: { color: "#007bff", fontWeight: "600" },

  // Alert style
  alertOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  alertBox: {
    width: "80%",
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
    alignItems: "center",
    elevation: 5,
  },
  alertTitle: { fontSize: 18, fontWeight: "bold", marginBottom: 10 },
  alertMessage: { fontSize: 14, textAlign: "center", marginBottom: 20, color: "#444" },
  alertButton: {
    backgroundColor: "#feba00",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 6,
  },
  alertButtonText: { color: "#fff", fontWeight: "600" },
});
