"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  GRID_ALLDAY_ROW_MIN_HEIGHT,
  GRID_DAY_HEADER_HEIGHT,
  GRID_END_HOUR,
  GRID_HOUR_HEIGHT,
  GRID_START_HOUR,
  GRID_TIME_GUTTER_WIDTH,
} from "@/lib/constants";
import { formatDayName, formatDayNumber, toISODate, todayISODate } from "@/lib/dates";
import { getAllDayEvents, layoutTimedEvents } from "@/lib/eventLayout";
import type { CalendarEvent } from "@/lib/types";
import { AllDayChip } from "./AllDayChip";
import { GridEventBlock } from "./GridEventBlock";

const HOURS = Array.from({ length: GRID_END_HOUR - GRID_START_HOUR }, (_, i) => GRID_START_HOUR + i);

function formatHourLabel(hour: number): string {
  if (hour === 0) return "";
  return `${hour}:00`;
}

// A single week's hour grid. This is a pure "pane" — it owns its own vertical
// scroll position (scrolled to the current time on mount) but has no opinion
// on horizontal week-to-week navigation; that's handled by the carousel that
// mounts three of these side by side (see CalendarShell).
export function WeekGrid({ days, eventsByDate, now }: { days: Date[]; eventsByDate: Record<string, CalendarEvent[]>; now: Date }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const todayIso = todayISODate();
  const nowTop = ((now.getHours() * 60 + now.getMinutes()) / 60) * GRID_HOUR_HEIGHT;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Open scrolled to the current time (with a couple hours of context above
    // it) instead of always starting at midnight.
    el.scrollTop = Math.max(0, nowTop - 2 * GRID_HOUR_HEIGHT);
    // Only run once on mount for this week — not on every `now` tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const gridHeight = (GRID_END_HOUR - GRID_START_HOUR) * GRID_HOUR_HEIGHT;
  const hasAllDay = days.some((d) => getAllDayEvents(eventsByDate[toISODate(d)] ?? []).length > 0);

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain">
      <div className="relative min-w-full">
        {/* Weekday / date header row */}
        <div
          className="sticky top-0 z-30 flex border-b border-neutral-200 bg-white"
          style={{ height: GRID_DAY_HEADER_HEIGHT }}
        >
          <div className="shrink-0 border-r border-neutral-200" style={{ width: GRID_TIME_GUTTER_WIDTH }} />
          {days.map((day) => {
            const iso = toISODate(day);
            const isToday = iso === todayIso;
            return (
              <Link
                key={iso}
                href={`/add?date=${iso}`}
                className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1 border-r border-neutral-100"
              >
                <span className="text-[10px] font-medium uppercase text-neutral-400">{formatDayName(day)}</span>
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full font-[family-name:var(--font-display)] text-sm font-bold ${
                    isToday ? "bg-blue-600 text-white" : "text-neutral-900"
                  }`}
                >
                  {formatDayNumber(day)}
                </span>
              </Link>
            );
          })}
        </div>

        {/* All-day row: events with no specific time */}
        {hasAllDay && (
          <div
            className="sticky z-20 flex border-b border-neutral-200 bg-white"
            style={{ top: GRID_DAY_HEADER_HEIGHT, minHeight: GRID_ALLDAY_ROW_MIN_HEIGHT }}
          >
            <div
              className="flex shrink-0 items-center justify-end border-r border-neutral-200 pr-1"
              style={{ width: GRID_TIME_GUTTER_WIDTH }}
            >
              <span className="text-[7px] font-medium uppercase leading-none text-neutral-400">All day</span>
            </div>
            {days.map((day) => {
              const iso = toISODate(day);
              const allDay = getAllDayEvents(eventsByDate[iso] ?? []);
              return (
                <div key={iso} className="flex min-w-0 flex-1 flex-col gap-1 border-r border-neutral-100 p-0.5">
                  {allDay.map((event) => (
                    <AllDayChip key={event.id} event={event} />
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Hour grid */}
        <div className="flex">
          <div className="shrink-0 border-r border-neutral-200" style={{ width: GRID_TIME_GUTTER_WIDTH }}>
            {HOURS.map((hour) => (
              <div key={hour} className="relative border-b border-neutral-100" style={{ height: GRID_HOUR_HEIGHT }}>
                <span className="absolute -top-1.5 right-1 text-[9px] text-neutral-400">{formatHourLabel(hour)}</span>
              </div>
            ))}
          </div>

          <div className="relative flex flex-1">
            {days.map((day) => {
              const iso = toISODate(day);
              const positioned = layoutTimedEvents(eventsByDate[iso] ?? []);
              return (
                <div
                  key={iso}
                  className="relative min-w-0 flex-1 border-r border-neutral-100"
                  style={{ height: gridHeight }}
                >
                  {HOURS.map((hour) => (
                    <div key={hour} className="border-b border-neutral-100" style={{ height: GRID_HOUR_HEIGHT }} />
                  ))}
                  {positioned.map((p) => (
                    <GridEventBlock key={p.event.id} positioned={p} />
                  ))}
                  {iso === todayIso && (
                    <div
                      className="pointer-events-none absolute inset-x-0 z-10 flex items-center"
                      style={{ top: nowTop }}
                    >
                      <span className="-ml-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      <span className="h-[2px] flex-1 bg-blue-600" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
