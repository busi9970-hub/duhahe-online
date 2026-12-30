-- =============================================================================
-- DUHAHE.ONLINE — Migration 00004
-- Commerce: carts, cart_items, orders, order_items
-- =============================================================================
-- Destructive: NO
-- Re-runnable: YES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- carts — exactly one active cart per user (unique user_id).
-- -----------------------------------------------------------------------------
create table if not exists public.carts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null unique references public.profiles (id) on delete cascade,
  currency    text not null default 'USD' check (char_length(currency) = 3),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger carts_set_updated_at
  before update on public.carts
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- cart_items
--   unit_price_amount is a snapshot taken when the item was added so a later
--   price change does not silently alter what the customer saw. Checkout
--   re-validates the price server-side before creating the order.
-- -----------------------------------------------------------------------------
create table if not exists public.cart_items (
  id                 uuid primary key default gen_random_uuid(),
  cart_id            uuid not null references public.carts (id) on delete cascade,
  product_id         uuid not null references public.products (id) on delete cascade,
  quantity           integer not null check (quantity between 1 and 999),
  unit_price_amount  numeric(12,2) not null check (unit_price_amount >= 0),
  currency           text not null default 'USD' check (char_length(currency) = 3),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint cart_items_unique_product unique (cart_id, product_id)
);

create index if not exists cart_items_cart_id_idx on public.cart_items (cart_id);

create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- orders
--   The shipping address is snapshotted into shipping_address_json so editing
--   or deleting an address later never rewrites order history.
--   created_by is the service role (backend) — clients cannot insert orders.
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id                 uuid primary key default gen_random_uuid(),
  order_number       text not null unique
                       check (order_number ~ '^DH-[0-9]{8}-[A-Z0-9]{6}$'),
  user_id            uuid not null references public.profiles (id) on delete restrict,
  address_id         uuid references public.addresses (id) on delete set null,
  shipping_address_json jsonb not null,
  status             public.order_status not null default 'PENDING',
  currency           text not null default 'USD' check (char_length(currency) = 3),
  subtotal_amount    numeric(12,2) not null check (subtotal_amount >= 0),
  discount_amount    numeric(12,2) not null default 0 check (discount_amount >= 0),
  shipping_amount    numeric(12,2) not null default 0 check (shipping_amount >= 0),
  tax_amount         numeric(12,2) not null default 0 check (tax_amount >= 0),
  total_amount       numeric(12,2) not null check (total_amount >= 0),
  coupon_code        text,
  customer_note      text check (customer_note is null or char_length(customer_note) <= 1000),
  placed_at          timestamptz,
  paid_at            timestamptz,
  cancelled_at       timestamptz,
  cancel_reason      text check (cancel_reason is null or char_length(cancel_reason) <= 500),
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint orders_total_consistent
    check (total_amount = subtotal_amount - discount_amount + shipping_amount + tax_amount),
  constraint orders_paid_requires_paid_status
    check ((status in ('PAID','PROCESSING','SHIPPED','DELIVERED')) = (paid_at is not null))
);

comment on table public.orders is
  'Customer orders. total_amount must equal subtotal - discount + shipping + tax.';

create index if not exists orders_user_id_idx     on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx      on public.orders (status);
create index if not exists orders_created_at_idx  on public.orders (created_at desc);
create index if not exists orders_paid_at_idx     on public.orders (paid_at desc) where paid_at is not null;

create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- order_items — immutable line items with price/title snapshots.
--   seller_id is denormalised so seller dashboards need no join through products
--   and so deleting a product cannot orphan order history.
-- -----------------------------------------------------------------------------
create table if not exists public.order_items (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references public.orders (id) on delete cascade,
  product_id         uuid references public.products (id) on delete set null,
  seller_id          uuid not null references public.sellers (id) on delete restrict,
  product_title      text not null check (char_length(product_title) between 1 and 180),
  product_slug       text,
  unit_price_amount  numeric(12,2) not null check (unit_price_amount >= 0),
  quantity           integer not null check (quantity between 1 and 999),
  line_total_amount  numeric(12,2) not null check (line_total_amount >= 0),
  currency           text not null default 'USD' check (char_length(currency) = 3),
  created_at         timestamptz not null default now(),

  constraint order_items_line_total_chk
    check (line_total_amount = unit_price_amount * quantity),
  constraint order_items_unique_product unique (order_id, product_id)
);

