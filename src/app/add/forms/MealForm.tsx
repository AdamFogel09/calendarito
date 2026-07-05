"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createEvent } from "@/app/actions/events";
import { getMealNutritionEstimate } from "@/app/actions/meals";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import { Field, FormLayout, SubmitButton, TextArea, TextInput } from "../FormLayout";

export function MealForm({ initialDate, origin }: { initialDate: string; origin: AddFlowOrigin }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [estimating, setEstimating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [date, setDate] = useState(initialDate);
  const [description, setDescription] = useState("");
  const [nutritionSource, setNutritionSource] = useState<"ai" | "manual" | null>(null);
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [carbs, setCarbs] = useState("");
  const [fat, setFat] = useState("");

  function handleEstimate() {
    setError(null);
    setEstimating(true);
    startTransition(async () => {
      try {
        const estimate = await getMealNutritionEstimate(description);
        setCalories(String(estimate.calories));
        setProtein(String(estimate.protein));
        setCarbs(String(estimate.carbs));
        setFat(String(estimate.fat));
        setNutritionSource("ai");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Couldn't estimate nutrition.");
      } finally {
        setEstimating(false);
      }
    });
  }

  function handleAddManually() {
    setError(null);
    setNutritionSource("manual");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        await createEvent({
          category: "meal",
          date,
          description,
          calories: calories ? Math.round(Number(calories)) : null,
          protein: protein ? Number(protein) : null,
          carbs: carbs ? Number(carbs) : null,
          fat: fat ? Number(fat) : null,
        });
        router.push(originHomePath(origin));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <FormLayout category="meal">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field label="Date">
          <TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </Field>

        <Field label="What did you eat?">
          <TextArea
            placeholder="chicken breast with rice and a banana"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (nutritionSource === "ai") setNutritionSource(null);
            }}
            rows={3}
          />
        </Field>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleEstimate}
            disabled={estimating || !description.trim()}
            className="flex-1 rounded-xl border border-green-300 bg-green-50 py-2.5 text-sm font-semibold text-green-700 disabled:opacity-50"
          >
            {estimating ? "Estimating..." : "Estimate with AI"}
          </button>
          <button
            type="button"
            onClick={handleAddManually}
            className="flex-1 rounded-xl border border-neutral-300 bg-white py-2.5 text-sm font-semibold text-neutral-700"
          >
            Add manually
          </button>
        </div>

        {nutritionSource && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Calories (kcal)">
              <TextInput type="number" inputMode="numeric" value={calories} onChange={(e) => setCalories(e.target.value)} />
            </Field>
            <Field label="Protein (g)">
              <TextInput type="number" inputMode="decimal" value={protein} onChange={(e) => setProtein(e.target.value)} />
            </Field>
            <Field label="Carbs (g)">
              <TextInput type="number" inputMode="decimal" value={carbs} onChange={(e) => setCarbs(e.target.value)} />
            </Field>
            <Field label="Fat (g)">
              <TextInput type="number" inputMode="decimal" value={fat} onChange={(e) => setFat(e.target.value)} />
            </Field>
          </div>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}
        <SubmitButton pending={pending}>Save meal</SubmitButton>
      </form>
    </FormLayout>
  );
}
