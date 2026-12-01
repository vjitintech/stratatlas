-- StratAtlas database schema (applied to Supabase project efqcnzdhhruehuqmmbzk, Mumbai)

create extension if not exists pgcrypto;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text default '',
  headline text default '',
  location text default '',
  bio text default '',
  skills text[] default '{}',
  is_admin boolean not null default false,
  updated_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- create a profile row automatically for every new user
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name) values (new.id, split_part(coalesce(new.email,''), '@', 1))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- blog ----------
create table if not exists public.blog (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) <= 200),
  body text not null default '',
  tags text[] not null default '{}',
  published_at timestamptz not null default now(),
  author uuid references auth.users(id) on delete set null default auth.uid()
);

-- ---------- jobs ----------
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null, company text not null, location text not null,
  type text, mode text, category text, experience text, salary text,
  description text not null default '', apply text default '',
  posted_at timestamptz not null default now()
);

-- ---------- forum ----------
create table if not exists public.forum (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) <= 200),
  topic text default 'General',
  body text not null default '' check (char_length(body) <= 8000),
  author uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  pinned boolean not null default false,
  locked boolean not null default false
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.forum(id) on delete cascade,
  body text not null check (char_length(body) <= 4000),
  author uuid not null references auth.users(id) on delete cascade default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists comments_thread_idx on public.comments(thread_id, created_at);

create or replace function public.bump_thread() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.forum set last_at = now() where id = new.thread_id;
  return new;
end $$;
drop trigger if exists comments_bump on public.comments;
create trigger comments_bump after insert on public.comments
  for each row execute function public.bump_thread();

-- ---------- marketplace ----------
-- status: awaiting_payment -> paid -> pending (fields uploaded) -> published -> expired
--         or rejected / removed
create table if not exists public.ad_submissions (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('standard','pinned')),
  amount integer not null,                       -- rupees
  status text not null default 'awaiting_payment'
    check (status in ('awaiting_payment','paid','pending','published','rejected','expired','removed')),
  fields jsonb not null default '{}'::jsonb,       -- title, description, country, state, city, postal ...
  razorpay_order_id text unique,
  razorpay_payment_id text,
  paid_at timestamptz,
  submitted_at timestamptz,
  published_at timestamptz,
  expires_at timestamptz,
  reason text,
  created_at timestamptz not null default now()
);
create index if not exists ads_live_idx on public.ad_submissions(status, expires_at);
create index if not exists ads_owner_idx on public.ad_submissions(owner);
create index if not exists blog_author_idx on public.blog(author);
create index if not exists forum_author_idx on public.forum(author);
create index if not exists comments_author_idx on public.comments(author);

-- ---------- row level security ----------
alter table public.profiles enable row level security;
alter table public.blog enable row level security;
alter table public.jobs enable row level security;
alter table public.forum enable row level security;
alter table public.comments enable row level security;
alter table public.ad_submissions enable row level security;

create policy p_read on public.profiles for select using (true);
create policy p_own on public.profiles for update using (id = (select auth.uid()) or public.is_admin()) with check (id = (select auth.uid()) or public.is_admin());
create policy p_ins on public.profiles for insert with check (id = (select auth.uid()));
revoke update on public.profiles from authenticated;
grant update (name, headline, location, bio, skills, updated_at) on public.profiles to authenticated;
revoke insert on public.profiles from authenticated;
grant insert (id, name, headline, location, bio, skills, updated_at) on public.profiles to authenticated;

create policy b_read on public.blog for select using (true);
create policy b_ins on public.blog for insert with check (public.is_admin());
create policy b_upd on public.blog for update using (public.is_admin()) with check (public.is_admin());
create policy b_del on public.blog for delete using (public.is_admin());
create policy j_read on public.jobs for select using (true);
create policy j_ins on public.jobs for insert with check (public.is_admin());
create policy j_upd on public.jobs for update using (public.is_admin()) with check (public.is_admin());
create policy j_del on public.jobs for delete using (public.is_admin());

create policy f_read on public.forum for select using (true);
create policy f_ins on public.forum for insert to authenticated with check (author = (select auth.uid()) and pinned = false and locked = false);
create policy f_upd on public.forum for update using (public.is_admin()) with check (public.is_admin());
create policy f_del on public.forum for delete using (author = (select auth.uid()) or public.is_admin());

create policy c_read on public.comments for select using (true);
create policy c_ins on public.comments for insert to authenticated
  with check (author = (select auth.uid()) and not exists (select 1 from public.forum f where f.id = thread_id and f.locked));
create policy c_del on public.comments for delete using (author = (select auth.uid()) or public.is_admin());

-- ads: public sees live ads; owners see their own; admins see all. Rows are created and marked paid
-- only by the server (service role) after Razorpay confirms payment.
create policy a_read on public.ad_submissions for select using (
  (status = 'published' and expires_at > now()) or owner = (select auth.uid()) or public.is_admin());
create policy a_upd on public.ad_submissions for update
  using ((owner = (select auth.uid()) and status = 'paid') or public.is_admin())
  with check ((owner = (select auth.uid()) and status = 'pending') or public.is_admin());
create policy a_del on public.ad_submissions for delete using (public.is_admin());
revoke insert, update, delete on public.ad_submissions from anon;
revoke insert on public.ad_submissions from authenticated;
revoke update on public.ad_submissions from authenticated;
grant update (fields, status, submitted_at, published_at, expires_at, reason) on public.ad_submissions to authenticated;

-- ---------- realtime ----------
do $$ begin
  begin alter publication supabase_realtime add table public.blog; exception when others then null; end;
  begin alter publication supabase_realtime add table public.jobs; exception when others then null; end;
  begin alter publication supabase_realtime add table public.forum; exception when others then null; end;
  begin alter publication supabase_realtime add table public.comments; exception when others then null; end;
  begin alter publication supabase_realtime add table public.ad_submissions; exception when others then null; end;
  begin alter publication supabase_realtime add table public.profiles; exception when others then null; end;
end $$;

-- ---------- 72-hour expiry ----------
create or replace function public.expire_ads() returns void
language sql security definer set search_path = public as $$
  update public.ad_submissions set status = 'expired'
  where status = 'published' and expires_at <= now();
$$;
create extension if not exists pg_cron;

-- ---------- hardening: keep helper functions out of the public API ----------
create schema if not exists private;
grant usage on schema private to anon, authenticated;
alter function public.is_admin() set schema private;
grant execute on function private.is_admin() to anon, authenticated;
alter function public.handle_new_user() set schema private;
alter function public.bump_thread() set schema private;
alter function public.expire_ads() set schema private;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.bump_thread() from public, anon, authenticated;
revoke execute on function private.expire_ads() from public, anon, authenticated;
select cron.schedule('stratatlas-expire-ads', '*/10 * * * *', 'select private.expire_ads()');
