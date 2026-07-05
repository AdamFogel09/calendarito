"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseServerClient } from "@/lib/supabase-server";
import type {
  BaseEvent,
  BasketballDetails,
  CalendarEvent,
  Category,
  GymDetails,
  GymExercise,
  MealDetails,
  PersonalDetails,
  StudyDetails,
  TaskDetails,
  WorkDetails,
} from "@/lib/types";

export type GymExerciseInput = {
  exercise_name: string;
  sets?: number | null;
  reps?: number | null;
  weight?: number | null;
};

export type EventInput = {
  category: Category;
  date: string;
  time?: string | null;
  duration_minutes?: number | null;
  notes?: string | null;

  // basketball / gym calorie tracking
  calories_burned?: number | null;

  // basketball
  focus_area?: string | null;
  intensity?: number | null;
  shot_attempts?: number | null;
  shot_makes?: number | null;

  // gym
  split?: string | null;
  exercises?: GymExerciseInput[];

  // study
  subject?: string | null;

  // work
  client_name?: string | null;
  task?: string | null;

  // personal
  title?: string | null;
  reminder_minutes_before?: number | null;

  // meal
  description?: string | null;
  calories?: number | null;
  protein?: number | null;
  carbs?: number | null;
  fat?: number | null;

  // task (also uses `title` above)
  completed?: boolean | null;
};

// Fetches every category-detail row for a batch of base events and merges them
// into fully hydrated CalendarEvent objects. One query per category table that's
// actually present in the batch, rather than N+1 queries per event.
async function hydrateEvents(baseEvents: BaseEvent[]): Promise<CalendarEvent[]> {
  const supabase = getSupabaseServerClient();
  const events: CalendarEvent[] = baseEvents.map((e) => ({ ...e }));
  const byId = new Map(events.map((e) => [e.id, e]));

  const idsFor = (category: Category) => baseEvents.filter((e) => e.category === category).map((e) => e.id);

  const basketballIds = idsFor("basketball");
  const gymIds = idsFor("gym");
  const studyIds = idsFor("study");
  const workIds = idsFor("work");
  const personalIds = idsFor("personal");
  const mealIds = idsFor("meal");
  const taskIds = idsFor("task");

  await Promise.all([
    (async () => {
      if (basketballIds.length === 0) return;
      const { data } = await supabase.from("basketball_sessions").select("*").in("event_id", basketballIds);
      (data as BasketballDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.basketball = row;
      });
    })(),
    (async () => {
      if (gymIds.length === 0) return;
      const [sessions, exercises] = await Promise.all([
        supabase.from("gym_sessions").select("*").in("event_id", gymIds),
        supabase.from("gym_exercises").select("*").in("event_id", gymIds).order("sort_order", { ascending: true }),
      ]);
      (sessions.data as GymDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.gym = row;
      });
      (exercises.data as GymExercise[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.gym_exercises = [...(event.gym_exercises ?? []), row];
      });
    })(),
    (async () => {
      if (studyIds.length === 0) return;
      const { data } = await supabase.from("study_sessions").select("*").in("event_id", studyIds);
      (data as StudyDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.study = row;
      });
    })(),
    (async () => {
      if (workIds.length === 0) return;
      const { data } = await supabase.from("work_sessions").select("*").in("event_id", workIds);
      (data as WorkDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.work = row;
      });
    })(),
    (async () => {
      if (personalIds.length === 0) return;
      const { data } = await supabase.from("personal_events").select("*").in("event_id", personalIds);
      (data as PersonalDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.personal = row;
      });
    })(),
    (async () => {
      if (mealIds.length === 0) return;
      const { data } = await supabase.from("meals").select("*").in("event_id", mealIds);
      (data as MealDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.meal = row;
      });
    })(),
    (async () => {
      if (taskIds.length === 0) return;
      const { data } = await supabase.from("tasks").select("*").in("event_id", taskIds);
      (data as TaskDetails[] | null)?.forEach((row) => {
        const event = byId.get(row.event_id);
        if (event) event.task = row;
      });
    })(),
  ]);

  return events;
}

export async function getEventsInRange(startDate: string, endDate: string): Promise<CalendarEvent[]> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .gte("date", startDate)
    .lte("date", endDate)
    .order("date", { ascending: true })
    .order("time", { ascending: true, nullsFirst: false });

  if (error) throw new Error(error.message);
  return hydrateEvents((data as BaseEvent[]) ?? []);
}

export async function getEventById(id: string): Promise<CalendarEvent | null> {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const [hydrated] = await hydrateEvents([data as BaseEvent]);
  return hydrated;
}

