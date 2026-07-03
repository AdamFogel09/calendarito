import Link from "next/link";
import { getBasketballProgress, getGymProgress, getMealProgress, getStudyWorkProgress } from "@/app/actions/progress";
import { ProgressTabs } from "./ProgressTabs";

export const dynamic = "force-dynamic";

export default async function ProgressPage() {
  const [gym, basketball, meals, studyWork] = await Promise.all([
    getGymProgress(),
    getBasketballProgress(),
    getMealProgress(),
    getStudyWorkProgress(),
  ]);

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/" className="text-2xl text-neutral-500">
          ‹
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">Progress</h1>
      </div>
      <ProgressTabs gym={gym} basketball={basketball} meals={meals} studyWork={studyWork} />
    </main>
  );
}
