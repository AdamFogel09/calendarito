"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { DEFAULT_STUDY_SUBJECTS } from "@/lib/constants";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import { Field, FormLayout, SubmitButton, TextInput } from "../FormLayout";
import { NotesField, TimeRangeFields } from "../CommonFields";

export function StudyForm({ initialDate, origin }: { initialDate: string; origin: AddFlowOrigin }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [subject, setSubject] = useState("");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "study",
          date,
          time: startTime || null,
          duration_minutes: minutesBetween(startTime, endTime),
          subject: subject || null,
          notes: notes || null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="study">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <TimeRangeFields startTime={startTime} setStartTime={setStartTime} endTime={endTime} setEndTime={setEndTime} />

        <Field label="Subject">
          <TextInput
            list="study-subjects"
            placeholder="Math"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <datalist id="study-subjects">
            {DEFAULT_STUDY_SUBJECTS.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        </Field>

        <NotesField notes={notes} setNotes={setNotes} />

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save session</SubmitButton>
      </form>
    </FormLayout>
  );
}
