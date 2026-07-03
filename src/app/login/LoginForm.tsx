"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const loginWithNext = login.bind(null, next);
  const [state, formAction, pending] = useActionState<LoginState, FormData>(loginWithNext, { error: null });

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input
        type="password"
        name="password"
        autoFocus
        required
        placeholder="Password"
        className="rounded-xl border border-neutral-300 bg-white px-4 py-3 text-base text-neutral-900 placeholder-neutral-400 outline-none focus:border-neutral-500"
      />
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-neutral-900 px-4 py-3 text-base font-semibold text-white transition active:scale-[0.98] disabled:opacity-50"
      >
        {pending ? "Checking..." : "Enter"}
      </button>
    </form>
  );
}
