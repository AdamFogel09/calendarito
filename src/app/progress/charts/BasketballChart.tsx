"use client";

import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import { CATEGORY_COLOR } from "@/lib/constants";
import type { BasketballProgress } from "@/app/actions/progress";
import { axisTick, GRID_COLOR, tooltipStyle } from "../ChartTheme";

const color = CATEGORY_COLOR.basketball.hex;

export function BasketballChart({ data }: { data: BasketballProgress }) {
  if (data.sessions.length === 0) {
    return <p className="text-sm text-neutral-500">Log a basketball session with shot tracking to see progress here.</p>;
  }

  const shootingPoints = data.sessions
    .filter((s) => s.percentage !== null)
    .map((s) => ({ ...s, label: format(new Date(s.date), "MMM d") }));

  const frequencyPoints = data.weeklyFrequency.map((w) => ({ ...w, label: format(new Date(w.week), "MMM d") }));

  return (
    <div className="flex flex-col gap-6">
      {shootingPoints.length > 0 && (
        <div>
          <p className="mb-2 text-xs text-neutral-500">Shooting % per session</p>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={shootingPoints} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} />
                <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
                <YAxis tick={axisTick} axisLine={false} tickLine={false} width={36} domain={[0, 100]} />
                <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
                <Line
                  type="monotone"
                  dataKey="percentage"
                  stroke={color}
                  strokeWidth={2}
                  dot={{ r: 4, fill: color, stroke: "#ffffff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div>
        <p className="mb-2 text-xs text-neutral-500">Sessions per week</p>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={frequencyPoints} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid stroke={GRID_COLOR} vertical={false} />
              <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
              <YAxis tick={axisTick} axisLine={false} tickLine={false} width={28} allowDecimals={false} />
              <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
              <Bar dataKey="count" fill={color} radius={[4, 4, 0, 0]} maxBarSize={24} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
