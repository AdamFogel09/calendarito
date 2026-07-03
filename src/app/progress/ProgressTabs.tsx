"use client";

import { useState } from "react";
import type { BasketballProgress, DailyMealTotals, GymProgress, WeeklyHours } from "@/app/actions/progress";
import { BasketballChart } from "./charts/BasketballChart";
import { GymChart } from "./charts/GymChart";
import { MealChart } from "./charts/MealChart";
import { StudyWorkChart } from "./charts/StudyWorkChart";

type Tab = "gym" | "basketball" | "meals" | "study";

const TABS: { id: Tab; label: string }[] = [
  { id: "gym", label: "Gym" },
  { id: "basketball", label: "Basketball" },
  { id: "meals", label: "Meals" },
  { id: "study", label: "Study/Work" },
];

export function ProgressTabs({
  gym,
  basketball,
  meals,
  studyWork,
}: {
  gym: GymProgress;
  basketball: BasketballProgress;
  meals: DailyMealTotals[];
  studyWork: WeeklyHours[];
}) {
  const [tab, setTab] = useState<Tab>("gym");

  return (
    <div>
      <div className="mb-6 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              tab === t.id ? "bg-neutral-900 text-white" : "bg-neutral-100 text-neutral-500"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "gym" && <GymChart data={gym} />}
      {tab === "basketball" && <BasketballChart data={basketball} />}
      {tab === "meals" && <MealChart data={meals} />}
      {tab === "study" && <StudyWorkChart data={studyWork} />}
    </div>
  );
}
