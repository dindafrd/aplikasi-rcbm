import { supabase } from "@/utils/supabase";
import bcrypt from "bcryptjs";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

bcrypt.setRandomFallback((len: number) => {
  const buf = new Array(len);
  for (let i = 0; i < len; i++) {
    buf[i] = Math.floor(Math.random() * 256);
  }
  return buf;
});

export default function RegisterScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // state untuk custom alert
  const [alert, setAlert] = useState<{
    visible: boolean;
    type: "success" | "error";
    message: string;
  }>({ visible: false, type: "success", message: "" });

  async function handleRegister() {
    if (!username || !fullName || !password) {
      return setAlert({
        visible: true,
        type: "error",
        message: "Semua field wajib diisi!",
      });
    }

    try {
      setLoading(true);
      const hashedPassword = bcrypt.hashSync(password, 10);

      const { error } = await supabase.from("users").insert([
        { username, full_name: fullName, password_hash: hashedPassword },
      ]);

      if (error) throw error;

      setAlert({
        visible: true,
        type: "success",
        message: "Akun berhasil dibuat! Silakan login.",
      });

       // pindah ke Login setelah 1.5 detik
       setTimeout(() => {
         router.replace("/LoginScreen");
       }, 1500);
    } catch (err: any) {
      setAlert({
        visible: true,
        type: "error",
        message: err.message || "Terjadi kesalahan",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Register</Text>

      <TextInput
        style={styles.input}
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />
      <TextInput
        style={styles.input}
        placeholder="Full Name"
        value={fullName}
        onChangeText={setFullName}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Mendaftar..." : "Register"}
        </Text>
      </TouchableOpacity>

      <View style={styles.registerContainer}>
        <Text style={styles.registerText}>Sudah punya akun? </Text>
        <TouchableOpacity onPress={() => router.push("/LoginScreen")}>
          <Text style={[styles.registerText, styles.registerLink]}>Login</Text>
        </TouchableOpacity>
      </View>
      {/* Custom Alert Modal */}
      <Modal transparent visible={alert.visible} animationType="fade">
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.alertBox,
              alert.type === "success"
                ? styles.alertSuccess
                : styles.alertError,
            ]}
          >
            <Text style={styles.alertText}>{alert.message}</Text>
            <TouchableOpacity
              style={styles.alertButton}
              onPress={() => setAlert({ ...alert, visible: false })}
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
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 8, padding: 12, marginBottom: 12 },
  button: { backgroundColor: "#feba00", padding: 15, borderRadius: 8 },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: "#fff", textAlign: "center", fontWeight: "600" },

  // register/login link row
  registerContainer: { flexDirection: "row", justifyContent: "center", marginTop: 16 },
  registerText: { fontSize: 14, color: "#333" },
  registerLink: { color: "#007bff", fontWeight: "600" },

  // modal alert
  modalOverlay: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "rgba(0,0,0,0.5)" },
  alertBox: { width: "80%", borderRadius: 12, padding: 20, alignItems: "center" },
  alertSuccess: { backgroundColor: "#d4edda" },
  alertError: { backgroundColor: "#f8d7da" },
  alertText: { fontSize: 16, marginBottom: 12, textAlign: "center" },
  alertButton: { backgroundColor: "#333", paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 },
  alertButtonText: { color: "#fff", fontWeight: "600" },
});
