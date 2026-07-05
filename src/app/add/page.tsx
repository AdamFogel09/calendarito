import { redirect } from "next/navigation";
import { getExerciseTypes } from "@/app/actions/exerciseTypes";
import { CATEGORIES } from "@/lib/constants";
import { todayISODate } from "@/lib/dates";
import { parseOrigin } from "@/lib/navigation";
import type { Category } from "@/lib/types";
import { CategoryPicker } from "./CategoryPicker";
import { BasketballForm } from "./forms/BasketballForm";
import { GymForm } from "./forms/GymForm";
import { OtherExerciseForm } from "./forms/OtherExerciseForm";
import { StudyForm } from "./forms/StudyForm";
import { WorkForm } from "./forms/WorkForm";
import { PersonalForm } from "./forms/PersonalForm";
import { MealForm } from "./forms/MealForm";
import { TaskForm } from "./forms/TaskForm";

export default async function AddEventPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; date?: string; from?: string; scope?: string }>;
}) {
  const { category, date, from, scope } = await searchParams;
  const initialDate = date || todayISODate();
  const origin = parseOrigin(from);

  if (!category) {
    return <CategoryPicker date={initialDate} origin={origin} scope={scope === "exercise" ? "exercise" : undefined} />;
  }

  if (!CATEGORIES.includes(category as Category)) {
    redirect("/add");
  }

  switch (category as Category) {
    case "basketball": {
      const exerciseTypes = await getExerciseTypes();
      return <BasketballForm initialDate={initialDate} exerciseTypes={exerciseTypes} origin={origin} />;
    }
    case "gym": {
      const exerciseTypes = await getExerciseTypes();
      return <GymForm initialDate={initialDate} exerciseTypes={exerciseTypes} origin={origin} />;
    }
    case "other_exercise":
      return <OtherExerciseForm initialDate={initialDate} origin={origin} />;
    case "study":
      return <StudyForm initialDate={initialDate} origin={origin} />;
    case "work":
      return <WorkForm initialDate={initialDate} origin={origin} />;
    case "personal":
      return <PersonalForm initialDate={initialDate} origin={origin} />;
    case "meal":
      return <MealForm initialDate={initialDate} origin={origin} />;
    case "task":
      return <TaskForm initialDate={initialDate} origin={origin} />;
  }
}
