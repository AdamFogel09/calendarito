import type { VercelConfig } from "@vercel/config/v1";

// Checks for due personal-event reminders every 15 minutes and sends a Web
// Push notification for each one. See src/app/api/cron/reminders/route.ts.
export const config: VercelConfig = {
  framework: "nextjs",
  crons: [{ path: "/api/cron/reminders", schedule: "*/15 * * * *" }],
};
