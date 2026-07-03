"use server";

import { estimateMealNutrition } from "@/lib/anthropic-server";
import type { NutritionEstimate } from "@/lib/types";

export async function getMealNutritionEstimate(description: string): Promise<NutritionEstimate> {
  if (!description.trim()) {
    throw new Error("Describe the meal first.");
  }
  return estimateMealNutrition(description);
}
