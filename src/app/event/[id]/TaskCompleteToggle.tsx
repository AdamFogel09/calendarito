"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { setTaskCompleted } from "@/app/actions/events";

export function TaskCompleteToggle({ eventId, initialCompleted }: { eventId: string; initialCompleted: boolean }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [completed, setCompleted] = useState(initialCompleted);

  function toggle() {
    const next = !completed;
    setCompleted(next);
    startTransition(async () => {
      await setTaskCompleted(eventId, next);
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition ${
        completed ? "bg-teal-600 text-white" : "border border-teal-300 bg-white text-teal-700"
      }`}
    >
      <span>{completed ? "✓" : "○"}</span>
      {completed ? "Marked as done" : "Mark as done"}
    </button>
  );
}
