// utils/group.ts
import { supabase } from "./supabase";
import { getSession } from "./session";

// Ambil group_id user saat ini
export async function getUserGroupId() {
  const session = await getSession();
  if (!session?.id) throw new Error("User tidak ditemukan.");

  const { data, error } = await supabase
    .from("user_groups")
    .select("group_id")
    .eq("user_id", session.id)
    .maybeSingle();

  if (error) throw error;
  return data?.group_id || null;
}

// Ambil semua user_id dalam group yang sama
export async function getGroupMemberIds(groupId: string) {
  const { data, error } = await supabase
    .from("user_groups")
    .select("user_id")
    .eq("group_id", groupId);

  if (error) throw error;
  return data?.map((row) => row.user_id) || [];
}
