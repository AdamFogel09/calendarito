import { addDays, format, parseISO, startOfWeek } from "date-fns";

// Weeks start on Sunday (Israel convention), not Monday.
const WEEK_STARTS_ON = 0;

export function getWeekStart(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: WEEK_STARTS_ON });
}

export function getWeekDays(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function fromISODate(isoDate: string): Date {
  return parseISO(isoDate);
}

export function formatDayName(date: Date): string {
  return format(date, "EEE"); // Sun, Mon, ...
}

export function formatDayNumber(date: Date): string {
  return format(date, "d");
}

export function formatMonthLabel(date: Date): string {
  return format(date, "MMMM yyyy");
}

// 24-hour format ("14:00"), not 12-hour AM/PM — matches the hour-grid labels.
export function formatTime(time: string | null): string {
  if (!time) return "";
  const [h, m] = time.split(":");
  return `${Number(h)}:${m.padStart(2, "0")}`;
}

function addMinutesToTime(time: string, minutes: number): string {
  const total = ((timeToMinutes(time) + minutes) % 1440 + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Renders a start/end range like "12:00–14:00" when a duration is known,
// otherwise just the start time.
export function formatTimeRange(time: string | null, durationMinutes: number | null): string {
  if (!time) return "";
  const start = formatTime(time);
  if (!durationMinutes) return start;
  return `${start}–${formatTime(addMinutesToTime(time, durationMinutes))}`;
}

export function isSameISODate(a: string, b: string): boolean {
  return a === b;
}

export function todayISODate(): string {
  return toISODate(new Date());
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

// Duration in minutes between a start and end time-of-day, for the
// start/end range inputs used in the add-event forms. Assumes same-day
// (end doesn't wrap past midnight); returns null if either is missing or
// the range is zero/negative.
export function minutesBetween(start: string, end: string): number | null {
  if (!start || !end) return null;
  const diff = timeToMinutes(end) - timeToMinutes(start);
  return diff > 0 ? diff : null;
}
