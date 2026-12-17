-- SportCare : mensurations (à exécuter après schema.sql)
create table if not exists public.measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  -- { "weight_kg": 62.5, "body_fat_pct": 21, "thigh_left_cm": 52, ... }
  data jsonb not null default '{}'::jsonb,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists measurements_user_date_idx on public.measurements (user_id, date desc);

alter table public.measurements enable row level security;

drop policy if exists "own measurements" on public.measurements;
create policy "own measurements" on public.measurements
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select, insert, update, delete on public.measurements to authenticated;
revoke all on public.measurements from anon;
