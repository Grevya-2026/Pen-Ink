-- ============================================================================
-- Penmark — Supabase schema
-- Run this ONCE in the Supabase SQL Editor (Dashboard → SQL Editor → New query).
-- It creates the tables, the private photo-storage bucket, and locks everything
-- down so only the server (service-role key) can touch the data.
-- ============================================================================

-- ---------- Tables ----------------------------------------------------------

create table if not exists public.tests (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  subject     text not null,
  grade       text not null,
  description text,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.questions (
  id          uuid primary key default gen_random_uuid(),
  test_id     uuid not null references public.tests(id) on delete cascade,
  position    integer not null default 0,
  prompt      text not null,
  max_marks   integer not null default 10,
  image_paths jsonb,          -- array of attached image storage paths
  audio_path  text            -- optional voice-note storage path
);
create index if not exists questions_test_id_idx on public.questions(test_id);

create table if not exists public.submissions (
  id            uuid primary key default gen_random_uuid(),
  test_id       uuid not null references public.tests(id) on delete cascade,
  student_name  text not null,
  student_email text,
  status        text not null default 'submitted',  -- 'submitted' | 'graded'
  total_awarded integer,
  feedback      text,
  submitted_at  timestamptz not null default now(),
  graded_at     timestamptz
);
create index if not exists submissions_test_id_idx on public.submissions(test_id);

create table if not exists public.answers (
  id            uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  question_id   uuid not null references public.questions(id) on delete cascade,
  text_answer   text,
  image_paths   jsonb,            -- array of storage object paths
  awarded_marks integer,
  comment       text
);
create index if not exists answers_submission_id_idx on public.answers(submission_id);

-- ---------- Row Level Security ---------------------------------------------
-- Penmark talks to Supabase only from the server with the service-role key,
-- which bypasses RLS. We enable RLS with NO policies so the public anon key
-- can never read or write this data directly.

alter table public.tests       enable row level security;
alter table public.questions   enable row level security;
alter table public.submissions enable row level security;
alter table public.answers     enable row level security;

-- ---------- Private storage bucket for handwritten photos -------------------

insert into storage.buckets (id, name, public)
values
  ('submissions', 'submissions', false),  -- student handwritten work
  ('questions',   'questions',   false)   -- teacher question images + voice notes
on conflict (id) do nothing;

-- ============================================================================
-- Done. You can now run the app.
-- ============================================================================
