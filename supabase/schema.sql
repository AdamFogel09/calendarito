-- Calendarito database schema
-- Run this in the Supabase SQL editor (Project -> SQL Editor -> New query)

create extension if not exists "pgcrypto";

-- Base table: every event on the calendar has a row here, regardless of category.
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('basketball', 'gym', 'other_exercise', 'study', 'work', 'personal', 'meal', 'task')),
  date date not null,
  time time,
  duration_minutes int,
  notes text,
  calories_burned numeric,
  created_at timestamptz not null default now()
);

create index if not exists events_date_idx on events (date);
create index if not exists events_category_idx on events (category);

-- Basketball: one row per basketball event
create table if not exists basketball_sessions (
  event_id uuid primary key references events(id) on delete cascade,
  focus_area text,
  intensity int check (intensity between 1 and 5),
  shot_attempts int not null default 0,
  shot_makes int not null default 0
);

-- Gym: one row per gym event, plus a list of exercises done that session
create table if not exists gym_sessions (
  event_id uuid primary key references events(id) on delete cascade,
  split text
);

create table if not exists gym_exercises (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  exercise_name text not null,
  sets int,
  reps int,
  weight numeric,
  sort_order int not null default 0
);

create index if not exists gym_exercises_event_idx on gym_exercises (event_id);
create index if not exists gym_exercises_name_idx on gym_exercises (exercise_name);

-- Study
create table if not exists study_sessions (
  event_id uuid primary key references events(id) on delete cascade,
  subject text
);

-- Work / freelance
create table if not exists work_sessions (
  event_id uuid primary key references events(id) on delete cascade,
  client_name text,
  task text
);

-- Personal events (title + optional reminder)
create table if not exists personal_events (
  event_id uuid primary key references events(id) on delete cascade,
  title text not null,
  reminder_minutes_before int,
  reminder_sent boolean not null default false
);

-- Meals, with AI-estimated (then user-confirmed) macros
create table if not exists meals (
  event_id uuid primary key references events(id) on delete cascade,
  description text not null,
  calories int,
  protein numeric,
  carbs numeric,
  fat numeric
);

-- Tasks: a simple to-do for a given day, no time — just check it off when done
create table if not exists tasks (
  event_id uuid primary key references events(id) on delete cascade,
  title text not null,
  completed boolean not null default false
);

-- Single-row profile: BMR inputs + daily calorie/macro goal settings.
-- `id boolean primary key check (id)` guarantees at most one row ever exists.
create table if not exists user_profile (
  id boolean primary key default true check (id),
  sex text not null check (sex in ('male', 'female')),
  age int not null,
  height_cm numeric not null,
  deficit_kcal_per_day numeric not null default 0,
  protein_g_per_kg numeric not null default 2.0,
  fat_pct numeric not null default 0.25,
  baseline_activity_multiplier numeric not null default 1.3,
  updated_at timestamptz not null default now()
);

-- Weight over time, for tracking loss/gain trend
create table if not exists weight_logs (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  weight_kg numeric not null,
  created_at timestamptz not null default now()
);

create index if not exists weight_logs_date_idx on weight_logs (date);

-- Exercise types with a flat calorie-burn value (editable in Settings).
-- Matched against basketball focus_area / gym split when logging a session;
-- falls back to an AI estimate for anything that doesn't match.
create table if not exists exercise_types (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('gym', 'basketball')),
  label text not null,
  calories numeric,
  unique (category, label)
);

insert into exercise_types (category, label, calories) values
  ('gym', 'Upper Body Workout', 550),
  ('gym', 'Core Workout', 200),
  ('gym', 'Lower Body Workout', 800),
  ('basketball', 'Team Basketball (90 min)', 780),
  ('basketball', '40 min Basketball + 40 min Athletics', 850),
  ('basketball', 'Solo Basketball (60 min)', 550),
  ('basketball', 'Solo Basketball (90 min)', 750)
on conflict (category, label) do nothing;

-- Web Push subscriptions (for personal event reminders)
create table if not exists push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- This is a single-user app. All access goes through server-side code using the
-- Supabase service role key, which bypasses Row Level Security entirely — so RLS
-- is left disabled on purpose. Never expose the service role key to the browser.
