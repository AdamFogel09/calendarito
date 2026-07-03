-- Replaces the placeholder exercise types with your real, known workout
-- calorie values. Basketball sessions are duration-specific (a 60-min solo
-- session burns differently than a 90-min one), so each variant is its own
-- exercise type rather than one flat "Basketball Training" value.
-- Run this once in the Supabase SQL editor.

delete from exercise_types;

insert into exercise_types (category, label, calories) values
  ('gym', 'Upper Body Workout', 550),
  ('gym', 'Core Workout', 200),
  ('gym', 'Lower Body Workout', 800),
  ('basketball', 'Team Basketball (90 min)', 780),
  ('basketball', '40 min Basketball + 40 min Athletics', 850),
  ('basketball', 'Solo Basketball (60 min)', 550),
  ('basketball', 'Solo Basketball (90 min)', 750);
