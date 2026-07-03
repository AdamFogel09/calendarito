"use client";

import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import { CATEGORY_COLOR } from "@/lib/constants";
import type { GymProgress } from "@/app/actions/progress";
import { axisTick, GRID_COLOR, tooltipStyle } from "../ChartTheme";

const color = CATEGORY_COLOR.gym.hex;

export function GymChart({ data }: { data: GymProgress }) {
  const [exercise, setExercise] = useState(data.exerciseNames[0] ?? "");

  if (data.exerciseNames.length === 0) {
    return <p className="text-sm text-neutral-500">Log a gym session with exercises to see progress here.</p>;
  }

  const points = (data.pointsByExercise[exercise] ?? []).map((p) => ({
    ...p,
    label: format(new Date(p.date), "MMM d"),
  }));

  return (
    <div>
      <select
        value={exercise}
        onChange={(e) => setExercise(e.target.value)}
        className="mb-4 w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900"
      >
        {data.exerciseNames.map((name) => (
          <option key={name} value={name}>
            {name}
          </option>
        ))}
      </select>

      <p className="mb-2 text-xs text-neutral-500">Weight (kg) over time</p>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={points} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke={GRID_COLOR} vertical={false} />
            <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
            <YAxis tick={axisTick} axisLine={false} tickLine={false} width={36} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
            <Line
              type="monotone"
              dataKey="weight"
              stroke={color}
              strokeWidth={2}
              dot={{ r: 4, fill: color, stroke: "#ffffff", strokeWidth: 2 }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
