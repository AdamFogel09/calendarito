import Link from "next/link";
import { CATEGORY_COLOR } from "@/lib/constants";
import { formatTimeRange } from "@/lib/dates";
import { summaryFor } from "@/lib/eventSummary";
import type { PositionedEvent } from "@/lib/eventLayout";

const COLUMN_GAP_PX = 2;

export function GridEventBlock({ positioned }: { positioned: PositionedEvent }) {
  const { event, top, height, col, numCols } = positioned;
  const color = CATEGORY_COLOR[event.category];
  const widthPct = 100 / numCols;
  const isCompact = height < 40;

  return (
    <Link
      href={`/event/${event.id}`}
      className={`absolute overflow-hidden rounded px-0.5 py-0.5 shadow-sm active:opacity-80 ${color.solid} ${color.solidText}`}
      style={{
        top,
        height,
        left: `calc(${col * widthPct}% + ${col > 0 ? COLUMN_GAP_PX / 2 : 0}px)`,
        width: `calc(${widthPct}% - ${COLUMN_GAP_PX}px)`,
      }}
    >
      <p className={`truncate font-semibold leading-tight ${isCompact ? "text-[8px]" : "text-[9px]"}`}>
        {summaryFor(event)}
      </p>
      {!isCompact && event.time && (
        <p className="truncate text-[8px] leading-tight opacity-90">
          {formatTimeRange(event.time, event.duration_minutes)}
        </p>
      )}
    </Link>
  );
}
