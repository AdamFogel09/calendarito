import { GRID_HOUR_HEIGHT } from "./constants";
import { timeToMinutes } from "./dates";
import type { CalendarEvent } from "./types";

const DEFAULT_DURATION_MINUTES = 60;
const MIN_BLOCK_HEIGHT = 22; // px, so short events are still tappable/legible

export type PositionedEvent = {
  event: CalendarEvent;
  top: number; // px from the top of the grid
  height: number; // px
  col: number; // 0-indexed column within its overlap cluster
  numCols: number; // total columns in that cluster
};

// Lays out a single day's timed events into non-overlapping columns. Events
// that overlap in time share the column width; events that don't overlap
// each get the full column width. Clusters are detected by tracking the
// running max end-time: a new event starting at/after that max can't overlap
// anything already placed, so it starts a fresh cluster.
export function layoutTimedEvents(events: CalendarEvent[]): PositionedEvent[] {
  const timed = events
    .filter((e) => e.time)
    .map((e) => {
      const start = timeToMinutes(e.time as string);
      const duration = e.duration_minutes && e.duration_minutes > 0 ? e.duration_minutes : DEFAULT_DURATION_MINUTES;
      return { event: e, start, end: start + duration };
    })
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const result: PositionedEvent[] = [];
  let cluster: typeof timed = [];
  let clusterEnd = -Infinity;

  function flushCluster() {
    if (cluster.length === 0) return;
    const columnEnds: number[] = [];
    const placements: { item: (typeof timed)[number]; col: number }[] = [];

    for (const item of cluster) {
      let col = columnEnds.findIndex((end) => end <= item.start);
      if (col === -1) {
        col = columnEnds.length;
        columnEnds.push(item.end);
      } else {
        columnEnds[col] = item.end;
      }
      placements.push({ item, col });
    }

    const numCols = columnEnds.length;
    for (const { item, col } of placements) {
      result.push({
        event: item.event,
        top: (item.start / 60) * GRID_HOUR_HEIGHT,
        height: Math.max(((item.end - item.start) / 60) * GRID_HOUR_HEIGHT, MIN_BLOCK_HEIGHT),
        col,
        numCols,
      });
    }
    cluster = [];
  }

  for (const item of timed) {
    if (item.start >= clusterEnd) {
      flushCluster();
      clusterEnd = item.end;
    } else {
      clusterEnd = Math.max(clusterEnd, item.end);
    }
    cluster.push(item);
  }
  flushCluster();

  return result;
}

export function getAllDayEvents(events: CalendarEvent[]): CalendarEvent[] {
  return events.filter((e) => !e.time);
}

export function groupEventsByDate(events: CalendarEvent[]): Record<string, CalendarEvent[]> {
  const eventsByDate: Record<string, CalendarEvent[]> = {};
  for (const event of events) {
    const list = eventsByDate[event.date] ?? [];
    list.push(event);
    eventsByDate[event.date] = list;
  }
  return eventsByDate;
}
