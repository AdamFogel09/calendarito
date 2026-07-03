-- Adds direct calorie tracking to workouts: a `calories_burned` number on
-- every event (filled from a known exercise type, an AI estimate, or typed by
-- hand), and a small editable list of exercise types with your own flat
-- calorie values (left blank on purpose — fill these in yourself in Settings).
-- Run this once in the Supabase SQL editor.

alter table events add column if not exists calories_burned numeric;

create table if not exists exercise_types (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('gym', 'basketball')),
  label text not null,
  calories numeric,
  unique (category, label)
);

insert into exercise_types (category, label, calories) values
  ('gym', 'Upper Body', null),
  ('gym', 'Lower Body', null),
  ('gym', 'One Hour Training', null),
  ('gym', 'Run', null),
  ('basketball', 'Basketball Training', null)
on conflict (category, label) do nothing;
