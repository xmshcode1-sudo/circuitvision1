-- CircuitVision — الأساس: الحسابات، التقدّم، نادي Beyond Theory، التحديات.
-- شغّله أولاً في Supabase → SQL Editor، ثم access.sql.
-- مصدره سجل المهاجرات الفعلي: 20261112114649 + 20261112135910.

-- ===== 20261112114649 circuitvision_schema =====
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 2 and 40),
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "profiles are readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "users update their own profile" on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'), ''), split_part(new.email, '@', 1)));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
create policy "users read their own progress" on public.progress for select to authenticated using (auth.uid() = user_id);
create policy "users write their own progress" on public.progress for insert to authenticated with check (auth.uid() = user_id);
create policy "users update their own progress" on public.progress for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create table if not exists public.club_posts (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id text,
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
alter table public.club_posts enable row level security;
create policy "club posts readable by signed-in users" on public.club_posts for select to authenticated using (true);
create policy "users create their own posts" on public.club_posts for insert to authenticated with check (auth.uid() = user_id);
create policy "users delete their own posts" on public.club_posts for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.club_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.club_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);
alter table public.club_comments enable row level security;
create policy "comments readable by signed-in users" on public.club_comments for select to authenticated using (true);
create policy "users create their own comments" on public.club_comments for insert to authenticated with check (auth.uid() = user_id);
create policy "users delete their own comments" on public.club_comments for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.club_likes (
  post_id bigint not null references public.club_posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (post_id, user_id)
);
alter table public.club_likes enable row level security;
create policy "likes readable by signed-in users" on public.club_likes for select to authenticated using (true);
create policy "users like as themselves" on public.club_likes for insert to authenticated with check (auth.uid() = user_id);
create policy "users remove their own likes" on public.club_likes for delete to authenticated using (auth.uid() = user_id);

create table if not exists public.challenge_scores (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null check (mode in ('time', 'ten', 'daily')),
  level text not null check (level in ('dc', 'req', 'an', 'th', 'ac', 'pw', 'mix')),
  score int not null check (score between 0 and 1000),
  correct int not null check (correct >= 0),
  total int not null check (total between 0 and 100),
  day date not null default current_date,
  created_at timestamptz not null default now(),
  check ((mode = 'ten' and total <= 10 and score <= 100) or (mode = 'daily' and total <= 5 and score <= 50) or mode = 'time')
);
create unique index if not exists one_daily_per_user on public.challenge_scores (user_id, day) where mode = 'daily';
alter table public.challenge_scores enable row level security;
create policy "scores readable by signed-in users" on public.challenge_scores for select to authenticated using (true);
create policy "users submit their own scores" on public.challenge_scores for insert to authenticated with check (auth.uid() = user_id);

-- ===== 20261112135910 beyond_theory_reports_and_photos =====
alter table public.club_posts add column if not exists report text check (report is null or char_length(report) <= 8000);
alter table public.club_posts add column if not exists image_path text check (image_path is null or (char_length(image_path) <= 200 and image_path like user_id::text || '/%'));
create index if not exists club_posts_project_idx on public.club_posts (project_id, created_at desc);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('club', 'club', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "club photos readable by signed-in users" on storage.objects for select to authenticated using (bucket_id = 'club');
create policy "users upload club photos to their own folder" on storage.objects for insert to authenticated with check (bucket_id = 'club' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "users delete their own club photos" on storage.objects for delete to authenticated using (bucket_id = 'club' and (storage.foldername(name))[1] = auth.uid()::text);
