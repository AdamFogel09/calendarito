import Link from "next/link";
import { getLatestWeight, getProfile } from "@/app/actions/profile";
import { getExerciseTypes } from "@/app/actions/exerciseTypes";
import { DEFAULT_PROFILE, DEFAULT_WEIGHT_KG } from "@/lib/nutrition";
import { ExerciseTypesEditor } from "./ExerciseTypesEditor";
import { ProfileForm } from "./ProfileForm";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [profile, latestWeight, exerciseTypes] = await Promise.all([
    getProfile(),
    getLatestWeight(),
    getExerciseTypes(),
  ]);

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/nutrition" className="text-2xl text-neutral-500">
          ‹
        </Link>
        <h1 className="font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
          Nutrition goals
        </h1>
      </div>

      <div className="flex flex-col gap-6">
        <ProfileForm
          initialProfile={profile ?? DEFAULT_PROFILE}
          initialWeightKg={latestWeight?.weight_kg ?? DEFAULT_WEIGHT_KG}
        />
        <ExerciseTypesEditor exerciseTypes={exerciseTypes} />
      </div>
    </main>
  );
}
