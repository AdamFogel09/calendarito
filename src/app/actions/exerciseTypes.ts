"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import type { ExerciseType } from "@/lib/types";

export async function getExerciseTypes(): Promise<ExerciseType[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.from("exercise_types").select("*").order("category").order("label");
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function saveExerciseTypeCalories(id: string, calories: number | null): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("exercise_types").update({ calories }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/settings");
  revalidatePath("/progress");
}
