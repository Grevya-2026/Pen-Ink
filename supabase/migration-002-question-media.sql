-- ============================================================================
-- Penmark — migration 002: question media (images + voice notes)
-- Run ONCE in the Supabase SQL Editor if you already ran the original schema.
-- (Fresh setups using schema.sql already include all of this.)
-- ============================================================================

-- Add media columns to questions
alter table public.questions
  add column if not exists image_paths jsonb,
  add column if not exists audio_path  text;

-- Private bucket for teacher question images + voice notes
insert into storage.buckets (id, name, public)
values ('questions', 'questions', false)
on conflict (id) do nothing;
