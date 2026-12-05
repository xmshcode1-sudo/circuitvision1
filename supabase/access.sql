-- CircuitVision — الصلاحيات والاشتراكات ولوحة الأدمن والمساعدين وإخفاء الصفحات.
-- شغّله بعد schema.sql. قبل التشغيل غيّر OWNER_EMAIL_HERE إلى بريد المالك (أول حساب بهذا البريد يصير المالك).
-- مصدره سجل المهاجرات الفعلي 20261115090504 → 20261129033238 بالترتيب، وكل ما فيه قابل لإعادة التشغيل على قاعدة جديدة.
--
-- ملاحظة أمان: كل دوال admin_* و owner_* تتحقق من الصلاحية داخلها (is_staff / is_admin).
-- الترقية الأخيرة (lock_down_function_execute) تسحب EXECUTE من anon/public وتبقيه للمسجّلين فقط على ما تحتاجه الواجهة.

-- ===== 20261115090504 access_subscriptions_admin =====
create table if not exists public.app_admins (email text primary key);
alter table public.app_admins enable row level security;
insert into public.app_admins (email) values ('OWNER_EMAIL_HERE') on conflict do nothing;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_admins a join auth.users u on lower(u.email) = lower(a.email)
                 where u.id = auth.uid() and u.email_confirmed_at is not null);
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

alter table public.profiles add column if not exists blocked boolean not null default false;
revoke update on public.profiles from authenticated, anon;
grant update (display_name) on public.profiles to authenticated;

create or replace function public.is_blocked() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select blocked from public.profiles where id = auth.uid()), false);
$$;
revoke execute on function public.is_blocked() from public, anon;
grant execute on function public.is_blocked() to authenticated;

create policy "blocked users cannot post" on public.club_posts as restrictive for insert to authenticated with check (not public.is_blocked());
create policy "blocked users cannot comment" on public.club_comments as restrictive for insert to authenticated with check (not public.is_blocked());
create policy "blocked users cannot like" on public.club_likes as restrictive for insert to authenticated with check (not public.is_blocked());
create policy "blocked users cannot score" on public.challenge_scores as restrictive for insert to authenticated with check (not public.is_blocked());

create table if not exists public.courses (
  id text primary key,
  name_ar text not null,
  price_halalas integer not null default 999 check (price_halalas >= 100),
  is_paid boolean not null default true,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.courses enable row level security;
create policy "courses readable by everyone" on public.courses for select to anon, authenticated using (true);
create policy "admin edits courses" on public.courses for update to authenticated using (public.is_admin()) with check (public.is_admin());
insert into public.courses (id, name_ar, price_halalas, is_paid, sort) values
  ('circuits-1', 'الدوائر الكهربائية 1', 999, true, 1),
  ('logic-design', 'التصميم المنطقي (المعمل)', 999, true, 2),
  ('circuits-2', 'الدوائر الكهربائية 2', 999, false, 3),
  ('signals-systems', 'تحليل الإشارات والنظم', 999, false, 4)
on conflict (id) do nothing;

create table if not exists public.subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.courses(id),
  status text not null default 'active' check (status in ('active', 'canceled')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  source text not null check (source in ('moyasar', 'manual')),
  payment_id text unique,
  note text,
  created_by uuid,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index if not exists subscriptions_user_idx on public.subscriptions (user_id, course_id, ends_at);
alter table public.subscriptions enable row level security;
create policy "users read their own subscriptions" on public.subscriptions for select to authenticated using (auth.uid() = user_id);
create policy "admin reads subscriptions" on public.subscriptions for select to authenticated using (public.is_admin());

create table if not exists public.payments (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id text not null references public.courses(id),
  amount integer not null,
  currency text not null,
  status text not null,
  live boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists payments_user_idx on public.payments (user_id);
alter table public.payments enable row level security;
create policy "users read their own payments" on public.payments for select to authenticated using (auth.uid() = user_id);
create policy "admin reads payments" on public.payments for select to authenticated using (public.is_admin());

create table if not exists public.announcements (
  id bigint generated always as identity primary key,
  body text not null check (char_length(body) between 1 and 500),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.announcements enable row level security;
create policy "announcements readable by signed-in users" on public.announcements for select to authenticated using (active or public.is_admin());
create policy "admin writes announcements" on public.announcements for insert to authenticated with check (public.is_admin());
create policy "admin updates announcements" on public.announcements for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin deletes announcements" on public.announcements for delete to authenticated using (public.is_admin());

create or replace function public.my_access() returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'admin', public.is_admin(),
    'blocked', public.is_blocked(),
    'subs', coalesce((select jsonb_agg(jsonb_build_object('course_id', x.course_id, 'ends_at', x.ends_at))
                      from (select course_id, max(ends_at) ends_at from public.subscriptions
                            where user_id = auth.uid() and status = 'active' and starts_at <= now() and ends_at > now() group by course_id) x), '[]'::jsonb),
    'courses', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name_ar', name_ar, 'price_halalas', price_halalas, 'is_paid', is_paid) order by sort) from public.courses), '[]'::jsonb),
    'announcements', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'body', body) order by created_at desc) from public.announcements where active), '[]'::jsonb)
  ) where auth.uid() is not null;
