"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { format } from "date-fns";
import { CATEGORY_COLOR } from "@/lib/constants";
import type { WeeklyHours } from "@/app/actions/progress";
import { axisTick, GRID_COLOR, tooltipStyle } from "../ChartTheme";

const studyColor = CATEGORY_COLOR.study.hex;
const workColor = CATEGORY_COLOR.work.hex;

export function StudyWorkChart({ data }: { data: WeeklyHours[] }) {
  if (data.length === 0) {
    return <p className="text-sm text-neutral-500">Log a study or work session to see hours per week here.</p>;
  }

  const points = data.map((d) => ({
    ...d,
    label: format(new Date(d.week), "MMM d"),
    studyHours: Math.round(d.studyHours * 10) / 10,
    workHours: Math.round(d.workHours * 10) / 10,
  }));

  return (
    <div>
      <p className="mb-2 text-xs text-neutral-500">Hours per week</p>
      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={points} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid stroke={GRID_COLOR} vertical={false} />
            <XAxis dataKey="label" tick={axisTick} axisLine={{ stroke: GRID_COLOR }} tickLine={false} />
            <YAxis tick={axisTick} axisLine={false} tickLine={false} width={28} />
            <Tooltip contentStyle={tooltipStyle} labelStyle={{ color: "#171717" }} />
            <Legend wrapperStyle={{ fontSize: 12, color: "#525252" }} />
            <Bar dataKey="studyHours" name="Study" fill={studyColor} radius={[4, 4, 0, 0]} maxBarSize={20} />
            <Bar dataKey="workHours" name="Work" fill={workColor} radius={[4, 4, 0, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
