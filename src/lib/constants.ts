import type { Category } from "./types";

// All dates/times in this app are entered and displayed as Israel local time.
export const TIMEZONE = "Asia/Jerusalem";

export const CATEGORIES: Category[] = ["basketball", "gym", "other_exercise", "study", "work", "personal", "meal", "task"];

export const CATEGORY_LABEL: Record<Category, string> = {
  basketball: "Basketball",
  gym: "Gym",
  other_exercise: "Other",
  study: "Study",
  work: "Work",
  personal: "General",
  meal: "Meal",
  task: "Task",
};

export const CATEGORY_EMOJI: Record<Category, string> = {
  basketball: "🏀",
  gym: "🏋️",
  other_exercise: "🔥",
  study: "📚",
  work: "💼",
  personal: "📌",
  meal: "🍽️",
  task: "✅",
};

// Category colors for the light, bright theme. Kept together so the week
// grid, add flow, event detail, and progress charts all read from the same
// source of truth.
//   - hex/solid/solidText: vivid block fill for grid events (white text on top)
//   - soft*: pale tint used for cards, borders, and badges on white pages
export const CATEGORY_COLOR: Record<
  Category,
  { hex: string; solid: string; solidText: string; softBg: string; softBorder: string; softText: string }
> = {
  basketball: {
    hex: "#f97316",
    solid: "bg-orange-500",
    solidText: "text-white",
    softBg: "bg-orange-50",
    softBorder: "border-orange-200",
    softText: "text-orange-700",
  },
  gym: {
    hex: "#ef4444",
    solid: "bg-red-500",
    solidText: "text-white",
    softBg: "bg-red-50",
    softBorder: "border-red-200",
    softText: "text-red-700",
  },
  other_exercise: {
    hex: "#f59e0b",
    solid: "bg-amber-500",
    solidText: "text-white",
    softBg: "bg-amber-50",
    softBorder: "border-amber-200",
    softText: "text-amber-700",
  },
  study: {
    hex: "#3b82f6",
    solid: "bg-blue-500",
    solidText: "text-white",
    softBg: "bg-blue-50",
    softBorder: "border-blue-200",
    softText: "text-blue-700",
  },
  work: {
    hex: "#a855f7",
    solid: "bg-purple-500",
    solidText: "text-white",
    softBg: "bg-purple-50",
    softBorder: "border-purple-200",
    softText: "text-purple-700",
  },
  personal: {
    hex: "#6366f1",
    solid: "bg-indigo-500",
    solidText: "text-white",
    softBg: "bg-indigo-50",
    softBorder: "border-indigo-200",
    softText: "text-indigo-700",
  },
  meal: {
    hex: "#16a34a",
    solid: "bg-green-600",
    solidText: "text-white",
    softBg: "bg-green-50",
    softBorder: "border-green-200",
    softText: "text-green-700",
  },
  task: {
    hex: "#0d9488",
    solid: "bg-teal-600",
    solidText: "text-white",
    softBg: "bg-teal-50",
    softBorder: "border-teal-200",
    softText: "text-teal-700",
  },
};

// Default suggestions for free-editable fields. Shown as <datalist> options, but
// the user can always type something new — nothing here is enforced.
export const DEFAULT_FOCUS_AREAS = [
  "Team Basketball (90 min)",
  "40 min Basketball + 40 min Athletics",
  "Solo Basketball (60 min)",
  "Solo Basketball (90 min)",
];

// Sentinel value for the "Other" option in a dropdown — when selected, the
// form shows a free-text box instead and uses that text as the actual value
// (this sentinel itself is never saved).
export const OTHER_OPTION = "Other";

export const DEFAULT_GYM_SPLITS = ["Upper", "Lower", "Upper and Core", "Lower and Core"];

// Maps each gym split to the exercise-type label(s) (set with real calorie
// values in Settings — see migration 005) whose calories should be summed for
// the auto-filled estimate — "Upper and Core" is the Upper Body Workout
// number plus the Core Workout number.
export const GYM_SPLIT_CALORIE_COMPONENTS: Record<string, string[]> = {
  Upper: ["Upper Body Workout"],
  Lower: ["Lower Body Workout"],
  "Upper and Core": ["Upper Body Workout", "Core Workout"],
  "Lower and Core": ["Lower Body Workout", "Core Workout"],
};
export const DEFAULT_STUDY_SUBJECTS = ["Math", "English", "Hebrew", "Science", "History"];

// Time-grid week view sizing. Day columns are fluid (equal fractions of the
// available width) so all 7 fit on screen at once — no horizontal scroll.
export const GRID_HOUR_HEIGHT = 60; // px per hour
export const GRID_TIME_GUTTER_WIDTH = 38; // px, the hour-label column (fits "14:00")
export const GRID_START_HOUR = 0;
export const GRID_END_HOUR = 24;
export const GRID_DAY_HEADER_HEIGHT = 60; // px, the weekday/date row
export const GRID_ALLDAY_ROW_MIN_HEIGHT = 36; // px

export const REMINDER_OPTIONS = [
  { label: "At time of event", value: 0 },
  { label: "5 minutes before", value: 5 },
  { label: "15 minutes before", value: 15 },
  { label: "30 minutes before", value: 30 },
  { label: "1 hour before", value: 60 },
  { label: "1 day before", value: 1440 },
];
