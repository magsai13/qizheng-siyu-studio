-- ============================================================================
-- 七政四余学习和实践看星盘 (Qi Zheng Si Yu Learning & Chart Practice Studio)
-- Migration 001: Initial normalized PostgreSQL schema for Supabase
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. Teachers (extensible: 凡焱, 谢之念, self-notes, or future teachers)
create table if not exists public.teachers (
  id text primary key,
  name text not null,
  english_name text not null,
  bio text default '',
  color_accent text default '#C9A45C',
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Learning Categories (7 core Qizheng Siyu domains)
create table if not exists public.learning_categories (
  id text primary key,
  slug text not null unique,
  order_index integer not null default 0,
  title_zh text not null,
  title_en text not null,
  description_zh text not null default '',
  description_en text not null default ''
);

-- 3. Canonical Knowledge Points (links Area 1 <-> Area 2 <-> Area 3)
create table if not exists public.knowledge_points (
  id text primary key,
  category_id text not null references public.learning_categories(id) on delete cascade,
  canonical_tag text not null unique,
  title_zh text not null,
  title_en text not null,
  summary_zh text not null default '',
  summary_en text not null default '',
  my_synthesis text not null default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_knowledge_points_category on public.knowledge_points(category_id);
create index if not exists idx_knowledge_points_tag on public.knowledge_points(canonical_tag);

-- 4. Study Notes (from Google Drive materials or manual paste/upload)
create table if not exists public.notes (
  id text primary key,
  teacher_id text not null references public.teachers(id) on delete cascade,
  category_id text not null references public.learning_categories(id) on delete cascade,
  knowledge_point_id text references public.knowledge_points(id) on delete set null,
  title text not null,
  source_file text default '',
  video_timestamps_json jsonb not null default '[]'::jsonb,
  mnemonic_koujue text not null default '',
  explanation_md text not null default '',
  caveats_md text not null default '',
  tags text[] not null default '{}',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notes_teacher on public.notes(teacher_id);
create index if not exists idx_notes_kp on public.notes(knowledge_point_id);
create index if not exists idx_notes_tags on public.notes using gin(tags);

-- 5. Natal & Practice Charts
create table if not exists public.charts (
  id text primary key,
  label text not null,
  gender text not null default 'unknown',
  birth_info_json jsonb not null default '{}'::jsonb,
  ephemeris_source text not null default 'Manual',
  raw_import_text text default '',
  parsed_palaces_json jsonb not null default '[]'::jsonb,
  auto_tags text[] not null default '{}',
  notes text default '',
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_charts_ephemeris on public.charts(ephemeris_source);
create index if not exists idx_charts_tags on public.charts using gin(auto_tags);

-- 6. Practice Sessions (5-step Guo Lao SOP + Blind-First Mode)
create table if not exists public.practice_sessions (
  id text primary key,
  chart_id text not null references public.charts(id) on delete cascade,
  linked_knowledge_point_id text references public.knowledge_points(id) on delete set null,
  target_year integer not null default 2026,
  sop_checklist_json jsonb not null default '{}'::jsonb,
  learner_reasoning text not null default '',
  revealed_feedback boolean not null default false,
  mastery_status text not null default 'unpracticed' check (mastery_status in ('unpracticed', 'practicing', 'mastered')),
  completed_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists idx_practice_sessions_chart on public.practice_sessions(chart_id);

-- 7. Real-Life Case Feedbacks (Area 3 Outcome Repository)
create table if not exists public.case_feedbacks (
  id text primary key,
  chart_id text not null unique references public.charts(id) on delete cascade,
  personality_traits text not null default '',
  appearance_traits text not null default '',
  education text not null default '',
  career_industry text not null default '',
  wealth_level text not null default '',
  relationships_marriage text not null default '',
  major_events_json jsonb not null default '[]'::jsonb,
  validation_notes text not null default '',
  linked_tags text[] not null default '{}',
  scenario_packs text[] not null default '{}',
  is_sample boolean not null default false,
  updated_at timestamptz not null default now()
);

create index if not exists idx_case_feedbacks_tags on public.case_feedbacks using gin(linked_tags);

-- 8. Google Drive Sync Jobs
create table if not exists public.drive_sync_jobs (
  id text primary key,
  drive_file_id text not null,
  file_name text not null,
  mime_type text not null,
  status text not null default 'pending' check (status in ('pending', 'processing', 'completed', 'failed', 'dry_run')),
  processed_at timestamptz,
  error_message text default ''
);

-- ============================================================================
-- Row Level Security (Single-Owner Studio Policy)
-- When deployed behind the app's single-owner auth gate or Supabase Auth,
-- enable RLS and allow authenticated / service_role access.
-- ============================================================================
alter table public.teachers enable row level security;
alter table public.learning_categories enable row level security;
alter table public.knowledge_points enable row level security;
alter table public.notes enable row level security;
alter table public.charts enable row level security;
alter table public.practice_sessions enable row level security;
alter table public.case_feedbacks enable row level security;
alter table public.drive_sync_jobs enable row level security;

-- Permissive policies for authenticated single-owner studio (tighten with auth.uid() if multi-user later)
create policy "studio_full_access_teachers" on public.teachers for all using (true) with check (true);
create policy "studio_full_access_categories" on public.learning_categories for all using (true) with check (true);
create policy "studio_full_access_kp" on public.knowledge_points for all using (true) with check (true);
create policy "studio_full_access_notes" on public.notes for all using (true) with check (true);
create policy "studio_full_access_charts" on public.charts for all using (true) with check (true);
create policy "studio_full_access_practice" on public.practice_sessions for all using (true) with check (true);
create policy "studio_full_access_feedbacks" on public.case_feedbacks for all using (true) with check (true);
create policy "studio_full_access_drive_jobs" on public.drive_sync_jobs for all using (true) with check (true);
