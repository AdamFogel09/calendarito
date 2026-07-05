"use client";

import Link from "next/link";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import type { DayNutrition, NutritionSummary } from "@/app/actions/nutrition";
import { axisTick, GRID_COLOR, tooltipStyle } from "@/app/progress/ChartTheme";
import { CATEGORY_COLOR } from "@/lib/constants";
import { formatTimeRange, todayISODate } from "@/lib/dates";
import { summaryFor } from "@/lib/eventSummary";
import type { CalendarEvent } from "@/lib/types";

function GoalBar({ label, actual, goal, unit }: { label: string; actual: number; goal: number; unit: string }) {
  const pct = goal > 0 ? Math.min(100, Math.round((actual / goal) * 100)) : 0;
  const over = actual > goal;
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-xs">
        <span className="font-medium text-neutral-600">{label}</span>
        <span className="text-neutral-500">
          {Math.round(actual)} / {Math.round(goal)} {unit}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100">
        <div className={`h-full rounded-full ${over ? "bg-amber-500" : "bg-green-600"}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Standard rule of thumb: ~7700 kcal of net deficit/surplus corresponds to
// roughly 1 kg of body weight (matches the deficit presets in lib/nutrition.ts,
// e.g. 550 kcal/day * 7 days / 7700 ≈ 0.5 kg/week).
const KCAL_PER_KG = 7700;

function DeficitRow({ day }: { day: DayNutrition }) {
  const deficit = Math.round(day.tdee - day.actualCalories);
  return (
    <div className="flex items-center justify-between border-b border-neutral-100 py-2 text-sm last:border-0">
      <span className="text-neutral-600">{format(new Date(day.date), "MMM d")}</span>
      <span className={`font-semibold ${deficit >= 0 ? "text-green-700" : "text-amber-700"}`}>
        {deficit >= 0 ? "-" : "+"}
        {Math.abs(deficit)} kcal
      </span>
    </div>
  );
}

function LoggedRow({ event, rightLabel }: { event: CalendarEvent; rightLabel: string }) {
  const color = CATEGORY_COLOR[event.category];
  return (
    <Link
      href={`/event/${event.id}`}
      className={`flex items-center justify-between gap-3 rounded-lg border-l-4 ${color.softBorder} bg-white px-3 py-2 active:opacity-80`}
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-neutral-900">{summaryFor(event)}</p>
        {event.time && <p className="text-xs text-neutral-500">{formatTimeRange(event.time, event.duration_minutes)}</p>}
      </div>
      <span className={`shrink-0 text-sm font-semibold ${color.softText}`}>{rightLabel}</span>
    </Link>
  );
}

export function NutritionChart({ data }: { data: NutritionSummary }) {
  const { today, todayMeals, todayWorkouts, history, weightSeries, hasProfile } = data;
  const todayISO = todayISODate();

  const weightPoints = weightSeries.map((w) => ({ ...w, label: format(new Date(w.date), "MMM d") }));

  const allDays = [...history, today];
  const totalDeficit = Math.round(allDays.reduce((sum, d) => sum + (d.tdee - d.actualCalories), 0));
  const weightChangeKg = Math.abs(totalDeficit / KCAL_PER_KG);
  const recentDaysFirst = [...allDays].reverse();

  return (
    <div className="flex flex-col gap-6">
      {!hasProfile && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">
          Using default stats (86 kg, 187 cm, age 17).{" "}
          <Link href="/settings" className="font-semibold underline">
            Set your real numbers
          </Link>
          .
        </div>
      )}

      <div className="flex gap-3">
        <Link
          href={`/add?category=meal&date=${todayISO}&from=nutrition`}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-green-600 py-3 text-sm font-semibold text-white active:scale-[0.98]"
        >
          + Add meal
        </Link>
        <Link
          href={`/add?date=${todayISO}&from=nutrition&scope=exercise`}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-600 py-3 text-sm font-semibold text-white active:scale-[0.98]"
        >
          + Add exercise
        </Link>
      </div>

      <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-medium uppercase tracking-wide text-green-700">Today&apos;s goal</p>
          <Link href="/settings" className="text-xs font-semibold text-green-700 underline">
            Edit goals
          </Link>
        </div>
        <div className="flex flex-col gap-3">
          <GoalBar label="Calories" actual={today.actualCalories} goal={today.calorieGoal} unit="kcal" />
          <GoalBar label="Protein" actual={today.actualProtein} goal={today.proteinGoal} unit="g" />
          <GoalBar label="Carbs" actual={today.actualCarbs} goal={today.carbsGoal} unit="g" />
          <GoalBar label="Fat" actual={today.actualFat} goal={today.fatGoal} unit="g" />
        </div>
      </div>

      {(todayWorkouts.length > 0 || todayMeals.length > 0) && (
        <div>
          <p className="mb-2 text-xs text-neutral-500">Logged today</p>
          <div className="flex flex-col gap-2">
            {todayWorkouts.map((event) => (
              <LoggedRow
                key={event.id}
                event={event}
                rightLabel={event.calories_burned ? `-${Math.round(event.calories_burned)} kcal` : "no calories set"}
              />
            ))}
            {todayMeals.map((event) => (
              <LoggedRow key={event.id} event={event} rightLabel={event.meal?.calories ? `${event.meal.calories} kcal` : "—"} />
            ))}
          </div>
        </div>
      )}

      {weightPoints.length > 1 && (
        <div>
          <p className="mb-2 text-xs text-neutral-500">Weight over time (kg)</p>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weightPoints} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} />
                <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={36} domain={["dataMin - 1", "dataMax + 1"]} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
                <Line
                  type="monotone"
                  dataKey="weight_kg"
                  stroke="#0d9488"
                  strokeWidth={2}
                  dot={{ r: 4, fill: "#0d9488", stroke: "#ffffff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-2xl border border-neutral-200 bg-white p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-neutral-500">Total so far ({allDays.length} days)</p>
        <p className="mt-1 text-lg font-semibold text-neutral-900">
          {totalDeficit >= 0 ? "Deficit" : "Surplus"}: {Math.abs(totalDeficit).toLocaleString()} kcal
        </p>
        <p className="text-sm text-neutral-500">
          ≈ {weightChangeKg.toFixed(2)} kg {totalDeficit >= 0 ? "lost" : "gained"} at {KCAL_PER_KG} kcal/kg
        </p>
      </div>

      <div>
        <p className="mb-2 text-xs text-neutral-500">Deficit by day (calories eaten below your target)</p>
        <div className="rounded-2xl border border-neutral-200 bg-white px-3">
          {recentDaysFirst.map((day) => (
            <DeficitRow key={day.date} day={day} />
          ))}
        </div>
      </div>
    </div>
  );
}
