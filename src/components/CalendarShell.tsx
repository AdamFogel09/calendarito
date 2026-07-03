"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { addDays } from "date-fns";
import { getEventsInRange } from "@/app/actions/events";
import { formatMonthLabel, fromISODate, getWeekDays, toISODate } from "@/lib/dates";
import { groupEventsByDate } from "@/lib/eventLayout";
import type { CalendarEvent } from "@/lib/types";
import { FloatingAddButton } from "./FloatingAddButton";
import { WeekGrid } from "./WeekGrid";

const SWIPE_COMMIT_RATIO = 0.25;
const SETTLE_MS = 260;
const AXIS_LOCK_PX = 8;

function addWeeks(iso: string, weeks: number): string {
  return toISODate(addDays(fromISODate(iso), weeks * 7));
}

// Three weeks (prev/center/next) sit side by side in a 300%-wide row. Dragging
// translates the row 1:1 with the finger; releasing past the commit threshold
// finishes the slide and relabels which week is "center", otherwise it snaps
// back — the same mechanics as a native photo-gallery swipe.
export function CalendarShell({
  initialWeekStartISO,
  initialEventsByDate,
}: {
  initialWeekStartISO: string;
  initialEventsByDate: Record<string, CalendarEvent[]>;
}) {
  const [centerISO, setCenterISO] = useState(initialWeekStartISO);
  const [weeksCache, setWeeksCache] = useState<Record<string, Record<string, CalendarEvent[]>>>({
    [initialWeekStartISO]: initialEventsByDate,
  });
  const [now, setNow] = useState(() => new Date());
  const [offsetPx, setOffsetPx] = useState(0);
  const [animated, setAnimated] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const axisRef = useRef<"none" | "x" | "y">("none");
  const startRef = useRef({ x: 0, y: 0 });
  const commitDirectionRef = useRef<"prev" | "next" | null>(null);
  const loadingRef = useRef(new Set<string>());

  const prevISO = addWeeks(centerISO, -1);
  const nextISO = addWeeks(centerISO, 1);

  // Keep the current-time line up to date while the page stays open.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  // Prefetch the adjacent weeks so a swipe never has to wait on a network
  // round-trip mid-gesture.
  useEffect(() => {
    for (const iso of [prevISO, centerISO, nextISO]) {
      if (weeksCache[iso] || loadingRef.current.has(iso)) continue;
      loadingRef.current.add(iso);
      const start = fromISODate(iso);
      const end = getWeekDays(start)[6];
      getEventsInRange(iso, toISODate(end))
        .then((events) => {
          setWeeksCache((prev) => ({ ...prev, [iso]: groupEventsByDate(events) }));
        })
        .finally(() => {
          loadingRef.current.delete(iso);
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [centerISO]);

  useEffect(() => {
    window.history.replaceState(null, "", `/calendar?week=${centerISO}`);
  }, [centerISO]);

  function handlePointerDown(e: React.PointerEvent) {
    draggingRef.current = true;
    axisRef.current = "none";
    commitDirectionRef.current = null;
    startRef.current = { x: e.clientX, y: e.clientY };
    setAnimated(false);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some browsers reject capture on non-primary pointers — harmless to skip.
    }
  }

  function handlePointerMove(e: React.PointerEvent) {
    if (!draggingRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;

    if (axisRef.current === "none") {
      if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
      axisRef.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      if (axisRef.current === "y") {
        draggingRef.current = false;
        return;
      }
    }

    e.preventDefault();
    setOffsetPx(dx);
  }

  function endDrag() {
    if (!draggingRef.current || axisRef.current !== "x") {
      draggingRef.current = false;
      axisRef.current = "none";
      return;
    }
    draggingRef.current = false;
    axisRef.current = "none";

    const width = containerRef.current?.offsetWidth ?? 0;
    const commit = width > 0 && Math.abs(offsetPx) > width * SWIPE_COMMIT_RATIO;

    setAnimated(true);
    if (!commit) {
      setOffsetPx(0);
      return;
    }
    commitDirectionRef.current = offsetPx > 0 ? "prev" : "next";
    setOffsetPx(offsetPx > 0 ? width : -width);
  }

  function handleTransitionEnd(e: React.TransitionEvent) {
    if (e.propertyName !== "transform") return;
    const direction = commitDirectionRef.current;
    if (!direction) return;
    commitDirectionRef.current = null;

    setAnimated(false);
    setCenterISO(direction === "prev" ? prevISO : nextISO);
    setOffsetPx(0);
    requestAnimationFrame(() => requestAnimationFrame(() => setAnimated(true)));
  }

  const weekStart = fromISODate(centerISO);

  return (
    <main className="relative flex h-dvh flex-col">
      <div className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-3">
        <Link
          href="/"
          aria-label="Back to home"
          className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-neutral-500 active:bg-neutral-100"
        >
          ‹
        </Link>
        <div className="flex flex-col items-center">
          <h1 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-neutral-900">
            {formatMonthLabel(weekStart)}
          </h1>
          <Link href="/calendar" className="text-[11px] font-semibold text-blue-600">
            Today
          </Link>
        </div>
        <Link
          href="/progress"
          aria-label="Progress"
          className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-neutral-500 active:bg-neutral-100"
        >
          📈
        </Link>
      </div>

      <div
        ref={containerRef}
        className="min-h-0 flex-1 overflow-hidden overscroll-contain"
        style={{ touchAction: "pan-y" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="flex h-full"
          style={{
            width: "300%",
            transform: `translateX(calc(-33.3333% + ${offsetPx}px))`,
            transition: animated ? `transform ${SETTLE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)` : "none",
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          <div className="h-full" style={{ width: "33.3333%" }}>
            <WeekGrid days={getWeekDays(fromISODate(prevISO))} eventsByDate={weeksCache[prevISO] ?? {}} now={now} />
          </div>
          <div className="h-full" style={{ width: "33.3333%" }}>
            <WeekGrid days={getWeekDays(weekStart)} eventsByDate={weeksCache[centerISO] ?? {}} now={now} />
          </div>
          <div className="h-full" style={{ width: "33.3333%" }}>
            <WeekGrid days={getWeekDays(fromISODate(nextISO))} eventsByDate={weeksCache[nextISO] ?? {}} now={now} />
          </div>
        </div>
      </div>

      <FloatingAddButton />
    </main>
  );
}
