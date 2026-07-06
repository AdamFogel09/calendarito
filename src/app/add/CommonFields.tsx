"use client";

import { useEffect, useState, useTransition } from "react";
import { getExerciseCalorieEstimate } from "@/app/actions/exercise";
import type { ExerciseCategory } from "@/lib/types";
import { Field, TextArea, TextInput } from "./FormLayout";

// A start/end time range (e.g. 12:00-14:00) instead of a start time + a
// duration-in-minutes field — closer to how people actually think about
// scheduling a block of time. Every category with a time uses this same
// shape, so the whole app is consistent.
export function TimeRangeFields({
  startTime,
  setStartTime,
  endTime,
  setEndTime,
}: {
  startTime: string;
  setStartTime: (v: string) => void;
  endTime: string;
  setEndTime: (v: string) => void;
}) {
  return (
    <div className="grid min-w-0 grid-cols-2 gap-3">
      <Field label="Start">
        <TextInput type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
      </Field>
      <Field label="End">
        <TextInput type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
      </Field>
    </div>
  );
}

export function NotesField({ notes, setNotes }: { notes: string; setNotes: (v: string) => void }) {
  return (
    <Field label="Notes">
      <TextArea placeholder="Optional notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
    </Field>
  );
}

// Calories burned for a basketball/gym session. Auto-fills from a caller-
// resolved value (e.g. a matching exercise type set up in Settings) when the
// focus area/split changes; a manual edit always wins, and "AI estimate" is
// there for anything without a saved flat value yet.
export function CaloriesBurnedField({
  category,
  label,
  autoFillCalories,
  durationMinutes,
  notes,
  calories,
  setCalories,
}: {
  category: ExerciseCategory;
  label: string;
  autoFillCalories: number | null;
  durationMinutes: number | null;
  notes: string;
  calories: string;
  setCalories: (v: string) => void;
}) {
  const [autoFilled, setAutoFilled] = useState(false);
  const [estimating, setEstimating] = useState(false);
  const [, startTransition] = useTransition();

  // Auto-fill from the resolved value when the label changes. This has to be
  // an effect (not computed during render) because it updates state owned by
  // the parent form — a component may only update its own state during
  // render, never another component's.
  useEffect(() => {
    // Intentional: syncing a suggested value into the parent form's field
    // (not deriving local state), so this must run as an effect.
    if (autoFillCalories != null && (calories === "" || autoFilled)) {
      setCalories(String(autoFillCalories));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAutoFilled(true);
    } else if (autoFillCalories == null && autoFilled) {
      // The new label has no resolvable value — clear the stale auto-fill
      // rather than leaving behind a number that no longer means anything.
      setCalories("");
      setAutoFilled(false);
    }
    // Only react to the label actually changing — not to every calories/
    // autoFilled change, or a manual edit would get immediately overwritten.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [label, autoFillCalories]);

  function handleEstimate() {
    setEstimating(true);
    startTransition(async () => {
      try {
        const description = [label, durationMinutes ? `${durationMinutes} minutes` : null, notes]
          .filter(Boolean)
          .join(", ");
        const estimate = await getExerciseCalorieEstimate(description || category);
        setCalories(String(estimate));
        setAutoFilled(false);
      } finally {
        setEstimating(false);
      }
    });
  }

  return (
    <Field label="Calories burned">
      <div className="flex gap-2">
        <TextInput
          type="number"
          inputMode="numeric"
          placeholder="e.g. 400"
          value={calories}
          onChange={(e) => {
            setCalories(e.target.value);
            setAutoFilled(false);
          }}
          className="flex-1"
        />
        <button
          type="button"
          onClick={handleEstimate}
          disabled={estimating}
          className="shrink-0 rounded-xl border border-green-300 bg-green-50 px-3 text-xs font-semibold text-green-700 disabled:opacity-50"
        >
          {estimating ? "..." : "AI estimate"}
        </button>
      </div>
    </Field>
  );
}
