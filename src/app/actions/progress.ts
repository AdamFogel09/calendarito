"use server";

import { format, startOfWeek, subDays } from "date-fns";
import { getSupabaseServerClient } from "@/lib/supabase-server";

export type GymExercisePoint = { date: string; weight: number | null; reps: number | null; sets: number | null };
export type GymProgress = { exerciseNames: string[]; pointsByExercise: Record<string, GymExercisePoint[]> };

export async function getGymProgress(daysBack = 180): Promise<GymProgress> {
  const supabase = getSupabaseServerClient();
  const since = format(subDays(new Date(), daysBack), "yyyy-MM-dd");

  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("id, date")
    .eq("category", "gym")
    .gte("date", since)
    .order("date", { ascending: true });
  if (eventsError) throw new Error(eventsError.message);

  const dateByEventId = new Map((events ?? []).map((e) => [e.id, e.date as string]));
  const eventIds = (events ?? []).map((e) => e.id);
  if (eventIds.length === 0) return { exerciseNames: [], pointsByExercise: {} };

  const { data: exercises, error: exercisesError } = await supabase
    .from("gym_exercises")
    .select("event_id, exercise_name, weight, reps, sets")
    .in("event_id", eventIds);
  if (exercisesError) throw new Error(exercisesError.message);

  const pointsByExercise: Record<string, GymExercisePoint[]> = {};
  for (const row of exercises ?? []) {
    const date = dateByEventId.get(row.event_id);
    if (!date) continue;
    const list = pointsByExercise[row.exercise_name] ?? [];
    list.push({ date, weight: row.weight, reps: row.reps, sets: row.sets });
    pointsByExercise[row.exercise_name] = list;
  }
  for (const name of Object.keys(pointsByExercise)) {
    pointsByExercise[name].sort((a, b) => a.date.localeCompare(b.date));
  }

  return { exerciseNames: Object.keys(pointsByExercise).sort(), pointsByExercise };
}

export type BasketballSessionPoint = { date: string; attempts: number; makes: number; percentage: number | null };
export type WeeklyCount = { week: string; count: number };
export type BasketballProgress = { sessions: BasketballSessionPoint[]; weeklyFrequency: WeeklyCount[] };

export async function getBasketballProgress(daysBack = 180): Promise<BasketballProgress> {
  const supabase = getSupabaseServerClient();
  const since = format(subDays(new Date(), daysBack), "yyyy-MM-dd");

  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("id, date")
    .eq("category", "basketball")
    .gte("date", since)
    .order("date", { ascending: true });
  if (eventsError) throw new Error(eventsError.message);

  const eventIds = (events ?? []).map((e) => e.id);

  const { data: sessions, error: sessionsError } =
    eventIds.length === 0
      ? { data: [], error: null }
      : await supabase.from("basketball_sessions").select("event_id, shot_attempts, shot_makes").in("event_id", eventIds);
  if (sessionsError) throw new Error(sessionsError.message);

  const shotsByEventId = new Map((sessions ?? []).map((s) => [s.event_id, s]));

  const sessionPoints: BasketballSessionPoint[] = (events ?? []).map((e) => {
    const shots = shotsByEventId.get(e.id);
    const attempts = shots?.shot_attempts ?? 0;
    const makes = shots?.shot_makes ?? 0;
    return {
      date: e.date,
      attempts,
      makes,
      percentage: attempts > 0 ? Math.round((makes / attempts) * 100) : null,
    };
  });

  const weekCounts = new Map<string, number>();
  for (const e of events ?? []) {
    const weekStart = format(startOfWeek(new Date(e.date), { weekStartsOn: 0 }), "yyyy-MM-dd");
    weekCounts.set(weekStart, (weekCounts.get(weekStart) ?? 0) + 1);
  }
  const weeklyFrequency = Array.from(weekCounts.entries())
    .map(([week, count]) => ({ week, count }))
    .sort((a, b) => a.week.localeCompare(b.week));

  return { sessions: sessionPoints, weeklyFrequency };
}

export type DailyMealTotals = {
  date: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export async function getMealProgress(daysBack = 30): Promise<DailyMealTotals[]> {
  const supabase = getSupabaseServerClient();
  const since = format(subDays(new Date(), daysBack), "yyyy-MM-dd");

  const { data: events, error: eventsError } = await supabase
    .from("events")
    .select("id, date")
    .eq("category", "meal")
    .gte("date", since);
  if (eventsError) throw new Error(eventsError.message);

  const eventIds = (events ?? []).map((e) => e.id);
  const dateByEventId = new Map((events ?? []).map((e) => [e.id, e.date as string]));
  if (eventIds.length === 0) return [];

  const { data: meals, error: mealsError } = await supabase
    .from("meals")
    .select("event_id, calories, protein, carbs, fat")
    .in("event_id", eventIds);
  if (mealsError) throw new Error(mealsError.message);

  const totalsByDate = new Map<string, DailyMealTotals>();
  for (const meal of meals ?? []) {
    const date = dateByEventId.get(meal.event_id);
    if (!date) continue;
    const current = totalsByDate.get(date) ?? { date, calories: 0, protein: 0, carbs: 0, fat: 0 };
    current.calories += meal.calories ?? 0;
    current.protein += meal.protein ?? 0;
    current.carbs += meal.carbs ?? 0;
    current.fat += meal.fat ?? 0;
    totalsByDate.set(date, current);
  }

  return Array.from(totalsByDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

export type WeeklyHours = { week: string; studyHours: number; workHours: number };

export async function getStudyWorkProgress(daysBack = 90): Promise<WeeklyHours[]> {
  const supabase = getSupabaseServerClient();
  const since = format(subDays(new Date(), daysBack), "yyyy-MM-dd");

  const { data: events, error } = await supabase
    .from("events")
    .select("date, category, duration_minutes")
    .in("category", ["study", "work"])
    .gte("date", since);
  if (error) throw new Error(error.message);

  const byWeek = new Map<string, WeeklyHours>();
  for (const e of events ?? []) {
    const weekStart = format(startOfWeek(new Date(e.date), { weekStartsOn: 0 }), "yyyy-MM-dd");
    const current = byWeek.get(weekStart) ?? { week: weekStart, studyHours: 0, workHours: 0 };
    const hours = (e.duration_minutes ?? 0) / 60;
    if (e.category === "study") current.studyHours += hours;
    else current.workHours += hours;
    byWeek.set(weekStart, current);
  }

  return Array.from(byWeek.values()).sort((a, b) => a.week.localeCompare(b.week));
}
