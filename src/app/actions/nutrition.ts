"use server";

import { subDays } from "date-fns";
import { getEventsInRange } from "./events";
import { getMealProgress } from "./progress";
import { getProfile, getWeightHistory } from "./profile";
import { toISODate } from "@/lib/dates";
import { calculateDailyGoal, DEFAULT_PROFILE, DEFAULT_WEIGHT_KG } from "@/lib/nutrition";
import type { CalendarEvent, UserProfile, WeightLog } from "@/lib/types";

export type DayNutrition = {
  date: string;
  weightKg: number;
  tdee: number;
  calorieGoal: number;
  proteinGoal: number;
  fatGoal: number;
  carbsGoal: number;
  actualCalories: number;
  actualProtein: number;
  actualCarbs: number;
  actualFat: number;
  netVsTDEE: number; // actual - TDEE; negative means a deficit that day
};

export type NutritionSummary = {
  hasProfile: boolean;
  profile: UserProfile;
  latestWeightKg: number;
  today: DayNutrition;
  todayMeals: CalendarEvent[];
  todayWorkouts: CalendarEvent[];
  history: DayNutrition[]; // prior days, oldest first (excludes today)
  weightSeries: WeightLog[];
};

function nearestWeightOnOrBefore(weightLogs: WeightLog[], date: string, fallback: number): number {
  let best: WeightLog | null = null;
  for (const log of weightLogs) {
    if (log.date <= date && (!best || log.date > best.date)) best = log;
  }
  return best?.weight_kg ?? weightLogs[0]?.weight_kg ?? fallback;
}

export async function getNutritionSummary(daysBack = 30): Promise<NutritionSummary> {
  const profileRaw = await getProfile();
  const profile = profileRaw ?? DEFAULT_PROFILE;

  const weightLogs = await getWeightHistory(730);
  const latestWeightKg = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight_kg : DEFAULT_WEIGHT_KG;

  const today = new Date();
  const startISO = toISODate(subDays(today, daysBack - 1));
  const todayISO = toISODate(today);

  const [events, mealTotals] = await Promise.all([getEventsInRange(startISO, todayISO), getMealProgress(daysBack)]);

  const mealsByDate = new Map(mealTotals.map((m) => [m.date, m]));
  const eventsByDate = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    if (event.category !== "basketball" && event.category !== "gym" && event.category !== "other_exercise") continue;
    const list = eventsByDate.get(event.date) ?? [];
    list.push(event);
    eventsByDate.set(event.date, list);
  }

  const days: DayNutrition[] = [];
  for (let i = 0; i < daysBack; i++) {
    const date = toISODate(subDays(today, daysBack - 1 - i));
    const weightKg = nearestWeightOnOrBefore(weightLogs, date, DEFAULT_WEIGHT_KG);
    const goal = calculateDailyGoal(profile, weightKg, eventsByDate.get(date) ?? []);
    const meals = mealsByDate.get(date);
    const actualCalories = meals?.calories ?? 0;

    days.push({
      date,
      weightKg,
      tdee: goal.tdee,
      calorieGoal: goal.calorieGoal,
      proteinGoal: goal.proteinG,
      fatGoal: goal.fatG,
      carbsGoal: goal.carbsG,
      actualCalories,
      actualProtein: meals?.protein ?? 0,
      actualCarbs: meals?.carbs ?? 0,
      actualFat: meals?.fat ?? 0,
      netVsTDEE: Math.round(actualCalories - goal.tdee),
    });
  }

  return {
    hasProfile: profileRaw !== null,
    profile,
    latestWeightKg,
    today: days[days.length - 1],
    todayMeals: events.filter((e) => e.category === "meal" && e.date === todayISO),
    todayWorkouts: (eventsByDate.get(todayISO) ?? []).slice().sort((a, b) => (a.time ?? "").localeCompare(b.time ?? "")),
    history: days.slice(0, -1),
    weightSeries: weightLogs,
  };
}
