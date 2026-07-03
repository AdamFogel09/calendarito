"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import { CATEGORY_COLOR } from "@/lib/constants";
import type { DailyMealTotals } from "@/app/actions/progress";
import { axisTick, GRID_COLOR, tooltipStyle } from "../ChartTheme";

const calorieColor = CATEGORY_COLOR.meal.hex;
const proteinColor = "#22c55e"; // emerald
const carbsColor = "#f59e0b"; // amber
const fatColor = "#38bdf8"; // sky

export function MealChart({ data }: { data: DailyMealTotals[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-neutral-500">Log a meal to see calorie and macro trends here.</p>;
  }

  const points = data.map((d) => ({ ...d, label: format(new Date(d.date), "MMM d") }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 text-xs text-neutral-500">Calories per day</p>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} width={36} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
              <Bar dataKey="calories" fill={calorieColor} radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs text-neutral-500">Macros per day (g)</p>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={points} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} width={32} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
              <Legend wrapperStyle={{ fontSize: 12, color: "#525252" }} />
              <Bar dataKey="protein" name="Protein" fill={proteinColor} radius={[4, 4, 0, 0]} maxBarSize={16} />
              <Bar dataKey="carbs" name="Carbs" fill={carbsColor} radius={[4, 4, 0, 0]} maxBarSize={16} />
              <Bar dataKey="fat" name="Fat" fill={fatColor} radius={[4, 4, 0, 0]} maxBarSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
