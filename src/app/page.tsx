import Link from "next/link";

const TILES = [
  {
    href: "/calendar",
    label: "Calendar",
    icon: "📅",
    bg: "bg-neutral-900",
    accent: "bg-orange-500/25",
    shadow: "shadow-neutral-900/10",
  },
  {
    href: "/nutrition",
    label: "Nutrition",
    icon: "🍽️",
    bg: "bg-teal-600",
    accent: "bg-white/10",
    shadow: "shadow-teal-900/10",
  },
  {
    href: "/progress",
    label: "Progress",
    icon: "📈",
    bg: "bg-blue-600",
    accent: "bg-white/10",
    shadow: "shadow-blue-900/10",
  },
];

export default function LandingPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-white px-6 py-10">
      {/* Subtle half-court line — a quiet nod to the game, not a theme */}
      <svg
        aria-hidden
        viewBox="0 0 400 60"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 w-full text-neutral-100"
      >
        <line x1="0" y1="1" x2="400" y2="1" stroke="currentColor" strokeWidth="2" />
        <circle cx="200" cy="1" r="34" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>

      <div className="relative z-10 mb-8 flex flex-col items-center text-center [animation:fade-up_0.5s_ease-out_both]">
        <h1 className="font-[family-name:var(--font-display)] text-4xl font-extrabold uppercase tracking-tight text-neutral-900">
          calendarito
        </h1>
      </div>

      <div className="relative z-10 grid w-full max-w-md grid-cols-3 gap-3">
        {TILES.map((tile, i) => (
          <Link
            key={tile.href}
            href={tile.href}
            style={{ animationDelay: `${0.1 + i * 0.1}s` }}
            className={`relative flex aspect-square flex-col items-center justify-center gap-1.5 overflow-hidden rounded-2xl ${tile.bg} p-2 text-center shadow-lg ${tile.shadow} transition active:scale-[0.96] [animation:fade-up_0.5s_ease-out_both]`}
          >
            <span className={`pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full ${tile.accent}`} />
            <span className="text-2xl">{tile.icon}</span>
            <span className="font-[family-name:var(--font-display)] text-base font-bold uppercase leading-none tracking-tight text-white">
              {tile.label}
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
