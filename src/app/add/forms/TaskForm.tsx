"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import { Field, FormLayout, SubmitButton, TextInput } from "../FormLayout";
import { NotesField } from "../CommonFields";

export function TaskForm({ initialDate, origin }: { initialDate: string; origin: AddFlowOrigin }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "task",
          date,
          title: title || "Untitled",
          notes: notes || null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="task">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Task">
          <TextInput placeholder="Pack gym bag" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
        </Field>

        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>

        <NotesField notes={notes} setNotes={setNotes} />

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save task</SubmitButton>
      </form>
    </FormLayout>
  );
}
