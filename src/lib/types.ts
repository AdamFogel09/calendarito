export type Category = "basketball" | "gym" | "other_exercise" | "study" | "work" | "personal" | "meal" | "task";

export type BaseEvent = {
  id: string;
  category: Category;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:MM:SS
  duration_minutes: number | null;
  notes: string | null;
  calories_burned: number | null;
  created_at: string;
};

export type BasketballDetails = {
  event_id: string;
  focus_area: string | null;
  intensity: number | null;
  shot_attempts: number;
  shot_makes: number;
};

export type GymExercise = {
  id: string;
  event_id: string;
  exercise_name: string;
  sets: number | null;
  reps: number | null;
  weight: number | null;
  sort_order: number;
};

export type GymDetails = {
  event_id: string;
  split: string | null;
};

export type StudyDetails = {
  event_id: string;
  subject: string | null;
};

export type WorkDetails = {
  event_id: string;
  client_name: string | null;
  task: string | null;
};

export type PersonalDetails = {
  event_id: string;
  title: string;
  reminder_minutes_before: number | null;
  reminder_sent: boolean;
};

export type MealDetails = {
  event_id: string;
  description: string;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

export type TaskDetails = {
  event_id: string;
  title: string;
  completed: boolean;
};

// A fully hydrated event, as used by the UI. `details` shape depends on `category`.
export type CalendarEvent = BaseEvent & {
  basketball?: BasketballDetails | null;
  gym?: GymDetails | null;
  gym_exercises?: GymExercise[];
  study?: StudyDetails | null;
  work?: WorkDetails | null;
  personal?: PersonalDetails | null;
  meal?: MealDetails | null;
  task?: TaskDetails | null;
};

export type NutritionEstimate = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Sex = "male" | "female";

export type UserProfile = {
  sex: Sex;
  age: number;
  height_cm: number;
  deficit_kcal_per_day: number;
  protein_g_per_kg: number;
  fat_pct: number;
  baseline_activity_multiplier: number;
};

export type WeightLog = {
  date: string; // YYYY-MM-DD
  weight_kg: number;
};

export type ExerciseCategory = "gym" | "basketball";

export type ExerciseType = {
  id: string;
  category: ExerciseCategory;
  label: string;
  calories: number | null;
};
