-- Adds a third "Add exercise" option for activities that aren't basketball or
-- gym (steps, hiking, cycling, etc). It has no details table of its own —
-- date/time/notes (what you did)/calories_burned all live directly on the
-- base `events` row, same columns every category already has.
-- Run this once in the Supabase SQL editor.

alter table events drop constraint if exists events_category_check;
alter table events add constraint events_category_check
  check (category in ('basketball', 'gym', 'other_exercise', 'study', 'work', 'personal', 'meal', 'task'));
