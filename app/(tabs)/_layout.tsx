import { Stack } from "expo-router";
import { useEffect } from "react";
import { BackHandler } from "react-native";

export default function TabsLayout() {
  useEffect(() => {
    const backAction = () => {
      console.log("🔙 Back button pressed!");
      return false; // biarkan default dulu
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="vibrasi" />
      <Stack.Screen name="pilihanbfp" />
      <Stack.Screen name="pilihanvib" />
      <Stack.Screen name="finish" />
      <Stack.Screen name="finally" />
    </Stack>
  );
}
