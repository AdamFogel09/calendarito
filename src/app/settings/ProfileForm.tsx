"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { logWeight, saveProfile } from "@/app/actions/profile";
import { calculateDailyGoal, DEFICIT_PRESETS } from "@/lib/nutrition";
import { todayISODate } from "@/lib/dates";
import type { UserProfile } from "@/lib/types";

export function ProfileForm({
  initialProfile,
  initialWeightKg,
}: {
  initialProfile: UserProfile;
  initialWeightKg: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sex, setSex] = useState(initialProfile.sex);
  const [age, setAge] = useState(String(initialProfile.age));
  const [heightCm, setHeightCm] = useState(String(initialProfile.height_cm));
  const [weightKg, setWeightKg] = useState(String(initialWeightKg));
  const [deficit, setDeficit] = useState(String(initialProfile.deficit_kcal_per_day));
  const [proteinPerKg, setProteinPerKg] = useState(String(initialProfile.protein_g_per_kg));
  const [fatPct, setFatPct] = useState(String(Math.round(initialProfile.fat_pct * 100)));

  const preview = useMemo(() => {
    const profile: UserProfile = {
      sex,
      age: Number(age) || 0,
      height_cm: Number(heightCm) || 0,
      deficit_kcal_per_day: Number(deficit) || 0,
      protein_g_per_kg: Number(proteinPerKg) || 0,
      fat_pct: (Number(fatPct) || 0) / 100,
      baseline_activity_multiplier: initialProfile.baseline_activity_multiplier,
    };
    return calculateDailyGoal(profile, Number(weightKg) || 0, []);
  }, [sex, age, heightCm, weightKg, deficit, proteinPerKg, fatPct, initialProfile.baseline_activity_multiplier]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    startTransition(async () => {
      try {
        await saveProfile({
          sex,
          age: Number(age),
          height_cm: Number(heightCm),
          deficit_kcal_per_day: Number(deficit),
          protein_g_per_kg: Number(proteinPerKg),
          fat_pct: Number(fatPct) / 100,
          baseline_activity_multiplier: initialProfile.baseline_activity_multiplier,
        });
        await logWeight(todayISODate(), Number(weightKg));
        setSaved(true);
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-2xl border border-teal-200 bg-teal-50 p-4">
        <p className="mb-3 text-xs font-medium uppercase tracking-wide text-teal-700">Rest-day preview</p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <Stat label="BMR" value={`${preview.bmr} kcal`} />
          <Stat label="Baseline TDEE" value={`${preview.tdee} kcal`} />
          <Stat label="Calorie goal" value={`${preview.calorieGoal} kcal`} big />
          <Stat label="Protein" value={`${preview.proteinG} g`} />
          <Stat label="Fat" value={`${preview.fatG} g`} />
          <Stat label="Carbs" value={`${preview.carbsG} g`} />
        </div>
        <p className="mt-3 text-xs text-teal-700">
          Training days add workout calories on top automatically — see the Progress tab for today&apos;s actual goal.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">Sex</span>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as UserProfile["sex"])}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
            >
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">Age</span>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">Height (cm)</span>
            <input
              type="number"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">
              Current weight (kg)
            </span>
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
            />
          </label>
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">
            Daily deficit (kcal)
          </span>
          <div className="mb-2 flex flex-wrap gap-2">
            {DEFICIT_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setDeficit(String(preset.value))}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                  Number(deficit) === preset.value ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-600"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <input
            type="number"
            value={deficit}
            onChange={(e) => setDeficit(e.target.value)}
            className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">
              Protein (g/kg)
            </span>
            <input
              type="number"
              step="0.1"
              value={proteinPerKg}
              onChange={(e) => setProteinPerKg(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">Fat (% of goal)</span>
            <input
              type="number"
              value={fatPct}
              onChange={(e) => setFatPct(e.target.value)}
              className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 outline-none focus:border-neutral-500"
            />
          </label>
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {saved && <p className="text-sm text-teal-700">Saved.</p>}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 w-full rounded-xl bg-neutral-900 py-3 text-base font-semibold text-white active:scale-[0.98] transition disabled:opacity-50"
        >
          {pending ? "Saving..." : "Save"}
        </button>
      </form>
    </div>
  );
}

function Stat({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-teal-600">{label}</p>
      <p className={`font-[family-name:var(--font-display)] font-bold text-teal-900 ${big ? "text-xl" : "text-base"}`}>
        {value}
      </p>
    </div>
  );
}
