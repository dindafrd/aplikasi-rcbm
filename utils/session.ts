// utils/session.ts
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const SESSION_KEY = "session_user";

export async function saveSession(user: any) {
  const value = JSON.stringify(user);

  if (Platform.OS === "web") {
    localStorage.setItem(SESSION_KEY, value);
    return;
  }

  await SecureStore.setItemAsync(SESSION_KEY, value);
}

export async function getSession() {
  if (Platform.OS === "web") {
    const data = localStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  }

  const data = await SecureStore.getItemAsync(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

export async function clearSession() {
  if (Platform.OS === "web") {
    localStorage.removeItem(SESSION_KEY);
    return;
  }

  await SecureStore.deleteItemAsync(SESSION_KEY);
}
