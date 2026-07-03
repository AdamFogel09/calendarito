import Link from "next/link";
import { formatMonthLabel } from "@/lib/dates";

export function WeekHeader({ weekStart }: { weekStart: Date }) {
  return (
    <div className="z-30 flex h-14 shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-3">
      <Link
        href="/"
        aria-label="Back to home"
        className="flex h-9 w-9 items-center justify-center rounded-full text-xl text-neutral-500 active:bg-neutral-100"
      >
        ‹
      </Link>
      <div className="flex flex-col items-center">
        <h1 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-neutral-900">
          {formatMonthLabel(weekStart)}
        </h1>
        <Link href="/calendar" className="text-[11px] font-semibold text-blue-600">
          Today
        </Link>
      </div>
      <Link
        href="/progress"
        aria-label="Progress"
        className="flex h-9 w-9 items-center justify-center rounded-full text-lg text-neutral-500 active:bg-neutral-100"
      >
        📈
      </Link>
    </div>
  );
}
