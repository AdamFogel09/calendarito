-- Adds the "task" category (a to-do with no time, just checked off when done).
-- Run this once in the Supabase SQL editor against your existing project —
-- schema.sql alone won't pick this up since the `events` table already exists.

alter table events drop constraint events_category_check;
alter table events add constraint events_category_check
  check (category in ('basketball', 'gym', 'study', 'work', 'personal', 'meal', 'task'));

create table if not exists tasks (
  event_id uuid primary key references events(id) on delete cascade,
  title text not null,
  completed boolean not null default false
);
