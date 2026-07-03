"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import { Field, FormLayout, SubmitButton, TextInput } from "../FormLayout";
import { NotesField, TimeRangeFields } from "../CommonFields";

export function WorkForm({ initialDate, origin }: { initialDate: string; origin: AddFlowOrigin }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [clientName, setClientName] = useState("");
  const [task, setTask] = useState("");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "work",
          date,
          time: startTime || null,
          duration_minutes: minutesBetween(startTime, endTime),
          client_name: clientName || null,
          task: task || null,
          notes: notes || null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="work">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <TimeRangeFields startTime={startTime} setStartTime={setStartTime} endTime={endTime} setEndTime={setEndTime} />

        <Field label="Client">
          <TextInput placeholder="Client name" value={clientName} onChange={(e) => setClientName(e.target.value)} />
        </Field>

        <Field label="Task / project">
          <TextInput placeholder="What are you working on?" value={task} onChange={(e) => setTask(e.target.value)} />
        </Field>

        <NotesField notes={notes} setNotes={setNotes} />

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save session</SubmitButton>
      </form>
    </FormLayout>
  );
}
