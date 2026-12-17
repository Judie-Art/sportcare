-- SportCare : schéma de base de données Supabase
-- À exécuter une seule fois dans Supabase > SQL Editor.

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  status text not null default 'done' check (status in ('planned', 'done')),
  is_kine boolean not null default false,
  title text not null default '',
  notes text not null default '',
  -- Liste des exercices de la séance, chacun avec ses séries :
  -- [{ exerciseId, name, measure, notes, sets: [{ reps, load_kg, duration_s, distance_m, time_s }] }]
  exercises jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists sessions_user_date_idx on public.sessions (user_id, date desc);

create table if not exists public.custom_exercises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null,
  category text not null,
  equipment text not null,
  measure text not null check (measure in ('load', 'bodyweight', 'hold', 'distance')),
  primary_muscles text[] not null default '{}',
  secondary_muscles text[] not null default '{}',
  created_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists sessions_touch on public.sessions;
create trigger sessions_touch before update on public.sessions
  for each row execute function public.touch_updated_at();

-- Sécurité : chaque ligne n'est visible et modifiable que par son propriétaire.
alter table public.sessions enable row level security;
alter table public.custom_exercises enable row level security;

drop policy if exists "own sessions" on public.sessions;
create policy "own sessions" on public.sessions
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists "own custom exercises" on public.custom_exercises;
create policy "own custom exercises" on public.custom_exercises
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Droits d'accès via l'API (utile si l'accès automatique aux nouvelles tables est désactivé).
grant select, insert, update, delete on public.sessions to authenticated;
grant select, insert, update, delete on public.custom_exercises to authenticated;
revoke all on public.sessions from anon;
revoke all on public.custom_exercises from anon;
