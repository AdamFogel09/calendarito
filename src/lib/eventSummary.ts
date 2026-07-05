import type { CalendarEvent } from "./types";

export function summaryFor(event: CalendarEvent): string {
  switch (event.category) {
    case "basketball": {
      const b = event.basketball;
      if (!b) return "Basketball";
      const parts = [b.focus_area, b.shot_attempts > 0 ? `${b.shot_makes}/${b.shot_attempts} shots` : null].filter(
        Boolean
      );
      return parts.join(" · ") || "Basketball";
    }
    case "gym": {
      const count = event.gym_exercises?.length ?? 0;
      const parts = [event.gym?.split, count > 0 ? `${count} exercise${count === 1 ? "" : "s"}` : null].filter(
        Boolean
      );
      return parts.join(" · ") || "Gym";
    }
    case "other_exercise":
      return event.notes || "Other";
    case "study":
      return event.study?.subject || "Study";
    case "work": {
      const parts = [event.work?.client_name, event.work?.task].filter(Boolean);
      return parts.join(" · ") || "Work";
    }
    case "personal":
      return event.personal?.title || "General";
    case "meal":
      return event.meal?.description || "Meal";
    case "task":
      return event.task?.title || "Task";
  }
}
