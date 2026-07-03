import { getEventsInRange } from "@/app/actions/events";
import { CalendarShell } from "@/components/CalendarShell";
import { groupEventsByDate } from "@/lib/eventLayout";
import { fromISODate, getWeekDays, getWeekStart, toISODate } from "@/lib/dates";

export const dynamic = "force-dynamic";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const { week } = await searchParams;
  const anchorDate = week ? fromISODate(week) : new Date();
  const weekStart = getWeekStart(anchorDate);
  const weekStartISO = toISODate(weekStart);
  const days = getWeekDays(weekStart);

  const events = await getEventsInRange(weekStartISO, toISODate(days[6]));
  const eventsByDate = groupEventsByDate(events);

  return <CalendarShell initialWeekStartISO={weekStartISO} initialEventsByDate={eventsByDate} />;
}
