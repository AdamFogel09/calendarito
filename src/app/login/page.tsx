import { LoginForm } from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-white px-6">
      <div className="w-full max-w-xs">
        <h1 className="mb-1 text-center font-[family-name:var(--font-display)] text-3xl font-bold tracking-tight text-neutral-900">
          calendarito
        </h1>
        <p className="mb-8 text-center text-sm text-neutral-500">Enter your password to continue</p>
        <LoginForm next={next ?? "/"} />
      </div>
    </main>
  );
}
