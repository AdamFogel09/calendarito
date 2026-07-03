# calendarito

A private, mobile-first training & life calendar — basketball, gym, study, work, meals, and personal events, all behind a single password. Built with Next.js (App Router), Supabase, and the Anthropic API.

This README walks through the one-time setup: creating the Supabase project, getting an Anthropic API key, generating push-notification keys, running it locally, and deploying to Vercel.

## 1. Install dependencies

```bash
npm install
```

## 2. Create the Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in (free tier is fine).
2. Click **New project**. Pick any name/region, and set a database password (you won't need it directly — Supabase manages this for you).
3. Once the project is ready, open **SQL Editor** in the left sidebar, click **New query**, paste in the contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**. This creates all the tables (`events`, `basketball_sessions`, `gym_sessions`, `gym_exercises`, `study_sessions`, `work_sessions`, `personal_events`, `meals`, `push_subscriptions`).
4. Go to **Project Settings -> Data API**. Copy the **Project URL** — this is `SUPABASE_URL`.
5. Go to **Project Settings -> API Keys**. Copy the **`service_role`** secret key (not the `anon` public key — the service role key is server-only and bypasses Row Level Security, which is what lets the app's server actions read/write freely without setting up auth policies). This is `SUPABASE_SERVICE_ROLE_KEY`.

## 3. Get an Anthropic API key

1. Go to [console.anthropic.com](https://console.anthropic.com) and sign in.
2. Go to **API Keys -> Create Key**. Copy it — this is `ANTHROPIC_API_KEY`. This powers the meal-calorie chatbot (Claude Haiku 4.5).

## 4. Generate push notification keys (VAPID)

Personal-event reminders use Web Push, which requires a keypair:

```bash
npx web-push generate-vapid-keys
```

This prints a public and private key. The public one is `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, the private one is `VAPID_PRIVATE_KEY`.

## 5. Set your environment variables

```bash
cp .env.local.example .env.local
```

Fill in `.env.local`:

| Variable | Where it comes from |
|---|---|
| `APP_PASSWORD` | Make up any password — this is what gates the whole app |
| `SUPABASE_URL` | Step 2.4 |
| `SUPABASE_SERVICE_ROLE_KEY` | Step 2.5 |
| `ANTHROPIC_API_KEY` | Step 3 |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Step 4 |
| `VAPID_PRIVATE_KEY` | Step 4 |
| `CRON_SECRET` | Make up any random string (used to secure the reminders cron endpoint) |

## 6. Run it locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), enter your `APP_PASSWORD`, and you're in.

## 7. Deploy to Vercel

1. Push this repo to GitHub (or GitLab/Bitbucket).
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
3. Before the first deploy, add every variable from your `.env.local` under **Environment Variables** in the Vercel project setup screen (or afterwards via **Project Settings -> Environment Variables**, or `vercel env add <NAME>` from the CLI).
4. Deploy. Vercel reads [`vercel.ts`](./vercel.ts), which registers the reminders cron job (`/api/cron/reminders`, runs every 15 minutes) automatically — no extra setup needed.
5. Open your `*.vercel.app` URL on your phone and add it to your home screen (Share -> Add to Home Screen on iOS, or the install prompt on Android) for an app-like experience.

### Redeploying after schema changes

If you ever add/change tables, re-run the updated SQL in the Supabase SQL Editor — Vercel deploys don't touch your database.

## How it's organized

- `supabase/schema.sql` — the whole database schema, in one file you can re-run any time.
- `src/lib/` — shared server-only helpers: Supabase client, auth/session logic, date/timezone helpers, Anthropic client, Web Push sending.
- `src/app/actions/` — server actions (`events.ts`, `meals.ts`, `progress.ts`, `push.ts`) — this is the only code that talks to Supabase or Anthropic.
- `src/app/(pages)` — the week view (`page.tsx`), add-event flow (`add/`), event detail (`event/[id]/`), and progress charts (`progress/`).
- `src/middleware.ts` — the password gate; runs before every request.
- `src/app/api/cron/reminders/route.ts` — checked every 15 minutes by Vercel Cron; sends push notifications for due personal-event reminders.

## Notes on the free tiers

- **Supabase free tier**: 500MB database, more than enough for a personal log. Projects pause after a week of no API requests — opening the app wakes it back up (may take a few seconds on the first request after a pause).
- **Vercel free (Hobby) tier**: cron jobs are supported; if you ever see reminders arriving less often than every 15 minutes, check your plan's cron frequency limits in the Vercel dashboard.
- **Anthropic API**: pay-as-you-go, billed per request. Claude Haiku 4.5 is the cheapest model and each meal estimate is a small request, so cost should be negligible for personal use.
