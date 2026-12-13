-- Shared reviews for RET.AI. Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Also enable: Authentication -> Sign In / Providers -> "Allow anonymous sign-ins".

create table if not exists public.reviews (
  id         uuid primary key default gen_random_uuid(),
  tool       text not null check (char_length(tool) between 1 and 60),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  rating     smallint not null check (rating between 1 and 5),
  name       text not null default '' check (char_length(name) <= 40),
  text       text not null default '' check (char_length(text) <= 500),
  hidden     boolean not null default false,   -- set to true in the dashboard to moderate a review
  created_at timestamptz not null default now(),
  unique (tool, user_id)                       -- one review per tool per visitor
);

alter table public.reviews enable row level security;

drop policy if exists "read visible reviews" on public.reviews;
create policy "read visible reviews" on public.reviews
  for select using (hidden = false or user_id = auth.uid());

drop policy if exists "insert own review" on public.reviews;
create policy "insert own review" on public.reviews
  for insert to authenticated with check (user_id = auth.uid() and hidden = false);

drop policy if exists "update own review" on public.reviews;
create policy "update own review" on public.reviews
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and hidden = false);

drop policy if exists "delete own review" on public.reviews;
create policy "delete own review" on public.reviews
  for delete to authenticated using (user_id = auth.uid());

-- API access. Needed when the project does not expose new tables automatically;
-- harmless otherwise. Row Level Security above still decides which rows are allowed.
grant usage on schema public to anon, authenticated;
grant select on public.reviews to anon, authenticated;
grant insert, update, delete on public.reviews to authenticated;
