-- Adds daily calorie/macro goal tracking: a single-row profile (BMR inputs +
-- goal settings) and a weight log for tracking loss over time.
-- Run this once in the Supabase SQL editor.

-- Singleton table: the `id boolean primary key check (id)` trick guarantees
-- at most one row can ever exist (id can only be `true`).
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

create table if not exists weight_logs (
  id uuid primary key default gen_random_uuid(),
  date date not null unique,
  weight_kg numeric not null,
  created_at timestamptz not null default now()
);

create index if not exists weight_logs_date_idx on weight_logs (date);