$$;
revoke execute on function public.my_access() from public, anon;
grant execute on function public.my_access() to authenticated;

create or replace function public.has_access(p_user uuid, p_course text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.courses c where c.id = p_course and not c.is_paid)
      or exists (select 1 from public.subscriptions s where s.user_id = p_user and s.course_id = p_course and s.status = 'active' and s.starts_at <= now() and s.ends_at > now())
      or exists (select 1 from public.app_admins a join auth.users u on lower(u.email) = lower(a.email) where u.id = p_user and u.email_confirmed_at is not null);
$$;
revoke execute on function public.has_access(uuid, text) from public, anon, authenticated;
grant execute on function public.has_access(uuid, text) to service_role;

create or replace function public.record_payment(p_payment text, p_user uuid, p_course text, p_amount integer, p_currency text, p_live boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_start timestamptz; v_end timestamptz;
begin
  if exists (select 1 from public.payments where id = p_payment) then
    select ends_at into v_end from public.subscriptions where payment_id = p_payment;
    return jsonb_build_object('ok', true, 'already', true, 'ends_at', v_end);
  end if;
  insert into public.payments (id, user_id, course_id, amount, currency, status, live) values (p_payment, p_user, p_course, p_amount, p_currency, 'paid', p_live);
  select greatest(now(), coalesce(max(ends_at), now())) into v_start from public.subscriptions
    where user_id = p_user and course_id = p_course and status = 'active' and ends_at > now();
  v_end := v_start + interval '1 month';
  insert into public.subscriptions (user_id, course_id, starts_at, ends_at, source, payment_id)
    values (p_user, p_course, now(), v_end, 'moyasar', p_payment);
  return jsonb_build_object('ok', true, 'already', false, 'ends_at', v_end);
end $$;
revoke execute on function public.record_payment(text, uuid, text, integer, text, boolean) from public, anon, authenticated;
grant execute on function public.record_payment(text, uuid, text, integer, text, boolean) to service_role;

-- ===== 20261115095302 account_approval =====
-- every new account waits for the admin to accept or reject it
alter table public.profiles add column if not exists approval text not null default 'pending' check (approval in ('pending', 'approved', 'rejected'));
alter table public.profiles add column if not exists decided_at timestamptz;

-- the admin is pinned to the first account created with the admin e-mail (filled by the sign-up trigger)
alter table public.app_admins add column if not exists user_id uuid unique references auth.users(id) on delete set null;

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.app_admins a where a.user_id = auth.uid());
$$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare v_admin boolean;
begin
  update public.app_admins set user_id = new.id where lower(email) = lower(new.email) and user_id is null;
  v_admin := found;
  insert into public.profiles (id, display_name, approval, decided_at)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)),
          case when v_admin then 'approved' else 'pending' end, case when v_admin then now() end);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.is_blocked() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select blocked or approval <> 'approved' from public.profiles where id = auth.uid()), true) and not public.is_admin();
$$;

create or replace function public.admin_set_approval(p_user uuid, p_approval text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not admin'; end if;
  if p_approval not in ('pending', 'approved', 'rejected') then raise exception 'bad value'; end if;
  if p_user = auth.uid() then raise exception 'cannot change yourself'; end if;
  update public.profiles set approval = p_approval, decided_at = now() where id = p_user;
end $$;
revoke execute on function public.admin_set_approval(uuid, text) from public, anon;
grant execute on function public.admin_set_approval(uuid, text) to authenticated;

-- ===== 20261115100840 student_survey =====
create table if not exists public.survey_responses (
  id bigint generated always as identity primary key,
  survey text not null default 'circuits-2026' check (char_length(survey) <= 40),
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 16000),
  created_at timestamptz not null default now()
);
alter table public.survey_responses enable row level security;
create policy "anyone submits a survey" on public.survey_responses for insert to anon, authenticated with check (true);
create policy "admin reads surveys" on public.survey_responses for select to authenticated using (public.is_admin());
create policy "admin deletes surveys" on public.survey_responses for delete to authenticated using (public.is_admin());
revoke update on public.survey_responses from anon, authenticated;

