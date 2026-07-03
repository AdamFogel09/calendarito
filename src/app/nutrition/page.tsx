import Link from "next/link";
import { getNutritionSummary } from "@/app/actions/nutrition";
import { NutritionChart } from "./NutritionChart";

export const dynamic = "force-dynamic";

export default async function NutritionPage() {
  const nutrition = await getNutritionSummary();

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/" className="text-2xl text-neutral-500">
          ‹
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">Nutrition</h1>
      </div>
      <NutritionChart data={nutrition} />
    </main>
  );
}
