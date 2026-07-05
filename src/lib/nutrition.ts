import type { CalendarEvent, UserProfile } from "./types";

// Mifflin-St Jeor equation.
export function calculateBMR(profile: Pick<UserProfile, "sex" | "age" | "height_cm">, weightKg: number): number {
  const base = 10 * weightKg + 6.25 * profile.height_cm - 5 * profile.age;
  return profile.sex === "male" ? base + 5 : base - 161;
}

// Calories burned from that day's logged basketball/gym/other-exercise sessions. Each event
// carries its own `calories_burned` — set from a known exercise type, an AI
// estimate, or typed by hand at logging time — so this is just a sum, not a
// formula. This is added on top of the baseline TDEE (BMR x a light
// day-to-day multiplier) so the daily calorie goal moves with actual
// training load instead of being a single fixed number every day.
export function sumWorkoutCalories(dayEvents: CalendarEvent[]): number {
  let total = 0;
  for (const event of dayEvents) {
    if (event.category === "basketball" || event.category === "gym" || event.category === "other_exercise") {
      total += event.calories_burned ?? 0;
    }
  }
  return Math.round(total);
}

export type DailyGoal = {
  bmr: number;
  tdee: number;
  workoutCalories: number;
  calorieGoal: number;
  proteinG: number;
  fatG: number;
  carbsG: number;
};

const MIN_CALORIE_GOAL = 1200; // safety floor regardless of deficit setting

export function calculateDailyGoal(profile: UserProfile, weightKg: number, dayEvents: CalendarEvent[]): DailyGoal {
  const bmr = calculateBMR(profile, weightKg);
  const workoutCalories = sumWorkoutCalories(dayEvents);
  const tdee = bmr * profile.baseline_activity_multiplier + workoutCalories;
  const calorieGoal = Math.max(MIN_CALORIE_GOAL, Math.round(tdee - profile.deficit_kcal_per_day));

  const proteinG = Math.round(profile.protein_g_per_kg * weightKg);
  const proteinKcal = proteinG * 4;
  const fatKcal = calorieGoal * profile.fat_pct;
  const fatG = Math.round(fatKcal / 9);
  const carbsKcal = Math.max(0, calorieGoal - proteinKcal - fatKcal);
  const carbsG = Math.round(carbsKcal / 4);

  return {
    bmr: Math.round(bmr),
    tdee: Math.round(tdee),
    workoutCalories,
    calorieGoal,
    proteinG,
    fatG,
    carbsG,
  };
}

export const DEFAULT_PROFILE: UserProfile = {
  sex: "male",
  age: 17,
  height_cm: 187,
  deficit_kcal_per_day: 550,
  protein_g_per_kg: 2.0,
  fat_pct: 0.25,
  baseline_activity_multiplier: 1.3,
};

export const DEFAULT_WEIGHT_KG = 86;

export const DEFICIT_PRESETS = [
  { label: "No deficit — maintain", value: 0 },
  { label: "Mild (~0.25 kg/week)", value: 275 },
  { label: "Moderate (~0.5 kg/week)", value: 550 },
  { label: "Aggressive (~0.75-1 kg/week)", value: 900 },
];