-- ===== 20261115233312 site_pages_visibility =====
create table if not exists public.site_pages (
  page text primary key,
  hidden boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.site_pages enable row level security;
drop policy if exists "site_pages read" on public.site_pages;
create policy "site_pages read" on public.site_pages for select to anon, authenticated using (true);
-- 20261125053159 site_pages_more_pages: القائمة النهائية للصفحات المسموحة
alter table public.site_pages drop constraint if exists site_pages_page_check;
alter table public.site_pages add constraint site_pages_page_check check (page = any (array['lesson.html','practice.html','matlab.html','lab.html','lab2.html','logic.html','tutor.html','bank.html','realworld.html','challenges.html','academy.html','club.html','portfolio.html','notebook.html']));

insert into public.site_pages(page, hidden) values
  ('challenges.html', true), ('academy.html', true), ('portfolio.html', true), ('notebook.html', true), ('club.html', true)
on conflict (page) do update set hidden = excluded.hidden, updated_at = now();

-- ===== 20261125053839 admin_assistants =====
create table if not exists public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  perms text[] not null default '{}',
  added_at timestamptz not null default now(),
  added_by uuid
);
alter table public.staff enable row level security;
revoke all on public.staff from anon, authenticated;

-- is_admin() stays "the owner" (app_admins). Assistants are checked with staff_can().
create or replace function public.is_staff() returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.is_admin() or exists (select 1 from public.staff s where s.user_id = auth.uid());
$$;
create or replace function public.staff_can(p text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.is_admin() or exists (select 1 from public.staff s where s.user_id = auth.uid() and p = any(s.perms));
$$;
create or replace function public.is_staff_user(p_user uuid) returns boolean language sql stable security definer set search_path to 'public' as $$
  select exists (select 1 from public.app_admins a where a.user_id = p_user) or exists (select 1 from public.staff s where s.user_id = p_user);
$$;

create or replace function public.my_access() returns jsonb language sql stable security definer set search_path to 'public' as $$
  select jsonb_build_object(
    'admin', public.is_staff(),
    'owner', public.is_admin(),
    'perms', case when public.is_admin() then '["stats","users","subs","ann","pages"]'::jsonb
                  else coalesce((select to_jsonb(perms) from public.staff where user_id = auth.uid()), '[]'::jsonb) end,
    'blocked', coalesce((select blocked from public.profiles where id = auth.uid()), false) and not public.is_staff(),
    'approval', case when public.is_staff() then 'approved' else coalesce((select approval from public.profiles where id = auth.uid()), 'pending') end,
    'subs', coalesce((select jsonb_agg(jsonb_build_object('course_id', x.course_id, 'ends_at', x.ends_at))
                      from (select course_id, max(ends_at) ends_at from public.subscriptions
                            where user_id = auth.uid() and status = 'active' and starts_at <= now() and ends_at > now() group by course_id) x), '[]'::jsonb),
    'courses', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'name_ar', name_ar, 'price_halalas', price_halalas, 'is_paid', is_paid) order by sort) from public.courses), '[]'::jsonb),
    'announcements', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'body', body) order by created_at desc) from public.announcements where active), '[]'::jsonb),
    'hidden_pages', coalesce((select jsonb_agg(page order by page) from public.site_pages where hidden), '[]'::jsonb)
  ) where auth.uid() is not null;
$$;

create or replace function public.has_access(p_user uuid, p_course text) returns boolean language sql stable security definer set search_path to 'public' as $$
  select public.is_staff_user(p_user)
      or (exists (select 1 from public.profiles p where p.id = p_user and p.approval = 'approved' and not p.blocked)
          and (exists (select 1 from public.courses c where c.id = p_course and not c.is_paid)
               or exists (select 1 from public.subscriptions s where s.user_id = p_user and s.course_id = p_course and s.status = 'active' and s.starts_at <= now() and s.ends_at > now())));
$$;

