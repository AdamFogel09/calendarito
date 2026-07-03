"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent, type GymExerciseInput } from "@/app/actions/events";
import { DEFAULT_GYM_SPLITS } from "@/lib/constants";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import type { ExerciseType } from "@/lib/types";
import { Field, FormLayout, SubmitButton, TextInput } from "../FormLayout";
import { CaloriesBurnedField, NotesField, TimeRangeFields } from "../CommonFields";

type ExerciseRow = GymExerciseInput & { key: string };

function emptyRow(): ExerciseRow {
  return { key: crypto.randomUUID(), exercise_name: "", sets: null, reps: null, weight: null };
}

export function GymForm({
  initialDate,
  exerciseTypes,
  origin,
}: {
  initialDate: string;
  exerciseTypes: ExerciseType[];
  origin: AddFlowOrigin;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [split, setSplit] = useState("");
  const [notes, setNotes] = useState("");
  const [exercises, setExercises] = useState<ExerciseRow[]>([emptyRow()]);
  const [caloriesBurned, setCaloriesBurned] = useState("");

  function updateExercise(key: string, patch: Partial<ExerciseRow>) {
    setExercises((rows) => rows.map((row) => (row.key === key ? { ...row, ...patch } : row)));
  }

  function removeExercise(key: string) {
    setExercises((rows) => (rows.length > 1 ? rows.filter((row) => row.key !== key) : rows));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "gym",
          date,
          time: startTime || null,
          duration_minutes: minutesBetween(startTime, endTime),
          split: split || null,
          notes: notes || null,
          exercises: exercises
            .filter((row) => row.exercise_name.trim())
            .map(({ exercise_name, sets, reps, weight }) => ({ exercise_name, sets, reps, weight })),
          calories_burned: caloriesBurned ? Number(caloriesBurned) : null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="gym">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <TimeRangeFields startTime={startTime} setStartTime={setStartTime} endTime={endTime} setEndTime={setEndTime} />

        <Field label="Split">
          <TextInput list="gym-splits" placeholder="Upper Body" value={split} onChange={(e) => setSplit(e.target.value)} />
          <datalist id="gym-splits">
            {DEFAULT_GYM_SPLITS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>

        <div>
          <span className="mb-2 block text-xs font-medium uppercase tracking-wide text-neutral-500">Exercises</span>
          <div className="flex flex-col gap-3">
            {exercises.map((row) => (
              <div key={row.key} className="rounded-xl bg-white p-3">
                <div className="mb-2 flex items-center gap-2">
                  <TextInput
                    list="exercise-names"
                    placeholder="Exercise name"
                    value={row.exercise_name}
                    onChange={(e) => updateExercise(row.key, { exercise_name: e.target.value })}
                    className="flex-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeExercise(row.key)}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-200 text-neutral-600"
                    aria-label="Remove exercise"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <TextInput
                    type="number"
                    inputMode="numeric"
                    placeholder="Sets"
                    value={row.sets ?? ""}
                    onChange={(e) => updateExercise(row.key, { sets: e.target.value ? Number(e.target.value) : null })}
                  />
                  <TextInput
                    type="number"
                    inputMode="numeric"
                    placeholder="Reps"
                    value={row.reps ?? ""}
                    onChange={(e) => updateExercise(row.key, { reps: e.target.value ? Number(e.target.value) : null })}
                  />
                  <TextInput
                    type="number"
                    inputMode="decimal"
                    placeholder="Weight (kg)"
                    value={row.weight ?? ""}
                    onChange={(e) => updateExercise(row.key, { weight: e.target.value ? Number(e.target.value) : null })}
                  />
                </div>
              </div>
            ))}
          </div>
          <datalist id="exercise-names">
            <option value="Bench Press" />
            <option value="Squat" />
            <option value="Deadlift" />
            <option value="Overhead Press" />
            <option value="Pull-up" />
            <option value="Barbell Row" />
          </datalist>
          <button
            type="button"
            onClick={() => setExercises((rows) => [...rows, emptyRow()])}
            className="mt-3 w-full rounded-xl border border-dashed border-neutral-400 py-2.5 text-sm font-medium text-neutral-500"
          >
            + Add exercise
          </button>
        </div>

        <CaloriesBurnedField
          category="gym"
          label={split}
          durationMinutes={minutesBetween(startTime, endTime)}
          notes={notes}
          calories={caloriesBurned}
          setCalories={setCaloriesBurned}
          exerciseTypes={exerciseTypes}
        />

        <NotesField notes={notes} setNotes={setNotes} />

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save session</SubmitButton>
      </form>
    </FormLayout>
  );
}
