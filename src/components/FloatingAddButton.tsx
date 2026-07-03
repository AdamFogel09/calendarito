import Link from "next/link";

export function FloatingAddButton() {
  return (
    <Link
      href="/add"
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+20px)] right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-3xl font-light text-white shadow-lg shadow-black/20 active:scale-95 transition"
      aria-label="Add event"
    >
      +
    </Link>
  );
}
