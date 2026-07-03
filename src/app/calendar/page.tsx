import { getEventsInRange } from "@/app/actions/events";
import { FloatingAddButton } from "@/components/FloatingAddButton";
import { WeekGrid } from "@/components/WeekGrid";
import { WeekHeader } from "@/components/WeekHeader";
import { fromISODate, getWeekDays, getWeekStart, toISODate } from "@/lib/dates";
import type { CalendarEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week } = await searchParams;
  const anchorDate = week ? fromISODate(week) : new Date();
  const weekStart = getWeekStart(anchorDate);
  const days = getWeekDays(weekStart);

  const events = await getEventsInRange(toISODate(days[0]), toISODate(days[6]));

  const eventsByDate: Record<string, CalendarEvent[]> = {};
  for (const event of events) {
    const list = eventsByDate[event.date] ?? [];
    list.push(event);
    eventsByDate[event.date] = list;
  }

  return (
    <main className="relative flex h-dvh flex-col">
      <WeekHeader weekStart={weekStart} />
      <div className="min-h-0 flex-1">
        <WeekGrid days={days} eventsByDate={eventsByDate} />
      </div>
      <FloatingAddButton />
    </main>
  );
}
