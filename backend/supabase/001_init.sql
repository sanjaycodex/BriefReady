-- BriefReady Phase 2 schema
-- Run this in the Supabase SQL Editor.
-- RLS is enabled on ALL tables with NO policies, so the anon key has zero access.
-- Only the backend using SUPABASE_SERVICE_ROLE_KEY can read or write rows.

create extension if not exists "pgcrypto";

create table if not exists public.briefs (
  id uuid primary key default gen_random_uuid(),
  share_token text not null unique,
  title text,
  original_text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.brief_versions (
  id uuid primary key default gen_random_uuid(),
  brief_id uuid not null references public.briefs(id) on delete cascade,
  version_no int not null,
  brief_text text not null,
  checklist_text text not null,
  readiness_state text null, -- reserved for Round 3
  created_at timestamptz not null default now(),
  unique (brief_id, version_no)
);

create table if not exists public.findings (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.brief_versions(id) on delete cascade,
  label text not null check (label in ('confirmed', 'unclear', 'missing')),
  topic text not null,
  quote text null,
  start_pos int null,
  end_pos int null,
  source text not null default 'rule',
  reason text not null
);

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.brief_versions(id) on delete cascade,
  text text not null,
  priority int not null,
  options jsonb not null default '[]'::jsonb,
  status text not null default 'open',
  answer_text text null
);

create index if not exists idx_brief_versions_brief_id
  on public.brief_versions(brief_id);

create index if not exists idx_findings_version_id
  on public.findings(version_id);

create index if not exists idx_questions_version_id
  on public.questions(version_id);

-- Lock down all tables: RLS enabled with NO policies denies anon/authenticated access.
alter table public.briefs enable row level security;
alter table public.brief_versions enable row level security;
alter table public.findings enable row level security;
alter table public.questions enable row level security;
