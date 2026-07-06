import Link from "next/link";
import { CATEGORY_COLOR, CATEGORY_EMOJI, CATEGORY_LABEL } from "@/lib/constants";
import type { Category } from "@/lib/types";

export function FormLayout({
  category,
  children,
}: {
  category: Category;
  children: React.ReactNode;
}) {
  const color = CATEGORY_COLOR[category];

  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/add" className="text-2xl text-neutral-500">
          ‹
        </Link>
        <h1 className="flex items-center gap-2 font-[family-name:var(--font-display)] text-2xl font-bold text-neutral-900">
          <span>{CATEGORY_EMOJI[category]}</span>
          {CATEGORY_LABEL[category]}
        </h1>
      </div>
      <div className={`overflow-hidden rounded-2xl border ${color.softBorder} ${color.softBg} p-4`}>{children}</div>
    </main>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block min-w-0 overflow-hidden">
      <span className="mb-1 block text-xs font-medium uppercase tracking-wide text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "block w-full min-w-0 max-w-full box-border rounded-xl border border-neutral-300 bg-white px-3 py-2.5 text-base text-neutral-900 placeholder-neutral-400 outline-none focus:border-neutral-500";

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} rows={props.rows ?? 3} className={`${inputClass} resize-none ${props.className ?? ""}`} />;
}

export function SelectInput(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select
        {...props}
        className={`${inputClass} appearance-none pr-9 ${props.className ?? ""}`}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400">▾</span>
    </div>
  );
}

export function SubmitButton({ children, pending }: { children: React.ReactNode; pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 w-full rounded-xl bg-neutral-900 py-3 text-base font-semibold text-white active:scale-[0.98] transition disabled:opacity-50"
    >
      {pending ? "Saving..." : children}
    </button>
  );
}
