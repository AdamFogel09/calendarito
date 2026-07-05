import Link from "next/link";
import { CATEGORIES, CATEGORY_COLOR, CATEGORY_EMOJI, CATEGORY_LABEL } from "@/lib/constants";
import { originHomePath, type AddFlowOrigin } from "@/lib/navigation";
import type { Category } from "@/lib/types";

const EXERCISE_CATEGORIES: Category[] = ["basketball", "gym", "other_exercise"];
// Meals are added from the Nutrition page's own "+ Add meal" button, so they're
// left out of the general calendar picker to avoid a redundant/confusing entry
// point — "meal" stays a valid Category everywhere else (that direct link still
// works), it's just not offered as a tile here.
const GENERAL_CATEGORIES: Category[] = CATEGORIES.filter((c) => c !== "meal");

export function CategoryPicker({
  date,
  origin,
  scope,
}: {
  date: string;
  origin: AddFlowOrigin;
  scope?: "exercise";
}) {
  const categories = scope === "exercise" ? EXERCISE_CATEGORIES : GENERAL_CATEGORIES;

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href={originHomePath(origin)} className="text-2xl text-neutral-500">
          ‹
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
          {scope === "exercise" ? "Add exercise" : "New event"}
        </h1>
      </div>
      <p className="mb-4 text-sm text-neutral-500">
        {scope === "exercise" ? "What kind of session was it?" : "What kind of event is this?"}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {categories.map((category) => {
          const color = CATEGORY_COLOR[category];
          return (
            <Link
              key={category}
              href={`/add?category=${category}&date=${date}&from=${origin}`}
              className={`flex flex-col items-center justify-center gap-2 rounded-2xl border ${color.softBorder} ${color.softBg} py-8 active:scale-[0.97] transition`}
            >
              <span className="text-3xl">{CATEGORY_EMOJI[category]}</span>
              <span className={`text-sm font-semibold ${color.softText}`}>{CATEGORY_LABEL[category]}</span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
