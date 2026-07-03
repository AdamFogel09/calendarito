import type { ExerciseCategory, ExerciseType } from "./types";

// Case-insensitive match against a session's focus_area/split, so "upper body"
// typed in the add-event form still finds the "Upper Body" exercise type.
export function findExerciseType(
  types: ExerciseType[],
  category: ExerciseCategory,
  label: string | null | undefined
): ExerciseType | null {
  if (!label) return null;
  const normalized = label.trim().toLowerCase();
  return types.find((t) => t.category === category && t.label.trim().toLowerCase() === normalized) ?? null;
}
