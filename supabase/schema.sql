-- =====================================================================
-- ASK DAD - DATABASE SETUP (Phase 0)
-- =====================================================================
-- How to use: open Supabase > SQL Editor > New query, paste ALL of this
-- file, press "Run". It is safe to run more than once.
--
-- Every table has Row Level Security (RLS) switched on. That means:
-- nobody can read or change a row unless a rule below says they can.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PROFILES: one row per person who signs up
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  language text not null default 'en',
  level text check (level in ('total_beginner', 'know_a_little', 'basic_stuff')),
  country text,
  city text,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Profiles: read own" on public.profiles;
create policy "Profiles: read own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "Profiles: insert own" on public.profiles;
create policy "Profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "Profiles: update own" on public.profiles;
create policy "Profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- When someone signs up, make their profile row automatically.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, language)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    coalesce(new.raw_user_meta_data ->> 'language', 'en')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- 2. HOME PROFILES: the person's home, boiler and car
-- ---------------------------------------------------------------------
create table if not exists public.home_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  property_type text check (property_type in ('flat', 'house')),
  country text,
  boiler_make text,
  boiler_model text,
  car_make text,
  car_model text,
  car_year int check (car_year is null or (car_year between 1950 and 2100)),
  updated_at timestamptz not null default now()
);

alter table public.home_profiles enable row level security;

drop policy if exists "Home: read own" on public.home_profiles;
create policy "Home: read own" on public.home_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "Home: insert own" on public.home_profiles;
create policy "Home: insert own" on public.home_profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists "Home: update own" on public.home_profiles;
create policy "Home: update own" on public.home_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Home: delete own" on public.home_profiles;
create policy "Home: delete own" on public.home_profiles
  for delete using (auth.uid() = user_id);

-- ---------------------------------------------------------------------
-- 3. CATEGORIES: the 8 big tiles. Everyone can read, nobody can edit
--    from the app (you edit them in the Supabase dashboard).
--    Category names for each language live in the app's language files.
-- ---------------------------------------------------------------------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  order_index int not null,
  icon_name text not null
);

alter table public.categories enable row level security;

drop policy if exists "Categories: anyone can read" on public.categories;
create policy "Categories: anyone can read" on public.categories
  for select using (true);

-- ---------------------------------------------------------------------
-- 4. GUIDES: empty for now. Phase 1 fills this.
-- ---------------------------------------------------------------------
create table if not exists public.guides (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category_id uuid not null references public.categories (id) on delete restrict,
  difficulty int check (difficulty between 1 and 5),
  time_mins int check (time_mins > 0),
  safety_rating text not null check (safety_rating in ('green', 'amber', 'red')),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists guides_category_idx on public.guides (category_id);

alter table public.guides enable row level security;

drop policy if exists "Guides: anyone can read published" on public.guides;
create policy "Guides: anyone can read published" on public.guides
  for select using (status = 'published');

-- ---------------------------------------------------------------------
-- 5. VOLUNTEER PROFILES: table only for now. The form comes in Phase 2.
-- ---------------------------------------------------------------------
create table if not exists public.volunteer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  categories text[] not null default '{}',
  skills text[] not null default '{}',
  languages text[] not null default '{}',
  city text,
  country text,
  available_now boolean not null default false,
  status text not null default 'pending' check (status in ('pending', 'active', 'paused', 'suspended')),
  verification_level text not null default 'handy' check (verification_level in ('handy', 'experienced', 'verified_pro')),
  points int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.volunteer_profiles enable row level security;

-- A volunteer can see their own row. They can create it (it always
-- starts as "pending" + "handy"), and change it, but they can never
-- approve themselves, upgrade themselves to verified_pro or give
-- themselves points. Only the admin (you, in the dashboard) can.
drop policy if exists "Volunteer: read own" on public.volunteer_profiles;
create policy "Volunteer: read own" on public.volunteer_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "Volunteer: insert own as pending" on public.volunteer_profiles;
create policy "Volunteer: insert own as pending" on public.volunteer_profiles
  for insert with check (
    auth.uid() = user_id
    and status = 'pending'
    and verification_level = 'handy'
    and points = 0
  );

drop policy if exists "Volunteer: update own" on public.volunteer_profiles;
create policy "Volunteer: update own" on public.volunteer_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Stop volunteers changing status, verification or points themselves.
create or replace function public.protect_volunteer_admin_fields()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'authenticated' then
    new.status := old.status;
    new.verification_level := old.verification_level;
    new.points := old.points;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_volunteer_admin_fields on public.volunteer_profiles;
create trigger protect_volunteer_admin_fields
  before update on public.volunteer_profiles
  for each row execute function public.protect_volunteer_admin_fields();
