import type { VercelConfig } from "@vercel/config/v1";

// Reminder checks (every 15 min) run via a GitHub Actions cron instead of
// Vercel Cron, since Vercel Cron on the Hobby plan is capped at once a day.
// See .github/workflows/reminders.yml and src/app/api/cron/reminders/route.ts.
export const config: VercelConfig = {
  framework: "nextjs",
};
