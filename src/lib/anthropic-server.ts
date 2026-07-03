import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { NutritionEstimate } from "./types";

const MODEL = "claude-haiku-4-5-20251001";

const NUTRITION_TOOL: Anthropic.Tool = {
  name: "record_nutrition_estimate",
  description: "Record the estimated nutrition facts for a described meal.",
  input_schema: {
    type: "object",
    properties: {
      calories: { type: "integer", description: "Estimated total calories (kcal)" },
      protein: { type: "number", description: "Estimated protein in grams" },
      carbs: { type: "number", description: "Estimated carbohydrates in grams" },
      fat: { type: "number", description: "Estimated fat in grams" },
    },
    required: ["calories", "protein", "carbs", "fat"],
  },
};

export async function estimateMealNutrition(description: string): Promise<NutritionEstimate> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY environment variable. See README.md for setup.");
  }
  const client = new Anthropic({ apiKey });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    tools: [NUTRITION_TOOL],
    tool_choice: { type: "tool", name: "record_nutrition_estimate" },
    messages: [
      {
        role: "user",
        content: `Estimate the nutrition facts for this meal (the description may be in Hebrew or English). Use your best judgement for typical portion sizes.\n\nMeal: ${description}`,
      },
    ],
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) {
    throw new Error("Claude did not return a nutrition estimate.");
  }

  const input = toolUse.input as Record<string, unknown>;
  return {
    calories: Math.round(Number(input.calories) || 0),
    protein: Number(input.protein) || 0,
    carbs: Number(input.carbs) || 0,
    fat: Number(input.fat) || 0,
  };
}

const EXERCISE_CALORIE_TOOL: Anthropic.Tool = {
  name: "record_calorie_estimate",
  description: "Record the estimated calories burned for a described workout/activity.",
  input_schema: {
    type: "object",
    properties: {
      calories_burned: { type: "integer", description: "Estimated total calories burned (kcal)" },
    },
    required: ["calories_burned"],
  },
};

export async function estimateExerciseCalories(description: string, weightKg: number): Promise<number> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("Missing ANTHROPIC_API_KEY environment variable. See README.md for setup.");
  }
  const client = new Anthropic({ apiKey });

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 512,
    tools: [EXERCISE_CALORIE_TOOL],
    tool_choice: { type: "tool", name: "record_calorie_estimate" },
    messages: [
      {
        role: "user",
        content: `Estimate calories burned for this activity by a ${weightKg}kg athlete (the description may be in Hebrew or English). Use your best judgement for typical intensity/pace.\n\nActivity: ${description}`,
      },
    ],
  });

  const toolUse = response.content.find((block): block is Anthropic.ToolUseBlock => block.type === "tool_use");
  if (!toolUse) {
    throw new Error("Claude did not return a calorie estimate.");
  }

  const input = toolUse.input as Record<string, unknown>;
  return Math.round(Number(input.calories_burned) || 0);
}