-- ===== 20261125054108 admin_assistants_full (+ 20261125052511 admin_stats_activity) =====
-- Assistants (staff) have the owner's powers, except: they cannot act on the owner or another assistant, and only the owner adds or removes assistants.
alter table public.staff alter column perms set default '{stats,users,subs,ann,pages}';

create or replace function public.admin_stats() returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  return jsonb_build_object(
    'users', (select count(*) from auth.users),
    'pending', (select count(*) from public.profiles p where p.approval = 'pending' and not exists (select 1 from public.app_admins a where a.user_id = p.id)),
    'approved', (select count(*) from public.profiles where approval = 'approved'),
    'new_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'active_7d', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'active_30d', (select count(*) from auth.users where last_sign_in_at > now() - interval '30 days'),
    'unconfirmed', (select count(*) from auth.users where email_confirmed_at is null),
    'signups_weekly', (select coalesce(jsonb_agg(jsonb_build_object('wk', w.wk, 'n', (select count(*) from auth.users u where u.created_at >= w.wk and u.created_at < w.wk + interval '7 days')) order by w.wk), '[]'::jsonb)
                       from (select generate_series(date_trunc('week', now()) - interval '7 weeks', date_trunc('week', now()), interval '1 week') wk) w),
    'blocked', (select count(*) from public.profiles where blocked),
    'active_subs', (select count(distinct (user_id, course_id)) from public.subscriptions where status = 'active' and starts_at <= now() and ends_at > now()),
    'by_course', coalesce((select jsonb_object_agg(course_id, n) from (select course_id, count(distinct user_id) n from public.subscriptions
                   where status = 'active' and starts_at <= now() and ends_at > now() group by course_id) x), '{}'::jsonb),
    'revenue_halalas', (select coalesce(sum(amount), 0) from public.payments where status = 'paid' and live),
    'test_revenue_halalas', (select coalesce(sum(amount), 0) from public.payments where status = 'paid' and not live),
    'revenue_30d_halalas', (select coalesce(sum(amount), 0) from public.payments where status = 'paid' and live and created_at > now() - interval '30 days'),
    'payments', (select count(*) from public.payments)
  );
end $function$;

drop function if exists public.admin_users(text);
create function public.admin_users(p_q text default ''::text)
 returns table(id uuid, email text, display_name text, created_at timestamptz, last_sign_in_at timestamptz, confirmed boolean, blocked boolean, approval text, subs jsonb)
 language plpgsql stable security definer set search_path to 'public' as $function$
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  return query
    select u.id, u.email::text, p.display_name, u.created_at, u.last_sign_in_at, u.email_confirmed_at is not null, coalesce(p.blocked, false),
      case when public.is_staff_user(u.id) then 'approved' else coalesce(p.approval, 'pending') end,
      coalesce((select jsonb_agg(jsonb_build_object('id', s.id, 'course_id', s.course_id, 'ends_at', s.ends_at, 'source', s.source, 'status', s.status) order by s.ends_at desc)
                from public.subscriptions s where s.user_id = u.id and s.status = 'active' and s.ends_at > now()), '[]'::jsonb)
    from auth.users u left join public.profiles p on p.id = u.id
    where p_q = '' or u.email ilike '%' || p_q || '%' or p.display_name ilike '%' || p_q || '%'
    order by (coalesce(p.approval, 'pending') = 'pending') desc, u.created_at desc limit 300;
end $function$;

create or replace function public.admin_set_approval(p_user uuid, p_approval text) returns void
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  if p_approval not in ('pending', 'approved', 'rejected') then raise exception 'bad value'; end if;
  if p_user = auth.uid() then raise exception 'cannot change yourself'; end if;
  if public.is_staff_user(p_user) then raise exception 'staff account'; end if;
  update public.profiles set approval = p_approval, decided_at = now() where id = p_user;
end $$;

create or replace function public.admin_set_blocked(p_user uuid, p_blocked boolean) returns void
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  if p_user = auth.uid() then raise exception 'cannot block yourself'; end if;
  if public.is_staff_user(p_user) then raise exception 'staff account'; end if;
  update public.profiles set blocked = p_blocked where id = p_user;
end $$;

create or replace function public.admin_grant(p_user uuid, p_course text, p_days integer, p_note text default null) returns timestamptz
 language plpgsql security definer set search_path to 'public' as $$
