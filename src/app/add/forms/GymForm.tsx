"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { DEFAULT_GYM_SPLITS, OTHER_OPTION } from "@/lib/constants";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import type { ExerciseType } from "@/lib/types";
import { Field, FormLayout, SelectInput, SubmitButton, TextInput } from "../FormLayout";
import { CaloriesBurnedField, NotesField, TimeRangeFields } from "../CommonFields";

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
  const [split, setSplit] = useState(DEFAULT_GYM_SPLITS[0]);
  const [customSplit, setCustomSplit] = useState("");
  const [notes, setNotes] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");

  const isOther = split === OTHER_OPTION;
  const effectiveSplit = isOther ? customSplit : split;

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
          split: effectiveSplit || null,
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
    <FormLayout category="gym">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <TimeRangeFields startTime={startTime} setStartTime={setStartTime} endTime={endTime} setEndTime={setEndTime} />

        <Field label="Split">
          <SelectInput value={split} onChange={(e) => setSplit(e.target.value)}>
            {DEFAULT_GYM_SPLITS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
            <option value={OTHER_OPTION}>{OTHER_OPTION}</option>
          </SelectInput>
        </Field>

        {isOther && (
          <Field label="What are you doing?">
            <TextInput
              type="text"
              placeholder="e.g. Arms and shoulders"
              value={customSplit}
              onChange={(e) => setCustomSplit(e.target.value)}
              required
            />
          </Field>
        )}

        <CaloriesBurnedField
          category="gym"
          label={effectiveSplit}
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
