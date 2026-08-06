-- Add college support alongside high school: an education level + a
-- flexible per-user term system, since college calendars vary (semesters,
-- quarters, trimesters, with or without a summer term) unlike the fixed
-- Q1-Q4 high-school year this app was originally built around.
--
-- Also renames the "quarter" concept to "term" throughout (columns and the
-- backing function), since a college user's term can now hold a value like
-- 'Fall' or 'Trimester 2' that would otherwise sit in a column literally
-- called `quarter`.

-- profiles: education_level + term_system, defaulted so every existing user
-- keeps their exact current experience (high school, Q1-Q4 quarters).
alter table public.profiles
  add column if not exists education_level text not null default 'high_school',
  add column if not exists term_system text not null default 'quarters';

alter table public.profiles
  drop constraint if exists profiles_education_level_check;
alter table public.profiles
  add constraint profiles_education_level_check check (
    education_level in ('high_school', 'college')
  );

alter table public.profiles
  drop constraint if exists profiles_term_system_check;
alter table public.profiles
  add constraint profiles_term_system_check check (
    (education_level = 'high_school' and term_system = 'quarters')
    or (education_level = 'college' and term_system in (
      'semesters', 'semesters_summer', 'college_quarters',
      'college_quarters_summer', 'trimesters'
    ))
  );

-- The self-update RLS policy on profiles covers every column, but table-wide
-- UPDATE was revoked in favor of per-column grants (see
-- 20260717013928_protect_is_premium_column.sql) — these new columns need
-- their own grant or they're silently unwritable by users.
grant update (education_level, term_system) on table public.profiles to authenticated;

-- Rename the "quarter" concept to "term" everywhere it's stored.
alter table public.assignments rename column quarter to term;
alter table public.target_grades rename column quarter to term;
alter table public.classes rename column current_quarter_override to current_term_override;

alter function public.current_school_quarter() rename to current_school_term;

alter index if exists assignments_class_id_quarter_idx
  rename to assignments_class_id_term_idx;
alter table public.target_grades
  rename constraint target_grades_class_id_quarter_key to target_grades_class_id_term_key;

-- Widen the term check constraints from the fixed Q1-Q4 set to the union of
-- every supported term system's labels.
alter table public.assignments
  drop constraint if exists assignments_quarter_check;
alter table public.assignments
  add constraint assignments_term_check check (term in (
    'Q1', 'Q2', 'Q3', 'Q4', 'Fall', 'Winter', 'Spring', 'Summer',
    'Trimester 1', 'Trimester 2', 'Trimester 3'
  ));

alter table public.target_grades
  drop constraint if exists target_grades_quarter_check;
alter table public.target_grades
  add constraint target_grades_term_check check (term in (
    'Q1', 'Q2', 'Q3', 'Q4', 'Fall', 'Winter', 'Spring', 'Summer',
    'Trimester 1', 'Trimester 2', 'Trimester 3'
  ));

alter table public.classes
  drop constraint if exists classes_current_quarter_override_check;
alter table public.classes
  add constraint classes_current_term_override_check check (
    current_term_override is null or current_term_override in (
      'Q1', 'Q2', 'Q3', 'Q4', 'Fall', 'Winter', 'Spring', 'Summer',
      'Trimester 1', 'Trimester 2', 'Trimester 3'
    )
  );
