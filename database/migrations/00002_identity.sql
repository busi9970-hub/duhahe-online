-- =============================================================================
-- DUHAHE.ONLINE — Migration 00002
-- Identity: profiles, user_roles, addresses
-- =============================================================================
-- Destructive: NO
-- Re-runnable: YES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- profiles — one row per auth.users row, created by the on_auth_user_created
-- trigger in 00001. Contains no role information: roles live in user_roles.
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  full_name   text check (full_name is null or char_length(full_name) between 1 and 120),
  phone       text check (phone is null or phone ~ '^\+?[0-9 ()-]{6,20}$'),
  avatar_url  text,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is
  'Public-facing profile data for each authenticated user. No roles stored here.';

create index if not exists profiles_full_name_idx
  on public.profiles using gin (full_name gin_trgm_ops);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- user_roles — the ONLY source of truth for authorization.
-- A user may hold several roles (e.g. SELLER + ADMIN), hence the composite key.
-- Insertion is restricted to administrators and the service role (RLS in 00006),
-- which is what prevents privilege escalation.
-- -----------------------------------------------------------------------------
create table if not exists public.user_roles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  role        public.user_role not null,
  granted_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),

  constraint user_roles_unique unique (user_id, role)
);

create index if not exists user_roles_user_id_idx on public.user_roles (user_id);
create index if not exists user_roles_role_idx     on public.user_roles (role);

-- -----------------------------------------------------------------------------
-- addresses — reusable customer shipping addresses.
-- Orders store their own immutable snapshot so later edits cannot rewrite history.
-- -----------------------------------------------------------------------------
create table if not exists public.addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  label       text not null default 'Home' check (char_length(label) between 1 and 40),
  line1       text not null check (char_length(line1) between 1 and 200),
  line2       text check (line2 is null or char_length(line2) <= 200),
  city        text not null check (char_length(city) between 1 and 100),
  region      text check (region is null or char_length(region) <= 100),
  postal_code text check (postal_code is null or char_length(postal_code) <= 20),
  country     text not null check (char_length(country) = 2),   -- ISO-3166-1 alpha-2
  phone       text check (phone is null or phone ~ '^\+?[0-9 ()-]{6,20}$'),
  is_default  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists addresses_user_id_idx on public.addresses (user_id);

-- At most one default address per user.
create unique index if not exists addresses_one_default_per_user
  on public.addresses (user_id) where is_default;

create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();
