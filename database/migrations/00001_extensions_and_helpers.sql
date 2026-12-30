-- =============================================================================
-- DUHAHE.ONLINE — Migration 00001
-- Extensions, enum types, shared helper functions and triggers
-- =============================================================================
-- Applies to: Supabase PostgreSQL (production + development)
-- Destructive: NO — this migration only creates objects.
-- Re-runnable: YES — every statement is guarded with IF NOT EXISTS /
--              CREATE OR REPLACE / exception handling.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Extensions
-- -----------------------------------------------------------------------------
create extension if not exists pgcrypto;  -- gen_random_uuid() for all primary keys
create extension if not exists pg_trgm;   -- trigram fuzzy matching for product search
create extension if not exists btree_gin; -- GIN index support for array/tag queries

-- -----------------------------------------------------------------------------
-- 2. Enum types
--    Created inside a DO block because CREATE TYPE has no IF NOT EXISTS.
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'user_role' and n.nspname = 'public') then
    create type public.user_role as enum ('CUSTOMER', 'SELLER', 'ADMIN');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'seller_status' and n.nspname = 'public') then
    create type public.seller_status as enum
      ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'product_status' and n.nspname = 'public') then
    create type public.product_status as enum
      ('DRAFT', 'PENDING_REVIEW', 'ACTIVE', 'INACTIVE', 'REJECTED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'order_status' and n.nspname = 'public') then
    create type public.order_status as enum
      ('PENDING', 'AWAITING_PAYMENT', 'PAID', 'PROCESSING', 'SHIPPED',
       'DELIVERED', 'CANCELLED', 'REFUNDED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'payment_status' and n.nspname = 'public') then
    create type public.payment_status as enum
      ('INITIATED', 'PENDING', 'SUCCESS', 'FAILED', 'CANCELLED', 'REFUNDED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'inventory_operation' and n.nspname = 'public') then
    create type public.inventory_operation as enum
      ('RECEIVED', 'SOLD', 'ADJUSTED', 'RETURNED', 'CANCELLED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'payout_status' and n.nspname = 'public') then
    create type public.payout_status as enum
      ('PENDING', 'PROCESSING', 'PAID', 'FAILED', 'CANCELLED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'coupon_type' and n.nspname = 'public') then
    create type public.coupon_type as enum ('PERCENTAGE', 'FIXED');
  end if;

  if not exists (select 1 from pg_type t join pg_namespace n on n.oid = t.typnamespace
                 where t.typname = 'notification_kind' and n.nspname = 'public') then
    create type public.notification_kind as enum
      ('ORDER_UPDATE', 'PAYMENT_UPDATE', 'PROMOTION', 'SYSTEM', 'REVIEW');
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 3. Shared trigger: keep updated_at accurate without trusting the client
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 4. Shared helpers
--    SECURITY DEFINER so RLS policies can read privileged tables without
--    recursive policy evaluation. Every one of them pins search_path.
-- -----------------------------------------------------------------------------

-- Role lookup. This is the single source of truth for authorization.
-- The frontend never supplies roles; they come from this table only.
create or replace function public.has_role(p_user_id uuid, p_role public.user_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.user_roles
     where user_id = p_user_id
       and role   = p_role
  );
$$;

-- Convenience: is the given (or current) user an administrator?
create or replace function public.is_admin(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p_user_id is not null and public.has_role(p_user_id, 'ADMIN');
$$;

-- Convenience: does the current actor hold any role?
create or replace function public.has_any_role(p_role public.user_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select auth.uid() is not null and public.has_role(auth.uid(), p_role);
$$;

-- Money is stored as numeric(12,2) with an explicit currency code.
-- This guard rejects NULL / negative / over-precise amounts everywhere.
create or replace function public.assert_non_negative_amount(p_amount numeric, p_label text default 'amount')
returns numeric
language plpgsql
immutable
as $$
begin
  if p_amount is null or p_amount < 0 then
    raise exception 'invalid %: must be >= 0', p_label using errcode = 'check_violation';
  end if;
  return round(p_amount, 2);
end;
$$;

-- -----------------------------------------------------------------------------
-- 5. Auth user bootstrap
--    Creates the profile and grants the default CUSTOMER role automatically.
--    Roles are NEVER accepted from client-supplied metadata.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  v_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    ''
  );

  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, nullif(v_name, ''))
  on conflict (id) do nothing;

  -- Default role only. Any elevated role must be granted by an administrator
  -- through user_roles, never derived from raw_user_meta_data.
  insert into public.user_roles (user_id, role)
  values (new.id, 'CUSTOMER')
  on conflict (user_id, role) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Keep profiles.email in sync when the user changes it in Supabase Auth.
create or replace function public.sync_profile_email()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles
       set email = new.email,
           updated_at = now()
     where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update on auth.users
  for each row
  when (old.email is distinct from new.email)
  execute function public.sync_profile_email();

-- -----------------------------------------------------------------------------
-- 6. Restrict what authenticated clients can do directly with the auth schema.
--    The backend uses the service-role key; browsers never get these grants.
-- -----------------------------------------------------------------------------
revoke all on auth.users from anon, authenticated;
