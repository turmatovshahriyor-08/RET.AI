-- "Trending AI": most viewed and most saved tools of the last 30 days.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- (Anonymous sign-ins must be enabled, as for reviews.)

-- One row per visitor, tool and day
create table if not exists public.tool_views (
  tool    text not null check (char_length(tool) between 1 and 60),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day     date not null default current_date,
  primary key (tool, user_id, day)
);

-- One row per visitor and saved tool (the heart button)
create table if not exists public.tool_saves (
  tool       text not null check (char_length(tool) between 1 and 60),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (tool, user_id)
);

alter table public.tool_views enable row level security;
alter table public.tool_saves enable row level security;

drop policy if exists "insert own view" on public.tool_views;
create policy "insert own view" on public.tool_views
  for insert to authenticated with check (user_id = auth.uid());

drop policy if exists "read own saves" on public.tool_saves;
create policy "read own saves" on public.tool_saves
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "insert own save" on public.tool_saves;
create policy "insert own save" on public.tool_saves
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "delete own save" on public.tool_saves;
create policy "delete own save" on public.tool_saves
  for delete to authenticated using (user_id = auth.uid());

grant insert on public.tool_views to authenticated;
grant select, insert, delete on public.tool_saves to authenticated;

-- Public ranking. Runs with the owner's rights so it can count everyone's rows,
-- but returns only totals per tool, never who did what. Score = views + 3 x saves.
create or replace function public.trending_tools(days integer default 30)
returns table (tool text, views bigint, saves bigint, score bigint)
language sql stable security definer set search_path = public
as $$
  with d as (select least(greatest(days, 1), 365) as n),
  v as (
    select t.tool, count(*)::bigint as views
    from public.tool_views t, d where t.day >= current_date - d.n group by t.tool
  ),
  s as (
    select t.tool, count(*)::bigint as saves
    from public.tool_saves t, d where t.created_at >= now() - make_interval(days => d.n) group by t.tool
  )
  select coalesce(v.tool, s.tool), coalesce(v.views, 0), coalesce(s.saves, 0),
         coalesce(v.views, 0) + 3 * coalesce(s.saves, 0)
  from v full join s on s.tool = v.tool
  order by 4 desc, 1
  limit 50
$$;

revoke all on function public.trending_tools(integer) from public;
grant execute on function public.trending_tools(integer) to anon, authenticated;
