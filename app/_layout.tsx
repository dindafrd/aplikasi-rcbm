import { useEffect, useState } from "react";
import { Stack, useRouter } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { getSession } from "@/utils/session";

export default function RootLayout() {
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function checkSession() {
      const session = await getSession();
      setHasSession(!!session);
      setChecking(false);
    }

    checkSession();
  }, []);

  if (checking) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#feba00" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {hasSession ? (
        <Stack.Screen name="(tabs)" />  // kalau ada session → masuk ke tab utama
      ) : (
        <Stack.Screen name="LoginScreen" /> // kalau tidak → tampilkan login
      )}
    </Stack>
  );
}
