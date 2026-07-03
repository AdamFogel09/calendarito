"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { DEFAULT_FOCUS_AREAS } from "@/lib/constants";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import type { ExerciseType } from "@/lib/types";
import { Field, FormLayout, SelectInput, SubmitButton, TextInput } from "../FormLayout";
import { CaloriesBurnedField, NotesField, TimeRangeFields } from "../CommonFields";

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
  const [focusArea, setFocusArea] = useState(DEFAULT_FOCUS_AREAS[0]);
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
          <SelectInput value={focusArea} onChange={(e) => setFocusArea(e.target.value)}>
            {DEFAULT_FOCUS_AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </SelectInput>
        </Field>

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
