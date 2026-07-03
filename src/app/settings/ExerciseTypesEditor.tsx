"use client";

import { useState, useTransition } from "react";
import { saveExerciseTypeCalories } from "@/app/actions/exerciseTypes";
import { CATEGORY_LABEL } from "@/lib/constants";
import type { ExerciseType } from "@/lib/types";

export function ExerciseTypesEditor({ exerciseTypes }: { exerciseTypes: ExerciseType[] }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4">
      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-neutral-500">Exercise calorie values</p>
      <p className="mb-3 text-xs text-neutral-500">
        Set a flat calories-burned number for each session type. When you log a matching basketball/gym session,
        this fills in automatically (still editable per session).
      </p>
      <div className="flex flex-col gap-2">
        {exerciseTypes.map((type) => (
          <ExerciseTypeRow key={type.id} type={type} />
        ))}
      </div>
    </div>
  );
}

function ExerciseTypeRow({ type }: { type: ExerciseType }) {
  const [value, setValue] = useState(type.calories?.toString() ?? "");
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleBlur() {
    const calories = value.trim() === "" ? null : Number(value);
    if (calories === (type.calories ?? null)) return;
    startTransition(async () => {
      await saveExerciseTypeCalories(type.id, calories);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    });
  }

  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-neutral-900">{type.label}</p>
        <p className="text-[11px] text-neutral-400">{CATEGORY_LABEL[type.category]}</p>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="numeric"
          placeholder="kcal"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleBlur}
          className="w-24 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-right text-sm text-neutral-900 outline-none focus:border-neutral-500"
        />
        {pending && <span className="text-xs text-neutral-400">...</span>}
        {saved && !pending && <span className="text-xs text-teal-600">✓</span>}
      </div>
    </div>
  );
}