declare v_start timestamptz; v_end timestamptz;
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  if p_days < 1 or p_days > 3660 then raise exception 'days out of range'; end if;
  select greatest(now(), coalesce(max(ends_at), now())) into v_start from public.subscriptions
    where user_id = p_user and course_id = p_course and status = 'active' and ends_at > now();
  v_end := v_start + make_interval(days => p_days);
  insert into public.subscriptions (user_id, course_id, starts_at, ends_at, source, note, created_by)
    values (p_user, p_course, now(), v_end, 'manual', nullif(trim(p_note), ''), auth.uid());
  return v_end;
end $$;

create or replace function public.admin_revoke(p_user uuid, p_course text) returns integer
 language plpgsql security definer set search_path to 'public' as $$
declare n integer;
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  update public.subscriptions set status = 'canceled' where user_id = p_user and course_id = p_course and status = 'active' and ends_at > now();
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.admin_set_page(p_page text, p_hidden boolean) returns void
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  insert into public.site_pages(page, hidden, updated_at) values (p_page, p_hidden, now())
  on conflict (page) do update set hidden = excluded.hidden, updated_at = now();
end $$;

-- the owner makes an account an assistant, or takes it back
create or replace function public.owner_set_staff(p_user uuid, p_on boolean) returns void
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'owner only'; end if;
  if p_user = auth.uid() then raise exception 'cannot change yourself'; end if;
  if exists (select 1 from public.app_admins a where a.user_id = p_user) then raise exception 'owner account'; end if;
  if p_on then
    insert into public.staff(user_id, added_by) values (p_user, auth.uid()) on conflict (user_id) do nothing;
    update public.profiles set approval = 'approved', blocked = false, decided_at = coalesce(decided_at, now()) where id = p_user;
  else
    delete from public.staff where user_id = p_user;
  end if;
end $$;

create or replace function public.staff_list() returns jsonb
 language sql stable security definer set search_path to 'public' as $$
  select case when public.is_staff() then jsonb_build_object(
    'owners', coalesce((select jsonb_agg(user_id) from public.app_admins where user_id is not null), '[]'::jsonb),
    'staff', coalesce((select jsonb_agg(user_id) from public.staff), '[]'::jsonb)) end;
$$;

alter policy "announcements readable by signed-in users" on public.announcements using (active or public.is_staff());
alter policy "admin writes announcements" on public.announcements with check (public.is_staff());
alter policy "admin updates announcements" on public.announcements using (public.is_staff()) with check (public.is_staff());
alter policy "admin deletes announcements" on public.announcements using (public.is_staff());
alter policy "admin reads subscriptions" on public.subscriptions using (public.is_staff());
alter policy "admin edits courses" on public.courses using (public.is_staff()) with check (public.is_staff());
alter policy "admin reads payments" on public.payments using (public.is_staff());

-- ===== 20261129033238 lock_down_function_execute =====
-- كل الدوال تتحقق من الصلاحية داخلها؛ هنا نغلق الاستدعاء من الـ API لمن لا يحتاجه.
revoke execute on all functions in schema public from public, anon;

-- مستخدمة داخلياً فقط (سياسات RLS تستخدم is_staff/is_admin/is_blocked فقط)
revoke execute on function public.is_staff_user(uuid) from authenticated;
revoke execute on function public.staff_can(text) from authenticated;

-- ما تُنشأ دوال مستقبلاً قابلة للاستدعاء من anon/public تلقائياً
alter default privileges in schema public revoke execute on functions from public, anon;

-- الدوال التي تحتاجها الواجهة للمسجّلين فقط
grant execute on function public.my_access() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_blocked() to authenticated;
grant execute on function public.staff_list() to authenticated;
grant execute on function public.owner_set_staff(uuid, boolean) to authenticated;
grant execute on function public.admin_grant(uuid, text, integer, text) to authenticated;
grant execute on function public.admin_revoke(uuid, text) to authenticated;
grant execute on function public.admin_set_approval(uuid, text) to authenticated;
grant execute on function public.admin_set_blocked(uuid, boolean) to authenticated;
grant execute on function public.admin_set_page(text, boolean) to authenticated;
grant execute on function public.admin_stats() to authenticated;
grant execute on function public.admin_users(text) to authenticated;

-- ===== videos_bucket (20261129) =====
-- حاوية عامة لفيديوهات الدروس (حد 50MB للملف في الخطة المجانية). الرفع بـ tools/upload-videos.mjs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('videos', 'videos', true, 52428800, array['video/mp4'])
on conflict (id) do update set public = true, file_size_limit = 52428800, allowed_mime_types = array['video/mp4'];

