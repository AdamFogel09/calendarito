"use server";

import { estimateExerciseCalories } from "@/lib/anthropic-server";
import { getLatestWeight } from "@/app/actions/profile";
import { DEFAULT_WEIGHT_KG } from "@/lib/nutrition";

export async function getExerciseCalorieEstimate(description: string): Promise<number> {
  if (!description.trim()) {
    throw new Error("Describe the activity first.");
  }
  const latestWeight = await getLatestWeight();
  return estimateExerciseCalories(description, latestWeight?.weight_kg ?? DEFAULT_WEIGHT_KG);
}
