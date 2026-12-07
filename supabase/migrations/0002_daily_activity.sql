-- GymOS: daily watch/health activity summaries (Apple Health / Health Connect), for challenges and leaderboards.
-- Privacy: only DAILY TOTALS are stored. Raw heart-rate samples and workout routes never leave the phone.
-- Depends on 0001 (members, orgs, is_staff, has_role, my_member_id).
-- STATUS: written for review, NOT yet run against a database.

create table member_daily_activity (
  member_id   uuid not null references members(id) on delete cascade,
  org_id      uuid not null references orgs(id) on delete cascade,
  day         date not null,                          -- the member's local calendar day
  steps       int  not null default 0 check (steps between 0 and 100000),
  active_kcal int  not null default 0 check (active_kcal between 0 and 10000),
  workout_min int  not null default 0 check (workout_min between 0 and 1440),
  avg_hr      smallint check (avg_hr between 30 and 230),
  source      text not null check (source in ('healthkit', 'healthconnect')),
  -- Same formula as POINTS in mobile/src/data/activityStore.ts: 1 per 100 steps, 1 per 10 kcal, 1 per workout minute.
  -- Computed here so a modified app cannot send an arbitrary score.
  points      int generated always as (round(steps / 100.0 + active_kcal / 10.0 + workout_min)::int) stored,
  synced_at   timestamptz not null default now(),
  primary key (member_id, day)
);
create index on member_daily_activity (org_id, day desc);

alter table member_daily_activity enable row level security;

-- A member reads and deletes their own rows (delete = "remove my health data").
create policy act_self_read on member_daily_activity for select
  using (member_id in (select id from members where user_id = auth.uid()));
create policy act_self_del  on member_daily_activity for delete
  using (member_id in (select id from members where user_id = auth.uid()));

-- Raw daily numbers are health data: only owner, manager and coach see them. Sales and reception do not.
create policy act_staff_read on member_daily_activity for select
  using (has_role(org_id, '{owner,manager,coach}'));

-- No insert/update policy on purpose: writes go through upsert_my_activity() below.

-- ───────────────────────── Write RPC (member's own device) ─────────────────────────
create or replace function upsert_my_activity(
  p_org uuid, p_day date, p_steps int, p_kcal int, p_workout_min int, p_avg_hr int, p_source text
) returns int
language plpgsql security definer set search_path = public as $$
declare
  v_member uuid := my_member_id(p_org);
  v_today  date := (now() at time zone 'Africa/Cairo')::date;
  v_points int;
begin
  if v_member is null then raise exception 'not a member of this org'; end if;
  -- The app syncs a 7-day window; accept a little slack for time zones, nothing older or in the future.
  if p_day > v_today + 1 or p_day < v_today - 8 then raise exception 'day out of range'; end if;

  insert into member_daily_activity (member_id, org_id, day, steps, active_kcal, workout_min, avg_hr, source)
  values (v_member, p_org, p_day, p_steps, p_kcal, p_workout_min, p_avg_hr, p_source)
  on conflict (member_id, day) do update
    set steps = excluded.steps, active_kcal = excluded.active_kcal, workout_min = excluded.workout_min,
        avg_hr = excluded.avg_hr, source = excluded.source, synced_at = now()
  returning points into v_points;

  return v_points;
end $$;

revoke all on function upsert_my_activity(uuid, date, int, int, int, int, text) from public, anon;
grant execute on function upsert_my_activity(uuid, date, int, int, int, int, text) to authenticated;

-- ───────────────────────── Leaderboard (points only) ─────────────────────────
-- Any member of the org may see the ranking, but never another member's steps, calories or heart rate.
create or replace function activity_leaderboard(p_org uuid, p_from date, p_to date, p_limit int default 50)
returns table (rank int, member_id uuid, full_name text, points bigint, is_me boolean)
language sql stable security definer set search_path = public as $$
  select (rank() over (order by sum(a.points) desc))::int,
         a.member_id, m.full_name, sum(a.points)::bigint,
         (m.user_id = auth.uid())
  from member_daily_activity a
  join members m on m.id = a.member_id
  where a.org_id = p_org
    and a.day between p_from and p_to
    and (is_staff(p_org) or my_member_id(p_org) is not null)
  group by a.member_id, m.full_name, m.user_id
  order by 1, 3
  limit least(greatest(p_limit, 1), 200)
$$;

revoke all on function activity_leaderboard(uuid, date, date, int) from public, anon;
grant execute on function activity_leaderboard(uuid, date, date, int) to authenticated;
