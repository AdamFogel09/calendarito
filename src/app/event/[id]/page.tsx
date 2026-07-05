import Link from "next/link";
import { notFound } from "next/navigation";
import { getEventById } from "@/app/actions/events";
import { CATEGORY_COLOR, CATEGORY_EMOJI, CATEGORY_LABEL } from "@/lib/constants";
import { formatTimeRange, fromISODate } from "@/lib/dates";
import { format } from "date-fns";
import { DeleteEventButton } from "./DeleteEventButton";
import { TaskCompleteToggle } from "./TaskCompleteToggle";

export const dynamic = "force-dynamic";

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  if (value === null || value === undefined || value === "") return null;
  return (
    <div className="flex justify-between gap-4 border-b border-neutral-200 py-2 text-sm last:border-0">
      <span className="text-neutral-500">{label}</span>
      <span className="text-right text-neutral-900">{value}</span>
    </div>
  );
}

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = await getEventById(id);
  if (!event) notFound();

  const color = CATEGORY_COLOR[event.category];
  const backHref = event.category === "meal" ? "/nutrition" : "/calendar";

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href={backHref} className="text-2xl text-neutral-500">
          ‹
        </Link>
        <h1 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
          <span>{CATEGORY_EMOJI[event.category]}</span>
          {CATEGORY_LABEL[event.category]}
        </h1>
      </div>

      <div className={`rounded-2xl border ${color.softBorder} ${color.softBg} p-4`}>
        <Row label="Date" value={format(fromISODate(event.date), "EEEE, MMM d yyyy")} />
        <Row label="Time" value={formatTimeRange(event.time, event.duration_minutes)} />

        {event.category === "basketball" && event.basketball && (
          <>
            <Row label="Focus area" value={event.basketball.focus_area} />
            <Row label="Intensity" value={event.basketball.intensity ? `${event.basketball.intensity} / 5` : null} />
            <Row
              label="Shooting"
              value={
                event.basketball.shot_attempts > 0
                  ? `${event.basketball.shot_makes} / ${event.basketball.shot_attempts} (${Math.round(
                      (event.basketball.shot_makes / event.basketball.shot_attempts) * 100
                    )}%)`
                  : null
              }
            />
          </>
        )}

        {event.category === "gym" && (
          <>
            <Row label="Split" value={event.gym?.split} />
            {event.gym_exercises && event.gym_exercises.length > 0 && (
              <div className="py-2">
                <span className="mb-2 block text-sm text-neutral-500">Exercises</span>
                <div className="flex flex-col gap-2">
                  {event.gym_exercises.map((ex) => (
                    <div key={ex.id} className="flex justify-between text-sm text-neutral-900">
                      <span>{ex.exercise_name}</span>
                      <span className="text-neutral-500">
                        {[ex.sets && `${ex.sets} sets`, ex.reps && `${ex.reps} reps`, ex.weight && `${ex.weight} kg`]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {event.category === "other_exercise" && <Row label="What you did" value={event.notes} />}

        {(event.category === "basketball" || event.category === "gym" || event.category === "other_exercise") && (
          <Row label="Calories burned" value={event.calories_burned ? `${event.calories_burned} kcal` : null} />
        )}

        {event.category === "study" && <Row label="Subject" value={event.study?.subject} />}

        {event.category === "work" && (
          <>
            <Row label="Client" value={event.work?.client_name} />
            <Row label="Task" value={event.work?.task} />
          </>
        )}

        {event.category === "personal" && (
          <>
            <Row label="Title" value={event.personal?.title} />
            <Row
              label="Reminder"
              value={
                event.personal?.reminder_minutes_before !== null && event.personal?.reminder_minutes_before !== undefined
                  ? event.personal.reminder_minutes_before === 0
                    ? "At time of event"
                    : `${event.personal.reminder_minutes_before} min before`
                  : null
              }
            />
          </>
        )}

        {event.category === "meal" && (
          <>
            <Row label="Meal" value={event.meal?.description} />
            <Row label="Calories" value={event.meal?.calories ? `${event.meal.calories} kcal` : null} />
            <Row label="Protein" value={event.meal?.protein ? `${event.meal.protein} g` : null} />
            <Row label="Carbs" value={event.meal?.carbs ? `${event.meal.carbs} g` : null} />
            <Row label="Fat" value={event.meal?.fat ? `${event.meal.fat} g` : null} />
          </>
        )}

        {event.category === "task" && <Row label="Task" value={event.task?.title} />}

        {event.category !== "other_exercise" && <Row label="Notes" value={event.notes} />}
      </div>

      {event.category === "task" && event.task && (
        <div className="mt-4">
          <TaskCompleteToggle eventId={event.id} initialCompleted={event.task.completed} />
        </div>
      )}

      <DeleteEventButton eventId={event.id} redirectTo={backHref} />
    </main>
  );
}
