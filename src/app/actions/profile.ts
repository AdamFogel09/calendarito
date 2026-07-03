"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import type { UserProfile, WeightLog } from "@/lib/types";

export async function getProfile(): Promise<UserProfile | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.from("user_profile").select("*").eq("id", true).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  return {
    sex: data.sex,
    age: data.age,
    height_cm: data.height_cm,
    deficit_kcal_per_day: data.deficit_kcal_per_day,
    protein_g_per_kg: data.protein_g_per_kg,
    fat_pct: data.fat_pct,
    baseline_activity_multiplier: data.baseline_activity_multiplier,
  };
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("user_profile").upsert({
    id: true,
    sex: profile.sex,
    age: profile.age,
    height_cm: profile.height_cm,
    deficit_kcal_per_day: profile.deficit_kcal_per_day,
    protein_g_per_kg: profile.protein_g_per_kg,
    fat_pct: profile.fat_pct,
    baseline_activity_multiplier: profile.baseline_activity_multiplier,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
  revalidatePath("/progress");
}

export async function getLatestWeight(): Promise<WeightLog | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("weight_logs")
    .select("date, weight_kg")
    .order("date", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function getWeightHistory(daysBack = 90): Promise<WeightLog[]> {
  const supabase = getSupabaseServerClient();
  const since = new Date();
  since.setDate(since.getDate() - daysBack);
  const { data, error } = await supabase
    .from("weight_logs")
    .select("date, weight_kg")
    .gte("date", since.toISOString().slice(0, 10))
    .order("date", { ascending: true });
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function logWeight(date: string, weightKg: number): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("weight_logs").upsert({ date, weight_kg: weightKg }, { onConflict: "date" });
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
  revalidatePath("/progress");
}
