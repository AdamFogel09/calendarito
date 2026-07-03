"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { DEFAULT_FOCUS_AREAS } from "@/lib/constants";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import type { ExerciseType } from "@/lib/types";
import { Field, FormLayout, SubmitButton, TextInput } from "../FormLayout";
import { CaloriesBurnedField, NotesField, TimeRangeFields } from "../CommonFields";

function Counter({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <span className="text-xs font-medium uppercase tracking-wide text-neutral-500">{label}</span>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-200 text-lg text-neutral-700 active:scale-95"
        >
          −
        </button>
        <span className="w-8 text-center font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
          {value}
        </span>
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-200 text-lg text-neutral-700 active:scale-95"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function BasketballForm({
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
  const [focusArea, setFocusArea] = useState("");
  const [intensity, setIntensity] = useState(3);
  const [attempts, setAttempts] = useState(0);
  const [makes, setMakes] = useState(0);
  const [notes, setNotes] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "basketball",
          date,
          time: startTime || null,
          duration_minutes: minutesBetween(startTime, endTime),
          focus_area: focusArea || null,
          intensity,
          shot_attempts: attempts,
          shot_makes: makes,
          notes: notes || null,
          calories_burned: caloriesBurned ? Number(caloriesBurned) : null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="basketball">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <TimeRangeFields startTime={startTime} setStartTime={setStartTime} endTime={endTime} setEndTime={setEndTime} />

        <Field label="Focus area">
          <TextInput
            list="focus-areas"
            placeholder="Shooting"
            value={focusArea}
            onChange={(e) => setFocusArea(e.target.value)}
          />
          <datalist id="focus-areas">
            {DEFAULT_FOCUS_AREAS.map((area) => (
              <option key={area} value={area} />
            ))}
          </datalist>
        </Field>

        <Field label="Intensity">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setIntensity(level)}
                className={`flex h-10 flex-1 items-center justify-center rounded-lg font-semibold transition ${
                  intensity === level ? "bg-orange-500 text-white" : "bg-neutral-200 text-neutral-500"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex gap-4 rounded-xl bg-white/60 py-3">
          <Counter label="Attempts" value={attempts} onChange={setAttempts} />
          <Counter label="Makes" value={makes} onChange={(v) => setMakes(Math.min(v, attempts))} />
        </div>

        <CaloriesBurnedField
          category="basketball"
          label={focusArea}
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
