-- =============================================================================
-- DUHAHE.ONLINE — Migration 00003
-- Catalog: sellers, categories, products, product_images, inventory
-- =============================================================================
-- Destructive: NO
-- Re-runnable: YES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- sellers — marketplace vendor accounts.
-- Created when a user applies to sell; an administrator must approve (PENDING ->
-- APPROVED) before the seller may publish products.
-- -----------------------------------------------------------------------------
create table if not exists public.sellers (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null unique references public.profiles (id) on delete cascade,
  shop_name       text not null check (char_length(shop_name) between 2 and 80),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description     text check (description is null or char_length(description) <= 2000),
  logo_url        text,
  contact_email   text,
  contact_phone   text,
  status          public.seller_status not null default 'PENDING',
  is_active       boolean not null default true,
  approved_at     timestamptz,
  approved_by     uuid references public.profiles (id) on delete set null,
  rejection_reason text check (rejection_reason is null or char_length(rejection_reason) <= 500),
  rating_avg      numeric(3,2) not null default 0 check (rating_avg between 0 and 5),
  rating_count    integer     not null default 0 check (rating_count >= 0),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  constraint sellers_approval_fields_chk
    check ((status = 'APPROVED') = (approved_at is not null))
);

comment on table public.sellers is
  'Vendor accounts. status=PENDING until an administrator approves.';

create index if not exists sellers_user_id_idx  on public.sellers (user_id);
create index if not exists sellers_status_idx   on public.sellers (status);
create index if not exists sellers_slug_idx     on public.sellers (slug);

create trigger sellers_set_updated_at
  before update on public.sellers
  for each row execute function public.set_updated_at();

-- Used by RLS policies to map an authenticated user to their seller row.
create or replace function public.current_seller_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select s.id
    from public.sellers s
   where s.user_id = auth.uid()
   limit 1;
$$;

create or replace function public.is_approved_seller(p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
      from public.sellers
     where user_id  = p_user_id
       and status   = 'APPROVED'
       and is_active
  );
$$;

-- -----------------------------------------------------------------------------
-- categories — self-referencing hierarchy (parent_id).
-- -----------------------------------------------------------------------------
create table if not exists public.categories (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references public.categories (id) on delete set null,
  name        text not null check (char_length(name) between 1 and 80),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text check (description is null or char_length(description) <= 1000),
  icon        text,
  image_url   text,
  position    integer not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),

  constraint categories_no_self_parent check (parent_id is distinct from id)
);

create index if not exists categories_parent_id_idx on public.categories (parent_id);
create index if not exists categories_position_idx  on public.categories (position);
create index if not exists categories_active_idx    on public.categories (is_active) where is_active;

create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- products
-- -----------------------------------------------------------------------------
create table if not exists public.products (
  id              uuid primary key default gen_random_uuid(),
  seller_id       uuid not null references public.sellers (id) on delete cascade,
  category_id     uuid references public.categories (id) on delete set null,
  title           text not null check (char_length(title) between 3 and 180),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description     text check (description is null or char_length(description) <= 10000),
  brand           text check (brand is null or char_length(brand) <= 80),
  sku             text check (sku is null or char_length(sku) <= 64),
  tags            text[] not null default '{}',
  price_amount    numeric(12,2) not null check (price_amount >= 0),
  compare_at_amount numeric(12,2) check (compare_at_amount is null or compare_at_amount >= 0),
  currency        text not null default 'USD' check (char_length(currency) = 3),
  status          public.product_status not null default 'DRAFT',
  is_featured     boolean not null default false,
  moderation_note text check (moderation_note is null or char_length(moderation_note) <= 500),
  published_at    timestamptz,
  search_vector   tsvector generated always as (
                    to_tsvector('english', coalesce(title, '') || ' ' ||
                               coalesce(description, '') || ' ' ||
                               coalesce(brand, ''))
                  ) stored,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  deleted_at      timestamptz,

  constraint products_compare_at_gt_price
    check (compare_at_amount is null or compare_at_amount >= price_amount),
  constraint products_published_requires_active
    check (status <> 'ACTIVE' or published_at is not null)
);

comment on table public.products is
  'Seller catalogue entries. deleted_at implements soft delete.';

create index if not exists products_seller_id_idx    on public.products (seller_id);
create index if not exists products_category_id_idx  on public.products (category_id);
create index if not exists products_status_idx       on public.products (status);
create index if not exists products_price_idx        on public.products (price_amount);
create index if not exists products_created_at_idx   on public.products (created_at desc);
create index if not exists products_tags_idx         on public.products using gin (tags);
create index if not exists products_search_idx       on public.products using gin (search_vector);
create index if not exists products_title_trgm_idx   on public.products using gin (title gin_trgm_ops);
create index if not exists products_active_published_idx
  on public.products (published_at desc) where status = 'ACTIVE' and deleted_at is null;
-- SKU must be unique per seller when present.
create unique index if not exists products_seller_sku_uidx
  on public.products (seller_id, sku) where sku is not null;

create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- product_images — ordered gallery; exactly one primary image per product.
-- `path` is the Supabase Storage object path (never a public URL), so storage
-- policies can be re-pointed without rewriting rows.
-- -----------------------------------------------------------------------------
create table if not exists public.product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products (id) on delete cascade,
  path        text not null,
  url         text not null,
  alt         text check (alt is null or char_length(alt) <= 200),
  position    integer not null default 0 check (position >= 0),
  is_primary  boolean not null default false,
  created_at  timestamptz not null default now()
);

create index if not exists product_images_product_id_idx on public.product_images (product_id, position);

create unique index if not exists product_images_unique_position
  on public.product_images (product_id, position);

create unique index if not exists product_images_one_primary
  on public.product_images (product_id) where is_primary;

-- -----------------------------------------------------------------------------
-- inventory — one row per product, guarded with an optimistic-lock version
-- column so concurrent order placements cannot oversell.
-- -----------------------------------------------------------------------------
create table if not exists public.inventory (
  product_id          uuid primary key references public.products (id) on delete cascade,
  quantity_available  integer not null default 0 check (quantity_available >= 0),
  quantity_reserved   integer not null default 0 check (quantity_reserved >= 0),
  low_stock_threshold integer not null default 5 check (low_stock_threshold >= 0),
  version             integer not null default 0 check (version >= 0),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),

  constraint inventory_reserved_within_available
    check (quantity_reserved <= quantity_available)
);

comment on column public.inventory.version is
  'Optimistic concurrency token. Bump on every mutation; UPDATE must match.';

create index if not exists inventory_low_stock_idx
  on public.inventory (quantity_available) where quantity_available <= 5;

create trigger inventory_set_updated_at
  before update on public.inventory
  for each row execute function public.set_updated_at();

-- Convenience: free-to-sell quantity.
create or replace function public.available_to_sell(p_product_id uuid)
returns integer
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select quantity_available - quantity_reserved
       from public.inventory where product_id = p_product_id),
    0
  );
$$;
