"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteEvent } from "@/app/actions/events";

export function DeleteEventButton({ eventId, redirectTo }: { eventId: string; redirectTo: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);

  function handleDelete() {
    startTransition(async () => {
      await deleteEvent(eventId);
      router.push(redirectTo);
    });
  }

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="mt-4 w-full rounded-xl border border-red-300 py-3 text-sm font-semibold text-red-600"
      >
        Delete event
      </button>
    );
  }

  return (
    <div className="mt-4 flex gap-3">
      <button
        onClick={() => setConfirming(false)}
        className="flex-1 rounded-xl border border-neutral-300 py-3 text-sm font-semibold text-neutral-600"
      >
        Cancel
      </button>
      <button
        onClick={handleDelete}
        disabled={pending}
        className="flex-1 rounded-xl bg-red-500 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Deleting..." : "Confirm delete"}
      </button>
    </div>
  );
}
