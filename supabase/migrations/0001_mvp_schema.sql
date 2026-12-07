-- GymOS MVP schema (Supabase / Postgres 15+)
-- Multi-tenant: every business row carries org_id. Row Level Security is ON for every table.
-- Times are stored as timestamptz (UTC) and shown in Africa/Cairo by the apps.
-- STATUS: written for review, NOT yet run against a database.

create extension if not exists pgcrypto;

-- ───────────────────────── Enums ─────────────────────────
create type staff_role   as enum ('owner', 'manager', 'sales', 'reception', 'coach');
create type sub_status   as enum ('active', 'frozen', 'expired', 'cancelled');
create type pay_method   as enum ('cash', 'card', 'wallet', 'instapay', 'fawry', 'installments');
create type pay_status   as enum ('pending', 'paid', 'failed', 'refunded');
create type lead_stage   as enum ('new', 'visit', 'trial', 'won', 'lost');
create type checkin_src  as enum ('qr_app', 'reception', 'turnstile', 'guest', 'offline_sync');

-- ───────────────────────── Tenancy ─────────────────────────
create table orgs (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

create table branches (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references orgs(id) on delete cascade,
  name            text not null,
  capacity        int  not null check (capacity > 0),
  avg_session_min int  not null default 75,   -- used to estimate check-out when there is no exit turnstile
  created_at      timestamptz not null default now()
);

create table staff (
  user_id    uuid not null references auth.users(id) on delete cascade,
  org_id     uuid not null references orgs(id) on delete cascade,
  role       staff_role not null,
  branch_id  uuid references branches(id),     -- null = all branches
  active     boolean not null default true,
  primary key (user_id, org_id, role)
);

-- ───────────────────────── Members & plans ─────────────────────────
create table members (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references orgs(id) on delete cascade,
  user_id     uuid unique references auth.users(id),   -- linked once the member signs in to the app
  code        text not null,
  full_name   text not null,
  phone       text not null check (phone ~ '^(\+20|0)1[0125][0-9]{8}$'),
  gender      text check (gender in ('m', 'f')),
  birth_date  date,
  home_branch uuid references branches(id),
  coach_id    uuid references auth.users(id),
  photo_path  text,
  created_at  timestamptz not null default now(),
  unique (org_id, code),
  unique (org_id, phone)
);

-- Secret used to sign the rotating QR. Never exposed to staff screens.
create table member_secrets (
  member_id  uuid primary key references members(id) on delete cascade,
  qr_secret  bytea not null default gen_random_bytes(32)
);

create table plans (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references orgs(id) on delete cascade,
  name         text not null,
  months       int  not null check (months > 0),
  price_egp    numeric(12,2) not null check (price_egp >= 0),
  all_branches boolean not null default false,
  max_freeze_days int not null default 0,
  active       boolean not null default true
);

create table subscriptions (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references orgs(id) on delete cascade,
  member_id   uuid not null references members(id) on delete cascade,
  plan_id     uuid not null references plans(id),
  branch_id   uuid references branches(id),
  starts_on   date not null,
  ends_on     date not null,
  status      sub_status not null default 'active',
  frozen_days int not null default 0,
  sold_by     uuid references auth.users(id),
  created_at  timestamptz not null default now(),
  check (ends_on > starts_on)
);
create index on subscriptions (member_id, ends_on desc);

create table payments (
  id              uuid primary key default gen_random_uuid(),
  org_id          uuid not null references orgs(id) on delete cascade,
  member_id       uuid not null references members(id),
  subscription_id uuid references subscriptions(id),
  amount_egp      numeric(12,2) not null check (amount_egp > 0),
  method          pay_method not null,
  status          pay_status not null default 'pending',
  provider_ref    text,                     -- gateway transaction id / Fawry reference / InstaPay reference
  idempotency_key text unique,              -- protects against double webhooks
  received_by     uuid references auth.users(id),
  created_at      timestamptz not null default now()
);

-- ───────────────────────── Check-ins & occupancy ─────────────────────────
create table checkins (
  id          bigint generated always as identity primary key,
  org_id      uuid not null references orgs(id) on delete cascade,
  branch_id   uuid not null references branches(id),
  member_id   uuid references members(id),
  guest_name  text,
  source      checkin_src not null,
  allowed     boolean not null,
  reason      text,                          -- why it was refused (expired, dues, frozen…)
  in_at       timestamptz not null default now(),
  out_at      timestamptz,
  device_id   text,
  check (member_id is not null or guest_name is not null)
);
create index on checkins (branch_id, in_at desc);

-- Live occupancy: open check-ins, with estimated exit when there is no exit scan.
create view branch_occupancy with (security_invoker = true) as
select b.id as branch_id, b.org_id, b.capacity,
       count(c.id) filter (
         where c.allowed
           and c.out_at is null
           and c.in_at > now() - make_interval(mins => b.avg_session_min)
       )::int as inside
from branches b
left join checkins c on c.branch_id = b.id and c.in_at > now() - interval '6 hours'
group by b.id;

-- ───────────────────────── Classes ─────────────────────────
create table class_sessions (
  id         uuid primary key default gen_random_uuid(),
  org_id     uuid not null references orgs(id) on delete cascade,
  branch_id  uuid not null references branches(id),
  name       text not null,
  coach_id   uuid references auth.users(id),
  starts_at  timestamptz not null,
  minutes    int not null default 60,
  capacity   int not null check (capacity > 0)
);

create table bookings (
  session_id uuid not null references class_sessions(id) on delete cascade,
  member_id  uuid not null references members(id) on delete cascade,
  org_id     uuid not null references orgs(id) on delete cascade,
  waitlist   boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (session_id, member_id)
);

-- ───────────────────────── Sales ─────────────────────────
create table leads (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references orgs(id) on delete cascade,
  branch_id   uuid references branches(id),
  full_name   text not null,
  phone       text not null,
  source      text not null,
  stage       lead_stage not null default 'new',
  owner_id    uuid references auth.users(id),
  invited_by  uuid references members(id),
  note        text,
  stage_at    timestamptz not null default now(),
  created_at  timestamptz not null default now()
);

create table invitations (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references orgs(id) on delete cascade,
  member_id   uuid not null references members(id) on delete cascade,
  guest_name  text not null,
  guest_phone text,
  token       text not null unique default encode(gen_random_bytes(12), 'hex'),
  expires_at  timestamptz not null default now() + interval '7 days',
  used_at     timestamptz,
  lead_id     uuid references leads(id)
);

-- Nightly churn score (rule-based for the MVP; replaced by a model later).
create table member_scores (
  member_id   uuid primary key references members(id) on delete cascade,
  org_id      uuid not null references orgs(id) on delete cascade,
  churn_risk  int not null check (churn_risk between 0 and 100),
  visits_30d  int not null,
  computed_at timestamptz not null default now()
);

-- ───────────────────────── Audit ─────────────────────────
create table audit_log (
  id         bigint generated always as identity primary key,
  org_id     uuid,
  actor      uuid default auth.uid(),
  table_name text not null,
  row_id     text,
  action     text not null,
  old_data   jsonb,
  new_data   jsonb,
  at         timestamptz not null default now()
);

create or replace function audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into audit_log (org_id, table_name, row_id, action, old_data, new_data)
  values (
    coalesce((to_jsonb(new)->>'org_id')::uuid, (to_jsonb(old)->>'org_id')::uuid),
    tg_table_name,
    coalesce(to_jsonb(new)->>'id', to_jsonb(old)->>'id'),
    tg_op,
    case when tg_op <> 'INSERT' then to_jsonb(old) end,
    case when tg_op <> 'DELETE' then to_jsonb(new) end
  );
  return coalesce(new, old);
end $$;

create trigger audit_subscriptions after insert or update or delete on subscriptions for each row execute function audit_row();
create trigger audit_payments      after insert or update or delete on payments      for each row execute function audit_row();
create trigger audit_members       after insert or update or delete on members       for each row execute function audit_row();
create trigger audit_plans         after insert or update or delete on plans         for each row execute function audit_row();

-- ───────────────────────── Access helpers ─────────────────────────
create or replace function has_role(p_org uuid, p_roles staff_role[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from staff s
    where s.user_id = auth.uid() and s.org_id = p_org and s.active and s.role = any(p_roles)
  )
$$;

create or replace function is_staff(p_org uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select has_role(p_org, array['owner','manager','sales','reception','coach']::staff_role[])
$$;

create or replace function my_member_id(p_org uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select id from members where user_id = auth.uid() and org_id = p_org
$$;

-- ───────────────────────── Row Level Security ─────────────────────────
alter table orgs            enable row level security;
alter table branches        enable row level security;
alter table staff           enable row level security;
alter table members         enable row level security;
alter table member_secrets  enable row level security;
alter table plans           enable row level security;
alter table subscriptions   enable row level security;
alter table payments        enable row level security;
alter table checkins        enable row level security;
alter table class_sessions  enable row level security;
alter table bookings        enable row level security;
alter table leads           enable row level security;
alter table invitations     enable row level security;
alter table member_scores   enable row level security;
alter table audit_log       enable row level security;

-- Orgs / branches / plans / classes: visible to staff and to members of that org.
create policy orgs_read     on orgs           for select using (is_staff(id) or my_member_id(id) is not null);
create policy branches_read on branches       for select using (is_staff(org_id) or my_member_id(org_id) is not null);
create policy branches_mng  on branches       for all    using (has_role(org_id, '{owner,manager}')) with check (has_role(org_id, '{owner,manager}'));
create policy plans_read    on plans          for select using (is_staff(org_id) or (active and my_member_id(org_id) is not null));
create policy plans_mng     on plans          for all    using (has_role(org_id, '{owner,manager}')) with check (has_role(org_id, '{owner,manager}'));
create policy classes_read  on class_sessions for select using (is_staff(org_id) or my_member_id(org_id) is not null);
create policy classes_mng   on class_sessions for all    using (has_role(org_id, '{owner,manager}')) with check (has_role(org_id, '{owner,manager}'));

-- Staff list: owners/managers manage; each person sees their own rows.
create policy staff_self on staff for select using (user_id = auth.uid() or has_role(org_id, '{owner,manager}'));
create policy staff_mng  on staff for all    using (has_role(org_id, '{owner}')) with check (has_role(org_id, '{owner}'));

-- Members: a member sees only themself; staff see their org.
create policy members_self  on members for select using (user_id = auth.uid());
create policy members_staff on members for select using (is_staff(org_id));
create policy members_write on members for insert with check (has_role(org_id, '{owner,manager,sales,reception}'));
create policy members_edit  on members for update using (has_role(org_id, '{owner,manager,sales,reception}'));

-- QR secrets: only the member's own device can read its secret. No staff policy on purpose.
create policy secrets_self on member_secrets for select using (member_id in (select id from members where user_id = auth.uid()));

-- Subscriptions & payments: member reads own; front desk and sales create; only owner/manager change or delete.
create policy subs_self    on subscriptions for select using (member_id in (select id from members where user_id = auth.uid()));
create policy subs_staff   on subscriptions for select using (is_staff(org_id));
create policy subs_create  on subscriptions for insert with check (has_role(org_id, '{owner,manager,sales,reception}'));
create policy subs_change  on subscriptions for update using (has_role(org_id, '{owner,manager}'));
create policy pay_self     on payments for select using (member_id in (select id from members where user_id = auth.uid()));
create policy pay_staff    on payments for select using (has_role(org_id, '{owner,manager,sales,reception}'));
create policy pay_create   on payments for insert with check (has_role(org_id, '{owner,manager,sales,reception}'));
create policy pay_change   on payments for update using (has_role(org_id, '{owner,manager}'));

-- Check-ins: members read their own; staff read their org. Inserts only through check_in() below.
create policy chk_self  on checkins for select using (member_id in (select id from members where user_id = auth.uid()));
create policy chk_staff on checkins for select using (is_staff(org_id));

-- Bookings: members manage their own; staff read all.
create policy book_self   on bookings for all    using (member_id = my_member_id(org_id)) with check (member_id = my_member_id(org_id));
create policy book_staff  on bookings for select using (is_staff(org_id));

-- Leads: sales, reception and managers.
create policy leads_rw on leads for all using (has_role(org_id, '{owner,manager,sales,reception}')) with check (has_role(org_id, '{owner,manager,sales,reception}'));

-- Invitations: the inviting member and sales staff.
create policy inv_self  on invitations for all    using (member_id = my_member_id(org_id)) with check (member_id = my_member_id(org_id));
create policy inv_staff on invitations for select using (has_role(org_id, '{owner,manager,sales,reception}'));

-- Churn scores and audit: management only.
create policy scores_read on member_scores for select using (has_role(org_id, '{owner,manager,sales}'));
create policy audit_read  on audit_log     for select using (has_role(org_id, '{owner}'));

-- ───────────────────────── Check-in RPC ─────────────────────────
-- QR payload from the app: "<member_id>.<window>.<hmac>", window = floor(epoch/30).
-- Accepts the current window and one either side (clock drift). Called by reception or turnstile bridge.
create or replace function check_in(p_branch uuid, p_payload text)
returns table (allowed boolean, reason text, member_id uuid, full_name text, ends_on date)
language plpgsql security definer set search_path = public, extensions as $$  -- Supabase keeps pgcrypto in "extensions"
declare
  v_org uuid; v_member uuid; v_window bigint; v_sig text; v_secret bytea;
  v_now_window bigint := floor(extract(epoch from now()) / 30);
  v_sub subscriptions%rowtype; v_name text; v_ok boolean := false; v_reason text;
begin
  select org_id into v_org from branches where id = p_branch;
  if v_org is null or not has_role(v_org, '{owner,manager,reception}') then
    raise exception 'not allowed';
  end if;

  begin
    v_member := split_part(p_payload, '.', 1)::uuid;
    v_window := split_part(p_payload, '.', 2)::bigint;
    v_sig    := split_part(p_payload, '.', 3);
  exception when others then
    return query select false, 'كود غير صالح', null::uuid, null::text, null::date; return;
  end;

  select s.qr_secret, m.full_name into v_secret, v_name
  from member_secrets s join members m on m.id = s.member_id
  where s.member_id = v_member and m.org_id = v_org;

  if v_secret is null
     or abs(v_window - v_now_window) > 1
     or encode(hmac(convert_to(v_member::text || '.' || v_window::text, 'UTF8'), v_secret, 'sha256'), 'hex') <> v_sig then
    v_reason := 'كود غير صالح أو منتهي';
  else
    select * into v_sub from subscriptions
    where subscriptions.member_id = v_member and subscriptions.status in ('active', 'frozen')
    order by subscriptions.ends_on desc limit 1;

    if v_sub.id is null or v_sub.ends_on < (now() at time zone 'Africa/Cairo')::date then
      v_reason := 'الاشتراك منتهي';
    elsif v_sub.status = 'frozen' then
      v_reason := 'الاشتراك متجمد';
    elsif exists (select 1 from payments p where p.subscription_id = v_sub.id and p.status = 'pending') then
      v_reason := 'عليه مديونية';
    else
      v_ok := true;
    end if;
  end if;

  if v_secret is null then
    -- Unknown member: nothing to log against a member row.
    return query select false, v_reason, null::uuid, null::text, null::date; return;
  end if;

  insert into checkins (org_id, branch_id, member_id, source, allowed, reason)
  values (v_org, p_branch, v_member, 'qr_app', v_ok, v_reason);

  return query select v_ok, v_reason, v_member, v_name, v_sub.ends_on;
end $$;

revoke all on function check_in(uuid, text) from public, anon;
grant execute on function check_in(uuid, text) to authenticated;
