"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { ensurePushSubscription } from "@/lib/push-client";
import { REMINDER_OPTIONS } from "@/lib/constants";
import { Field, FormLayout, SubmitButton, TextInput } from "../FormLayout";
import { NotesField, TimeRangeFields } from "../CommonFields";
import { minutesBetween } from "@/lib/dates";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";

export function PersonalForm({ initialDate, origin }: { initialDate: string; origin: AddFlowOrigin }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [reminder, setReminder] = useState<string>("");
  const [reminderNotice, setReminderNotice] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        if (reminder !== "") {
          const granted = await ensurePushSubscription();
          if (!granted) {
            setReminderNotice(
              "Reminder saved, but notifications aren't enabled on this device/browser — you won't get a push alert."
            );
          }
        }
        await createEvent({
          category: "personal",
          date,
          time: startTime || null,
          duration_minutes: minutesBetween(startTime, endTime),
          title: title || "Untitled",
          notes: notes || null,
          reminder_minutes_before: reminder === "" ? null : Number(reminder),
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="personal">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Title">
          <TextInput placeholder="Doctor's appointment" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </Field>

        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>
        <TimeRangeFields
          startTime={startTime}
          setStartTime={setStartTime}
          endTime={endTime}
          setEndTime={setEndTime}
          startRequired
        />

        <Field label="Reminder">
          <select
            value={reminder}
            onChange={(e) => setReminder(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
          >
            <option value="">No reminder</option>
            {REMINDER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </Field>
        {reminderNotice && <p className="text-xs text-amber-600">{reminderNotice}</p>}

        <NotesField notes={notes} setNotes={setNotes} />

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save event</SubmitButton>
      </form>
    </FormLayout>
  );
}