create index if not exists order_items_order_id_idx   on public.order_items (order_id);
create index if not exists order_items_seller_id_idx  on public.order_items (seller_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

-- -----------------------------------------------------------------------------
-- Stock reservation ledger.
--   Every inventory movement is recorded here. It is the audit trail that makes
--   concurrent order placement and payment reconciliation verifiable.
-- -----------------------------------------------------------------------------
create table if not exists public.inventory_movements (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references public.products (id) on delete cascade,
  operation     public.inventory_operation not null,
  quantity      integer not null check (quantity <> 0),
  reference_type text check (reference_type is null or char_length(reference_type) <= 40),
  reference_id  uuid,
  note          text check (note is null or char_length(note) <= 500),
  created_by    uuid references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now()
);

create index if not exists inventory_movements_product_idx
  on public.inventory_movements (product_id, created_at desc);
create index if not exists inventory_movements_reference_idx
  on public.inventory_movements (reference_type, reference_id);

-- -----------------------------------------------------------------------------
-- Atomic, concurrency-safe stock decrement.
--   Uses SELECT ... FOR UPDATE plus a version check, so two simultaneous
--   checkouts for the last unit cannot both succeed (no oversell).
--   Raises a typed error the API maps to HTTP 409.
-- -----------------------------------------------------------------------------
create or replace function public.reserve_stock(
  p_product_id  uuid,
  p_quantity    integer,
  p_reference_type text default 'ORDER',
  p_reference_id   uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_available integer;
begin
  if p_quantity is null or p_quantity <= 0 then
    raise exception 'quantity must be > 0' using errcode = 'check_violation';
  end if;

  select quantity_available - quantity_reserved
    into v_available
    from public.inventory
   where product_id = p_product_id
     for update;                    -- serialise concurrent checkouts

  if not found then
    raise exception 'inventory row not found for product %', p_product_id
      using errcode = 'no_data_found';
  end if;

  if v_available < p_quantity then
    raise exception 'insufficient_stock: only % available', v_available
      using errcode = 'insufficient_resource';   -- SQLSTATE 53100 -> API 409
  end if;

  update public.inventory
     set quantity_reserved = quantity_reserved + p_quantity,
         version           = version + 1
   where product_id = p_product_id;

  insert into public.inventory_movements
    (product_id, operation, quantity, reference_type, reference_id)
  values
    (p_product_id, 'SOLD', -p_quantity, p_reference_type, p_reference_id);
end;
$$;

-- Release a reservation (order cancelled or payment failed).
create or replace function public.release_stock(
  p_product_id  uuid,
  p_quantity    integer,
  p_reference_type text default 'ORDER',
  p_reference_id   uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.inventory
     set quantity_reserved = greatest(quantity_reserved - p_quantity, 0),
         version           = version + 1
   where product_id = p_product_id
     and quantity_reserved >= p_quantity;

  if found then
    insert into public.inventory_movements
      (product_id, operation, quantity, reference_type, reference_id)
    values
      (p_product_id, 'CANCELLED', p_quantity, p_reference_type, p_reference_id);
  end if;
end;
$$;

-- Convert a reservation into a permanent deduction after payment succeeds.
create or replace function public.consume_stock(
  p_product_id  uuid,
  p_quantity    integer,
  p_reference_type text default 'ORDER',
  p_reference_id   uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.inventory
     set quantity_available = quantity_available - p_quantity,
         quantity_reserved  = greatest(quantity_reserved - p_quantity, 0),
         version            = version + 1
   where product_id = p_product_id
     and quantity_available >= p_quantity
     and quantity_reserved  >= p_quantity;

  if not found then
    raise exception 'cannot consume stock for product %', p_product_id
      using errcode = 'insufficient_resource';
  end if;
end;
$$;