-- ===== exams_suggestions_activity (20261203) =====
-- exam_results (students write/read their own), suggestions (students write; ONLY the owner reads), presence + user_hours (cv_ping),
-- events (video views, cv_event), owner_dashboard() and owner_suggestions() (owner only, not assistants).
-- Applied to the project through the Supabase migration "exams_suggestions_activity"; see that migration for the full SQL.

-- site_pages_all_sections: any section can be hidden from the admin panel (page file name, or 'group' for the members group link)
alter table public.site_pages drop constraint if exists site_pages_page_check;
alter table public.site_pages add constraint site_pages_page_check check (page ~ '^[a-z0-9][a-z0-9_-]*(\.html)?$' and length(page) <= 40);

-- ===== require_approval_switch (20261205) =====
-- OWNER-ONLY switch: must every NEW account wait for the admin to accept it? On (default) = as before ("wait for approval").
-- Off = new accounts are accepted on sign-up. Accounts already waiting stay as they are (accept them from the panel).
-- Replaces the short-lived "staff_can_approve" switch (dropped here; admin_set_approval is back to is_staff()).
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
delete from public.app_settings where key = 'staff_can_approve';

create or replace function public.admin_set_approval(p_user uuid, p_approval text) returns void
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_staff() then raise exception 'not admin'; end if;
  if p_approval not in ('pending', 'approved', 'rejected') then raise exception 'bad value'; end if;
  if p_user = auth.uid() then raise exception 'cannot change yourself'; end if;
  if public.is_staff_user(p_user) then raise exception 'staff account'; end if;
  update public.profiles set approval = p_approval, decided_at = now() where id = p_user;
end $$;
drop function if exists public.staff_can_approve();
drop function if exists public.owner_set_staff_approval(boolean);

create or replace function public.approval_required() returns boolean language sql stable security definer set search_path to 'public' as $$
  select coalesce((select value = 'true'::jsonb from public.app_settings where key = 'require_approval'), true);
$$;

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare v_admin boolean;
begin
  update public.app_admins set user_id = new.id where lower(email) = lower(new.email) and user_id is null;
  v_admin := found;
  insert into public.profiles (id, display_name, approval, decided_at)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)),
          case when v_admin or not public.approval_required() then 'approved' else 'pending' end,
          case when v_admin or not public.approval_required() then now() end);
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.approval_policy() returns jsonb
 language sql stable security definer set search_path to 'public' as $$
  select case when public.is_staff() then jsonb_build_object('require_approval', public.approval_required()) end;
$$;

create or replace function public.owner_set_require_approval(p_on boolean) returns void
 language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'owner only'; end if;
  insert into public.app_settings(key, value) values ('require_approval', to_jsonb(p_on))
  on conflict (key) do update set value = excluded.value, updated_at = now();
end $$;

revoke execute on function public.approval_required() from public, anon, authenticated;
revoke execute on function public.approval_policy() from public, anon;
revoke execute on function public.owner_set_require_approval(boolean) from public, anon;
grant execute on function public.approval_policy() to authenticated;
grant execute on function public.owner_set_require_approval(boolean) to authenticated;
grant execute on function public.admin_set_approval(uuid, text) to authenticated;

-- ===== welcome_email_trigger (20261205) =====
-- Every new account triggers the Edge Function supabase/functions/welcome-email (pg_net, async: never blocks a sign-up).
-- The function stays silent until the secrets RESEND_API_KEY and WELCOME_FROM are set. Existing accounts are marked as already sent.
alter table public.profiles add column if not exists welcome_sent_at timestamptz;
update public.profiles set welcome_sent_at = coalesce(welcome_sent_at, now());
create extension if not exists pg_net with schema extensions;
create or replace function public.send_welcome_email() returns trigger language plpgsql security definer set search_path = public as $$
begin
  begin
    perform net.http_post(
      url := 'https://lftrvtaopymlqgdcsjdv.supabase.co/functions/v1/welcome-email',
      body := jsonb_build_object('id', new.id),
      headers := jsonb_build_object('Content-Type', 'application/json')
    );
  exception when others then
    null; -- a failed welcome e-mail must never block a sign-up
  end;
  return new;
end $$;
revoke execute on function public.send_welcome_email() from public, anon, authenticated;
drop trigger if exists on_profile_welcome_email on public.profiles;
create trigger on_profile_welcome_email after insert on public.profiles for each row execute function public.send_welcome_email();
