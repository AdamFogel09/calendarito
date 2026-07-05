"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { getExerciseCalorieEstimate } from "@/app/actions/exercise";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import { Field, FormLayout, SubmitButton, TextArea, TextInput } from "../FormLayout";

export function OtherExerciseForm({ initialDate, origin }: { initialDate: string; origin: AddFlowOrigin }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [estimating, setEstimating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [description, setDescription] = useState("");
  const [caloriesBurned, setCaloriesBurned] = useState("");

  function handleEstimate() {
    setError(null);
    setEstimating(true);
    startTransition(async () => {
      try {
        const estimate = await getExerciseCalorieEstimate(description);
        setCaloriesBurned(String(estimate));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't estimate calories.");
      } finally {
        setEstimating(false);
      }
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "other_exercise",
          date,
          notes: description || null,
          calories_burned: caloriesBurned ? Number(caloriesBurned) : null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="other_exercise">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>

        <Field label="What did you do?">
          <TextArea
            placeholder="e.g. 10,000 steps, hiking, cycling..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            required
          />
        </Field>

        <Field label="Calories burned">
          <div className="flex gap-2">
            <TextInput
              type="number"
              inputMode="numeric"
              placeholder="e.g. 300"
              value={caloriesBurned}
              onChange={(e) => setCaloriesBurned(e.target.value)}
              className="flex-1"
            />
            <button
              type="button"
              onClick={handleEstimate}
              disabled={estimating || !description.trim()}
              className="shrink-0 rounded-xl border border-green-300 bg-green-50 px-3 text-xs font-semibold text-green-700 disabled:opacity-50"
            >
              {estimating ? "..." : "AI estimate"}
            </button>
          </div>
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save session</SubmitButton>
      </form>
    </FormLayout>
  );
}