export async function createEvent(input: EventInput): Promise<string> {
  const supabase = getSupabaseServerClient();

  const { data: event, error } = await supabase
    .from("events")
    .insert({
      category: input.category,
      date: input.date,
      time: input.time || null,
      duration_minutes: input.duration_minutes ?? null,
      notes: input.notes || null,
      calories_burned: input.calories_burned ?? null,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);
  const eventId = event.id as string;

  await insertCategoryDetails(eventId, input);

  revalidatePath("/");
  revalidatePath("/progress");
  return eventId;
}

export async function updateEvent(id: string, input: EventInput): Promise<void> {
  const supabase = getSupabaseServerClient();

  const { error } = await supabase
    .from("events")
    .update({
      date: input.date,
      time: input.time || null,
      duration_minutes: input.duration_minutes ?? null,
      notes: input.notes || null,
      calories_burned: input.calories_burned ?? null,
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  // Simplest correct approach for a low-volume single-user app: replace the
  // detail row(s) rather than diffing field-by-field.
  await deleteCategoryDetails(id, input.category);
  await insertCategoryDetails(id, input);

  revalidatePath("/");
  revalidatePath("/progress");
  revalidatePath(`/event/${id}`);
}

export async function deleteEvent(id: string): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/");
  revalidatePath("/progress");
}

async function deleteCategoryDetails(eventId: string, category: Category) {
  const supabase = getSupabaseServerClient();
  const table = detailTableFor(category);
  if (!table) return;
  if (table === "gym_sessions") {
    await supabase.from("gym_exercises").delete().eq("event_id", eventId);
  }
  await supabase.from(table).delete().eq("event_id", eventId);
}

function detailTableFor(category: Category) {
  switch (category) {
    case "basketball":
      return "basketball_sessions";
    case "gym":
      return "gym_sessions";
    case "other_exercise":
      return null;
    case "study":
      return "study_sessions";
    case "work":
      return "work_sessions";
    case "personal":
      return "personal_events";
    case "meal":
      return "meals";
    case "task":
      return "tasks";
  }
}

async function insertCategoryDetails(eventId: string, input: EventInput) {
  const supabase = getSupabaseServerClient();

  switch (input.category) {
    case "basketball": {
      const { error } = await supabase.from("basketball_sessions").insert({
        event_id: eventId,
        focus_area: input.focus_area || null,
        intensity: input.intensity ?? null,
        shot_attempts: input.shot_attempts ?? 0,
        shot_makes: input.shot_makes ?? 0,
      });
      if (error) throw new Error(error.message);
      break;
    }
    case "gym": {
      const { error } = await supabase.from("gym_sessions").insert({
        event_id: eventId,
        split: input.split || null,
      });
      if (error) throw new Error(error.message);

      const exercises = input.exercises ?? [];
      if (exercises.length > 0) {
        const { error: exError } = await supabase.from("gym_exercises").insert(
          exercises.map((ex, index) => ({
            event_id: eventId,
            exercise_name: ex.exercise_name,
            sets: ex.sets ?? null,
            reps: ex.reps ?? null,
            weight: ex.weight ?? null,
            sort_order: index,
          }))
        );
        if (exError) throw new Error(exError.message);
      }
      break;
    }
    case "other_exercise":
      // No detail table — date/time/notes/calories_burned already live on the base event row.
      break;
    case "study": {
      const { error } = await supabase.from("study_sessions").insert({
        event_id: eventId,
        subject: input.subject || null,
      });
      if (error) throw new Error(error.message);
      break;
    }
    case "work": {
      const { error } = await supabase.from("work_sessions").insert({
        event_id: eventId,
        client_name: input.client_name || null,
        task: input.task || null,
      });
      if (error) throw new Error(error.message);
      break;
    }
    case "personal": {
      const { error } = await supabase.from("personal_events").insert({
        event_id: eventId,
        title: input.title || "Untitled",
        reminder_minutes_before: input.reminder_minutes_before ?? null,
        reminder_sent: false,
      });
      if (error) throw new Error(error.message);
      break;
    }
    case "meal": {
      const { error } = await supabase.from("meals").insert({
        event_id: eventId,
        description: input.description || "",
        calories: input.calories ?? null,
        protein: input.protein ?? null,
        carbs: input.carbs ?? null,
        fat: input.fat ?? null,
      });
      if (error) throw new Error(error.message);
      break;
    }
    case "task": {
      const { error } = await supabase.from("tasks").insert({
        event_id: eventId,
        title: input.title || "Untitled",
        completed: input.completed ?? false,
      });
      if (error) throw new Error(error.message);
      break;
    }
  }
}

export async function setTaskCompleted(eventId: string, completed: boolean): Promise<void> {
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("tasks").update({ completed }).eq("event_id", eventId);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}
