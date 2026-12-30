-- =============================================================================
-- DUHAHE.ONLINE — Migration 00005
-- Payments & engagement: payments, payment_events, payment_status_history,
--                         coupons, reviews, notifications, seller_payouts
-- =============================================================================
-- Destructive: NO
-- Re-runnable: YES
--
-- Design notes for AfriPay Credits
--   * No AfriPay endpoint or field name is assumed here. The columns below are
--     provider-agnostic and are mapped to verified AfriPay fields only inside
--     backend/src/services/payment.service.js, once the official documentation
--     is confirmed (see docs/PAYMENTS.md).
--   * An order is never marked paid from a client claim. Only the backend,
--     using the service-role key, moves payments/orders to SUCCESS/PAID.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- payments — one row per payment attempt against an order.
--   transaction_ref     : unique reference WE generate and send to the provider
--   idempotency_key     : prevents duplicate initiation for the same order+attempt
--   provider_reference  : reference RETURNED by the provider (may be null until
--                         the provider responds)
-- -----------------------------------------------------------------------------
create table if not exists public.payments (
  id                 uuid primary key default gen_random_uuid(),
  order_id           uuid not null references public.orders (id) on delete cascade,
  provider           text not null default 'AFRIPAY_CREDITS'
                       check (char_length(provider) between 1 and 40),
  transaction_ref    text not null unique
                       check (transaction_ref ~ '^DHPAY-[0-9]{8}-[A-Z0-9]{10}$'),
  provider_reference text,
  idempotency_key    text not null unique check (char_length(idempotency_key) between 8 and 128),
  amount             numeric(12,2) not null check (amount > 0),
  currency           text not null default 'USD' check (char_length(currency) = 3),
  status             public.payment_status not null default 'INITIATED',
  failure_code       text check (failure_code is null or char_length(failure_code) <= 64),
  failure_message    text check (failure_message is null or char_length(failure_message) <= 500),
  redirect_url       text,
  metadata           jsonb not null default '{}'::jsonb,
  initiated_at       timestamptz not null default now(),
  verified_at        timestamptz,
  paid_at            timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

comment on table public.payments is
  'Payment attempts. Status is written only by the backend service role.';

create index if not exists payments_order_id_idx    on public.payments (order_id, created_at desc);
create index if not exists payments_status_idx      on public.payments (status);
create index if not exists payments_created_at_idx  on public.payments (created_at desc);
create unique index if not exists payments_provider_ref_uidx
  on public.payments (provider, provider_reference)
  where provider_reference is not null;

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

-- Guard: a SUCCESS payment must carry its paid_at timestamp.
create or replace function public.enforce_payment_success_fields()
returns trigger
language plpgsql
as $$
begin
  if new.status = 'SUCCESS' and new.paid_at is null then
    new.paid_at := coalesce(new.verified_at, now());
  end if;
  if new.status <> 'SUCCESS' then
    new.paid_at := null;
  end if;
  return new;
end;
$$;

drop trigger if exists payments_enforce_success_fields on public.payments;
create trigger payments_enforce_success_fields
  before insert or update on public.payments
  for each row execute function public.enforce_payment_success_fields();

-- -----------------------------------------------------------------------------
-- payment_events — raw provider callbacks (webhooks) with idempotency.
--   event_id is the provider's event identifier; the UNIQUE constraint makes
--   duplicate webhook delivery a no-op instead of a double-processing bug.
-- -----------------------------------------------------------------------------
create table if not exists public.payment_events (
  id              uuid primary key default gen_random_uuid(),
  payment_id      uuid references public.payments (id) on delete cascade,
  event_id        text not null unique check (char_length(event_id) between 1 and 128),
  event_type      text not null check (char_length(event_type) between 1 and 80),
  payload         jsonb not null,
  signature_valid boolean not null default false,
  processing_status text not null default 'RECEIVED'
                      check (processing_status in ('RECEIVED','PROCESSED','IGNORED','FAILED')),
  error_message   text check (error_message is null or char_length(error_message) <= 500),
  received_at     timestamptz not null default now(),
  processed_at    timestamptz
);

create index if not exists payment_events_payment_idx  on public.payment_events (payment_id, received_at desc);
create index if not exists payment_events_status_idx   on public.payment_events (processing_status);
create index if not exists payment_events_received_idx on public.payment_events (received_at desc);

-- -----------------------------------------------------------------------------
-- payment_status_history — append-only audit trail of every status transition.
-- -----------------------------------------------------------------------------
create table if not exists public.payment_status_history (
  id           uuid primary key default gen_random_uuid(),
  payment_id   uuid not null references public.payments (id) on delete cascade,
  from_status  public.payment_status,
  to_status    public.payment_status not null,
  reason       text check (reason is null or char_length(reason) <= 500),
  source       text not null default 'SYSTEM'
                 check (source in ('API','WEBHOOK','RECONCILIATION','ADMIN','SYSTEM')),
  actor_id     uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

create index if not exists payment_status_history_payment_idx
  on public.payment_status_history (payment_id, created_at desc);

-- Record every payment status change automatically.
create or replace function public.log_payment_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.payment_status_history (payment_id, from_status, to_status)
    values (new.id, old.status, new.status);
    new.verified_at := case when new.status = 'SUCCESS'
                            then coalesce(new.verified_at, now())
                            else new.verified_at end;
  end if;
  return new;
end;
$$;

drop trigger if exists payments_log_status_change on public.payments;
create trigger payments_log_status_change
  before update on public.payments
  for each row
  when (old.status is distinct from new.status)
  execute function public.log_payment_status_change();

-- -----------------------------------------------------------------------------
-- Order status audit trail (mirrors the payment one, for fulfilment).
-- -----------------------------------------------------------------------------
create table if not exists public.order_status_history (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status   public.order_status not null,
  reason      text check (reason is null or char_length(reason) <= 500),
  actor_id    uuid references public.profiles (id) on delete set null,
  actor_role  text check (actor_role is null or char_length(actor_role) <= 30),
  created_at  timestamptz not null default now()
);

create index if not exists order_status_history_order_idx
  on public.order_status_history (order_id, created_at desc);

create or replace function public.log_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.order_status_history (order_id, from_status, to_status)
    values (new.id, old.status, new.status);
  end if;
  return new;
end;
$$;

drop trigger if exists orders_log_status_change on public.orders;
create trigger orders_log_status_change
  before update on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.log_order_status_change();

-- -----------------------------------------------------------------------------
-- coupons
-- -----------------------------------------------------------------------------
create table if not exists public.coupons (
  id                 uuid primary key default gen_random_uuid(),
  code               text not null unique check (code ~ '^[A-Z0-9_-]{3,32}$'),
  type               public.coupon_type not null,
  value              numeric(12,2) not null check (value > 0),
  min_order_amount   numeric(12,2) check (min_order_amount is null or min_order_amount >= 0),
  max_uses           integer check (max_uses is null or max_uses > 0),
  used_count         integer not null default 0 check (used_count >= 0),
  starts_at          timestamptz not null default now(),
  expires_at         timestamptz,
  is_active          boolean not null default true,
  created_by         uuid references public.profiles (id) on delete set null,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),

  constraint coupons_value_within_bounds
    check (type <> 'PERCENTAGE' or value <= 100),
  constraint coupons_usage_not_exceeded
    check (max_uses is null or used_count <= max_uses),
  constraint coupons_expiry_after_start
    check (expires_at is null or expires_at > starts_at)
);

create index if not exists coupons_active_idx on public.coupons (is_active) where is_active;

create trigger coupons_set_updated_at
  before update on public.coupons
  for each row execute function public.set_updated_at();

-- Atomic coupon redemption: increments used_count only if capacity remains.
create or replace function public.redeem_coupon(p_code text, p_order_amount numeric)
returns public.coupons
language plpgsql
security definer
set search_path = public
as $$
declare
  v_coupon public.coupons;
begin
  select * into v_coupon
    from public.coupons
   where code = p_code
     and is_active
     and starts_at <= now()
     and (expires_at is null or expires_at > now())
     and (max_uses is null or used_count < max_uses)
     and (min_order_amount is null or min_order_amount <= p_order_amount)
     for update;

  if not found then
    raise exception 'invalid_or_expired_coupon' using errcode = 'no_data_found';
  end if;

  update public.coupons
     set used_count = used_count + 1
   where id = v_coupon.id
  returning * into v_coupon;

  return v_coupon;
end;
$$;

-- -----------------------------------------------------------------------------
-- reviews — one review per customer per product.
-- -----------------------------------------------------------------------------
create table if not exists public.reviews (
  id                   uuid primary key default gen_random_uuid(),
  product_id           uuid not null references public.products (id) on delete cascade,
  user_id              uuid not null references public.profiles (id) on delete cascade,
  order_id             uuid references public.orders (id) on delete set null,
  rating               smallint not null check (rating between 1 and 5),
  title                text check (title is null or char_length(title) <= 120),
  body                 text check (body is null or char_length(body) <= 4000),
  is_verified_purchase boolean not null default false,
  is_published         boolean not null default true,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  constraint reviews_unique_per_product_user unique (product_id, user_id)
);

create index if not exists reviews_product_idx  on public.reviews (product_id, created_at desc);
create index if not exists reviews_user_idx     on public.reviews (user_id);
create index if not exists reviews_rating_idx   on public.reviews (rating);
create index if not exists reviews_published_idx on public.reviews (product_id) where is_published;

create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- Keep the seller's denormalised rating in sync.
create or replace function public.refresh_seller_rating(p_seller_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.sellers s
     set rating_avg   = coalesce((
           select round(avg(r.rating), 2)
             from public.reviews r
             join public.products p on p.id = r.product_id
            where p.seller_id = s.id and r.is_published
         ), 0),
         rating_count = coalesce((
           select count(*)
             from public.reviews r
             join public.products p on p.id = r.product_id
            where p.seller_id = s.id and r.is_published
         ), 0)
   where s.id = p_seller_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- notifications
-- -----------------------------------------------------------------------------
create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  kind        public.notification_kind not null default 'SYSTEM',
  title       text not null check (char_length(title) between 1 and 140),
  body        text check (body is null or char_length(body) <= 2000),
  data        jsonb not null default '{}'::jsonb,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists notifications_user_idx   on public.notifications (user_id, created_at desc);
create index if not exists notifications_unread_idx on public.notifications (user_id) where read_at is null;

-- -----------------------------------------------------------------------------
-- seller_payouts
-- -----------------------------------------------------------------------------
create table if not exists public.seller_payouts (
  id            uuid primary key default gen_random_uuid(),
  seller_id     uuid not null references public.sellers (id) on delete cascade,
  amount        numeric(12,2) not null check (amount > 0),
  currency      text not null default 'USD' check (char_length(currency) = 3),
  status        public.payout_status not null default 'PENDING',
  reference     text unique check (reference is null or char_length(reference) <= 64),
  period_start  timestamptz not null,
  period_end    timestamptz not null,
  processed_at  timestamptz,
  failure_reason text check (failure_reason is null or char_length(failure_reason) <= 500),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),

  constraint seller_payouts_period_chk check (period_end > period_start)
);

create index if not exists seller_payouts_seller_idx on public.seller_payouts (seller_id, created_at desc);
create index if not exists seller_payouts_status_idx on public.seller_payouts (status);

create trigger seller_payouts_set_updated_at
  before update on public.seller_payouts
  for each row execute function public.set_updated_at();
