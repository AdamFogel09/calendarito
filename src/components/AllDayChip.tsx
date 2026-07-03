"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setTaskCompleted } from "@/app/actions/events";
import { CATEGORY_COLOR } from "@/lib/constants";
import { summaryFor } from "@/lib/eventSummary";
import type { CalendarEvent } from "@/lib/types";

// Events without a specific time (most meals, and any category left blank)
// render as a small chip above the hour grid rather than a positioned block.
export function AllDayChip({ event }: { event: CalendarEvent }) {
  if (event.category === "task") {
    return <TaskChip event={event} />;
  }

  const color = CATEGORY_COLOR[event.category];
  return (
    <Link
      href={`/event/${event.id}`}
      className={`block truncate rounded px-1 py-0.5 text-[9px] font-semibold ${color.solid} ${color.solidText} active:opacity-80`}
    >
      {summaryFor(event)}
    </Link>
  );
}

function TaskChip({ event }: { event: CalendarEvent }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [completed, setCompleted] = useState(event.task?.completed ?? false);
  const color = CATEGORY_COLOR.task;

  function toggle() {
    const next = !completed;
    setCompleted(next);
    startTransition(async () => {
      await setTaskCompleted(event.id, next);
      router.refresh();
    });
  }

  return (
    <div
      className={`flex items-center gap-1 rounded px-1 py-0.5 text-[9px] font-semibold ${
        completed ? "bg-neutral-100 text-neutral-400" : `${color.solid} ${color.solidText}`
      }`}
    >
      <button
        type="button"
        onClick={toggle}
        aria-label={completed ? "Mark task incomplete" : "Mark task complete"}
        className={`flex h-3 w-3 shrink-0 items-center justify-center rounded-sm border ${
          completed ? "border-neutral-400 bg-white" : "border-white/70 bg-white/20"
        }`}
      >
        {completed && <span className="text-[7px] leading-none text-neutral-600">✓</span>}
      </button>
      <Link href={`/event/${event.id}`} className={`min-w-0 flex-1 truncate ${completed ? "line-through" : ""}`}>
        {event.task?.title}
      </Link>
    </div>
  );
}
