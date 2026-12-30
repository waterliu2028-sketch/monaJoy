-- ============================================================================
-- 🦄 沫沫的彩虹单词乐园 (monaJoy 国内直连版) — MemFire Cloud / Supabase 建表脚本
-- 使用方式：打开 MemFire Cloud 应用控制台 -> SQL 编辑器 -> 粘贴本脚本全文 -> 点击运行
-- ============================================================================

-- 1. 孩子独立档案表 (profiles)
create table if not exists public.profiles (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 24),
  avatar text not null default '🐰' check (char_length(avatar) between 1 and 16),
  age_stage text not null default 'lower' check (age_stage in ('early', 'lower', 'upper', 'junior')),
  stars integer not null default 0 check (stars >= 0 and stars <= 1000000),
  total_learned integer not null default 0 check (total_learned >= 0 and total_learned <= 1000000),
  endless_best integer not null default 0 check (endless_best >= 0 and endless_best <= 100000),
  best_streak integer not null default 0 check (best_streak >= 0 and best_streak <= 100000),
  speech_rate double precision not null default 0.95 check (speech_rate >= 0.5 and speech_rate <= 2.0),
  untimed_mode boolean not null default false,
  active_pet text not null default 'bunny',
  unlocked_pets jsonb not null default '["bunny"]'::jsonb,
  active_theme text not null default 'pink' check (active_theme in ('pink', 'lavender', 'mint', 'cream')),
  unlocked_themes jsonb not null default '["pink"]'::jsonb,
  check_in_dates jsonb not null default '[]'::jsonb,
  medals jsonb not null default '[]'::jsonb,
  selected_tags jsonb not null default '["unit1"]'::jsonb,
  current_level integer not null default 0 check (current_level >= 0 and current_level <= 12),
  last_mode text not null default 'campaign' check (last_mode in ('campaign', 'endless', 'flashcard', 'mistake')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_owner_id on public.profiles(owner_id);

-- 2. 自定义词库表 (wordbooks)
create table if not exists public.wordbooks (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  profile_id text not null default 'shared',
  title text not null check (char_length(title) between 1 and 40),
  icon text not null default '📘' check (char_length(icon) between 1 and 16),
  words jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_wordbooks_owner_id on public.wordbooks(owner_id);

-- 3. 智能错题本表 (mistakes)
create table if not exists public.mistakes (
  id text primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  profile_id text not null references public.profiles(id) on delete cascade,
  en text not null check (char_length(en) between 1 and 80),
  zh text not null check (char_length(zh) between 1 and 80),
  pos text not null default '' check (char_length(pos) <= 24),
  wrong_count integer not null default 1 check (wrong_count >= 1 and wrong_count <= 10000),
  correct_streak integer not null default 0 check (correct_streak >= 0 and correct_streak <= 10),
  updated_at timestamptz not null default now()
);

create index if not exists idx_mistakes_owner_id on public.mistakes(owner_id);
create index if not exists idx_mistakes_profile_id on public.mistakes(profile_id);

-- ============================================================================
-- 4. 行级安全策略 (RLS) — 严格隔离每个家庭账号的数据
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.wordbooks enable row level security;
alter table public.mistakes enable row level security;

-- profiles 策略
drop policy if exists "profiles_owner_all" on public.profiles;
create policy "profiles_owner_all"
  on public.profiles
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- wordbooks 策略（仅允许操作自己的词库，且 profile_id 必须为 'shared' 或属于自己的孩子档案）
drop policy if exists "wordbooks_owner_select" on public.wordbooks;
create policy "wordbooks_owner_select"
  on public.wordbooks
  for select
  using (auth.uid() = owner_id);

drop policy if exists "wordbooks_owner_insert" on public.wordbooks;
create policy "wordbooks_owner_insert"
  on public.wordbooks
  for insert
  with check (
    auth.uid() = owner_id
    and (
      profile_id = 'shared'
      or exists (
        select 1 from public.profiles p
        where p.id = wordbooks.profile_id and p.owner_id = auth.uid()
      )
    )
  );

drop policy if exists "wordbooks_owner_update" on public.wordbooks;
create policy "wordbooks_owner_update"
  on public.wordbooks
  for update
  using (auth.uid() = owner_id)
  with check (
    auth.uid() = owner_id
    and (
      profile_id = 'shared'
      or exists (
        select 1 from public.profiles p
        where p.id = wordbooks.profile_id and p.owner_id = auth.uid()
      )
    )
  );

drop policy if exists "wordbooks_owner_delete" on public.wordbooks;
create policy "wordbooks_owner_delete"
  on public.wordbooks
  for delete
  using (auth.uid() = owner_id);

-- mistakes 策略（仅允许操作属于自己孩子档案的错题）
drop policy if exists "mistakes_owner_select" on public.mistakes;
create policy "mistakes_owner_select"
  on public.mistakes
  for select
  using (auth.uid() = owner_id);

drop policy if exists "mistakes_owner_insert" on public.mistakes;
create policy "mistakes_owner_insert"
  on public.mistakes
  for insert
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.profiles p
      where p.id = mistakes.profile_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "mistakes_owner_update" on public.mistakes;
create policy "mistakes_owner_update"
  on public.mistakes
  for update
  using (auth.uid() = owner_id)
  with check (
    auth.uid() = owner_id
    and exists (
      select 1 from public.profiles p
      where p.id = mistakes.profile_id and p.owner_id = auth.uid()
    )
  );

drop policy if exists "mistakes_owner_delete" on public.mistakes;
create policy "mistakes_owner_delete"
  on public.mistakes
  for delete
  using (auth.uid() = owner_id);

-- 5. 授权已登录用户角色访问三张表（实际读写仍受上方严格 RLS 隔离保护）
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.profiles, public.wordbooks, public.mistakes to authenticated;
