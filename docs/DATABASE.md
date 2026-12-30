# DUHAHE.ONLINE — Database Schema

PostgreSQL (Supabase) · 21 tables · 8 migrations · Row Level Security enabled on every table

> **Migration files:** [`database/migrations/`](../database/migrations/)
> **Status:** written and reviewed; **not yet applied** to a database — see
> [PROJECT_PROGRESS.md](../PROJECT_PROGRESS.md) for the current verification state.

---

## 1. Conventions

| Rule | Detail |
|------|--------|
| Primary keys | `uuid` generated with `gen_random_uuid()` (pgcrypto) |
| Timestamps | `created_at` / `updated_at` as `timestamptz NOT NULL DEFAULT now()` |
| `updated_at` | Maintained by the `set_updated_at()` trigger — never trusted from the client |
| Money | `numeric(12,2)` + a 3-letter `currency` code. Never `float` |
| Soft delete | `products.deleted_at` (null = live) |
| Slug | `^[a-z0-9]+(-[a-z0-9]+)*$`, globally unique |
| Enums | `public.user_role`, `seller_status`, `product_status`, `order_status`, `payment_status`, `inventory_operation`, `payout_status`, `coupon_type`, `notification_kind` |
| Audit | `*_status_history` append-only tables + triggers |
| Migrations | Forward-only, guarded with `IF NOT EXISTS` / `ON CONFLICT`, re-runnable |

### Migration order

| # | File | Contents |
|---|------|----------|
| 1 | `00001_extensions_and_helpers.sql` | Extensions, enums, helper functions, auth triggers |
| 2 | `00002_identity.sql` | `profiles`, `user_roles`, `addresses` |
| 3 | `00003_catalog.sql` | `sellers`, `categories`, `products`, `product_images`, `inventory` |
| 4 | `00004_commerce.sql` | `carts`, `cart_items`, `orders`, `order_items`, `inventory_movements` + stock functions |
| 5 | `00005_payments_and_engagement.sql` | `payments`, `payment_events`, `payment_status_history`, `order_status_history`, `coupons`, `reviews`, `notifications`, `seller_payouts` |
| 6 | `00006_rls_policies.sql` | RLS enable + policies + privilege guards + function grants |
| 7 | `00007_seed_dev.sql` | Categories and coupons (**development only**) |
| 8 | `00008_storage.sql` | Storage buckets and object policies |

---

## 2. Entity relationship overview

```
auth.users ──1:1── profiles ──< user_roles
                    │
                    ├──< addresses
                    ├──< carts ──< cart_items >── products
                    ├──< orders ──< order_items >── sellers
                    │      │
                    │      └──< payments ──< payment_events
                    │                └──< payment_status_history
                    ├──< reviews >── products
                    ├──< notifications
                    └──1:1 sellers ──< seller_payouts
                                      │
categories (self-ref) ──< products ──┼──< product_images
                          │          └──1:1 inventory ──< inventory_movements
                          └──< order_items
coupons (standalone)
```

---

## 3. Tables

### 3.1 `profiles`
One row per `auth.users` row, created automatically by the `on_auth_user_created` trigger.

| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | → `auth.users(id) ON DELETE CASCADE` |
| `email` | text | Synced from Auth by `on_auth_user_email_changed` |
| `full_name` | text | 1–120 chars |
| `phone` | text | Regex-validated |
| `avatar_url` | text | Storage path/URL |
| `is_active` | bool | Default `true` |
| `created_at`, `updated_at` | timestamptz | |

**No role column.** Roles live only in `user_roles`.

### 3.2 `user_roles` — the authorization source of truth
| Column | Type | Notes |
|--------|------|-------|
| `id` | uuid PK | |
| `user_id` | uuid FK → profiles | `ON DELETE CASCADE` |
| `role` | `user_role` | `CUSTOMER` \| `SELLER` \| `ADMIN` |
| `granted_by` | uuid FK → profiles | Audit: who granted it |
| `created_at` | timestamptz | |
| **UNIQUE** | `(user_id, role)` | A user may hold several roles |

> Roles are **never** read from JWT claims or request bodies. `has_role()` is a
> `SECURITY DEFINER` lookup against this table, and `guard_user_roles()` rejects
> any insert/update/delete that is not performed by an administrator or the
> service role. This is the privilege-escalation barrier.

### 3.3 `addresses`
`id`, `user_id` FK, `label`, `line1`, `line2`, `city`, `region`, `postal_code`,
`country` (ISO-3166-1 alpha-2, exactly 2 chars), `phone`, `is_default`, timestamps.
Partial unique index guarantees **one default address per user**.

Orders never point at a live address for their line data — they store an immutable
`shipping_address_json` snapshot so later edits cannot rewrite order history.

### 3.4 `sellers`
| Column | Notes |
|--------|-------|
| `user_id` | **UNIQUE** — one shop per account |
| `shop_name`, `slug` | `slug` globally unique |
| `status` | `PENDING` → `APPROVED` \| `REJECTED` \| `SUSPENDED` |
| `approved_at`, `approved_by` | Check constraint: `status = 'APPROVED'` ⟺ `approved_at IS NOT NULL` |
| `rejection_reason` | Set on rejection |
| `rating_avg`, `rating_count` | Maintained by `refresh_seller_rating()`; a trigger blocks client edits |

`current_seller_id()` and `is_approved_seller()` are `SECURITY DEFINER` helpers used by RLS.

### 3.5 `categories`
Self-referencing (`parent_id`), `slug` unique, `position`, `is_active`.
Check constraint prevents a self-parent.

### 3.6 `products`
| Column | Notes |
|--------|-------|
| `seller_id` | FK → sellers, `ON DELETE CASCADE` |
| `category_id` | FK → categories, `ON DELETE SET NULL` |
| `title`, `slug` | slug unique |
| `price_amount` | `numeric(12,2) ≥ 0` |
| `compare_at_amount` | Must be ≥ `price_amount` |
| `status` | `DRAFT`, `PENDING_REVIEW`, `ACTIVE`, `INACTIVE`, `REJECTED` |
| `search_vector` | **Generated column** `tsvector` over title + description + brand |
| `deleted_at` | Soft delete |

Check: `status = 'ACTIVE'` ⟺ `published_at IS NOT NULL`.

**Indexes:** seller, category, status, price, `created_at DESC`, GIN on `tags`,
GIN on `search_vector`, GIN trigram on `title`, partial index for live products,
partial unique `(seller_id, sku)` where `sku IS NOT NULL`.

### 3.7 `product_images`
`product_id` FK, `path` (Storage object path — **never** a hardcoded public URL),
`url`, `alt`, `position`, `is_primary`.
Partial unique indexes enforce unique `position` per product and **exactly one
primary image**.

### 3.8 `inventory`
| Column | Notes |
|--------|-------|
| `product_id` | PK (1:1 with product) |
| `quantity_available`, `quantity_reserved` | Both `≥ 0` |
| `version` | Optimistic concurrency token, bumped on every mutation |

Constraint `quantity_reserved ≤ quantity_available`.
Free-to-sell = `quantity_available − quantity_reserved`.

**Concurrency-safe functions** (all `SECURITY DEFINER`, `SELECT … FOR UPDATE`):

| Function | Effect |
|----------|--------|
| `reserve_stock(product, qty, ref_type, ref_id)` | Locks the row, checks free stock, raises SQLSTATE `53100` (→ HTTP 409) if insufficient, increments `quantity_reserved`, appends a `SOLD` movement |
| `release_stock(...)` | Returns a reservation (order cancelled / payment failed) |
| `consume_stock(...)` | Converts a reservation into a permanent deduction after payment |

Two simultaneous checkouts for the last unit cannot both succeed: the second
`SELECT … FOR UPDATE` waits, then sees the reduced free quantity.

### 3.9 `carts` / `cart_items`
`carts.user_id` is **UNIQUE** — one active cart per user.
`cart_items` has `UNIQUE (cart_id, product_id)` and a `quantity` of 1–999.
`unit_price_amount` is a **snapshot** taken when the item was added; checkout
re-validates the price server-side before creating the order.

### 3.10 `orders`
| Column | Notes |
|--------|-------|
| `order_number` | `DH-YYYYMMDD-XXXXXX`, unique |
| `user_id` | FK → profiles, `ON DELETE RESTRICT` (history is never orphaned) |
| `shipping_address_json` | Immutable snapshot |
| `status` | `PENDING` → `AWAITING_PAYMENT` → `PAID` → `PROCESSING` → `SHIPPED` → `DELIVERED`, plus `CANCELLED`, `REFUNDED` |
| `subtotal/discount/shipping/tax/total_amount` | Money columns |
| `paid_at`, `cancelled_at`, `placed_at` | Lifecycle timestamps |

**Consistency checks (enforced by the database, not just the API):**
- `total_amount = subtotal − discount + shipping + tax`
- `paid_at IS NOT NULL` ⟺ status ∈ (`PAID`,`PROCESSING`,`SHIPPED`,`DELIVERED`)

**Audit:** `order_status_history` written by `log_order_status_change()`.
`guard_order_mutation()` raises `42501` if a JWT-bearing client tries to change
status, totals or `paid_at`.

### 3.11 `order_items`
Immutable line items with **snapshots**: `product_title`, `product_slug`,
`unit_price_amount`, `quantity`, `line_total_amount`, `seller_id`.
- `line_total_amount = unit_price_amount × quantity`
- `UNIQUE (order_id, product_id)`
- `product_id ON DELETE SET NULL`, `seller_id ON DELETE RESTRICT` — order history survives catalogue changes.

### 3.12 `payments`
| Column | Notes |
|--------|-------|
| `order_id` | FK → orders, `ON DELETE CASCADE` |
| `provider` | Default `'AFRIPAY_CREDITS'` |
| `transaction_ref` | **We** generate it: `DHPAY-YYYYMMDD-XXXXXXXXXX`, unique |
| `provider_reference` | Returned by the provider; partial unique per provider |
| `idempotency_key` | **UNIQUE** — duplicate initiation returns the same row |
| `amount`, `currency`, `status` | `INITIATED` → `PENDING` → `SUCCESS` \| `FAILED` \| `CANCELLED` \| `REFUNDED` |
| `verified_at`, `paid_at` | Server-set only |

Triggers: `enforce_payment_success_fields()` (a `SUCCESS` row must carry `paid_at`;
non-success clears it) and `log_payment_status_change()` (append-only history).

> No AfriPay endpoint or field name is encoded in the schema. Provider mapping
> belongs exclusively to `backend/src/services/payment.service.js` and must be
> taken from verified official documentation — see `docs/PAYMENTS.md`.

### 3.13 `payment_events` — webhook idempotency
`event_id` is **UNIQUE**, so a re-delivered webhook is rejected by the database
rather than processed twice. Also stores `signature_valid`, `payload` (JSONB),
`processing_status` (`RECEIVED` → `PROCESSED` \| `IGNORED` \| `FAILED`), timestamps.
**No RLS policies at all** → only the service role can read or write raw payloads.

### 3.14 `payment_status_history` / `order_status_history`
Append-only: `(payment/order, from_status, to_status, reason, source, actor_id)`.

### 3.15 `coupons`
`code` unique (`^[A-Z0-9_-]{3,32}$`), `type` (`PERCENTAGE`|`FIXED`), `value`,
`min_order_amount`, `max_uses`, `used_count`, window (`starts_at`/`expires_at`).
Checks: percentage ≤ 100, `used_count ≤ max_uses`, `expires_at > starts_at`.
`redeem_coupon()` takes a `FOR UPDATE` lock and increments `used_count` only if
capacity remains — concurrent redemptions cannot oversell.

### 3.16 `reviews`
`UNIQUE (product_id, user_id)`, `rating` 1–5, `is_verified_purchase`,
`is_published`. Updates to `sellers.rating_avg/rating_count` happen through
`refresh_seller_rating()`.

### 3.17 `notifications`
`kind` enum, `title`, `body`, `data` JSONB, `read_at`. Partial index on unread
notifications per user. No client INSERT policy — created by the backend only.

### 3.18 `seller_payouts`
`amount > 0`, `status` (`PENDING`→`PROCESSING`→`PAID`|`FAILED`|`CANCELLED`),
`reference` unique, `period_start < period_end`, `processed_at`.

---

## 4. Row Level Security

RLS is **enabled on all 21 tables**. With no matching policy, access is denied.
Policies are created with `DROP POLICY IF EXISTS` first, so migration 6 is re-runnable.

### 4.1 Policy matrix

| Table | anon | authenticated |
|-------|------|---------------|
| `profiles` | — | SELECT/UPDATE own (or admin); DELETE admin |
| `user_roles` | — | SELECT own (or admin). **No writes** (guard enforces) |
| `addresses` | — | Full CRUD, own rows only |
| `sellers` | SELECT all | INSERT own as `PENDING`; UPDATE own/admin; DELETE admin |
| `categories` | SELECT active | Full CRUD, admin only |
| `products` | SELECT live `ACTIVE` | INSERT as approved seller (`DRAFT`/`PENDING_REVIEW`); UPDATE/DELETE own or admin |
| `product_images` | SELECT for visible products | Full CRUD on own products' images, or admin |
| `inventory` | — | SELECT/UPDATE where the product belongs to the caller's shop, or admin |
| `inventory_movements` | — | SELECT own shop, or admin. **No writes** |
| `carts`, `cart_items` | — | Full CRUD, own rows only |
| `orders` | — | SELECT own or admin. **No INSERT/UPDATE/DELETE** |
| `order_items` | — | SELECT own or admin. **No writes** |
| `payments` | — | SELECT own or admin. **No writes** |
| `payment_events` | — | **No policies at all** — service role only |
| `payment_status_history` | — | SELECT own payment's history or admin |
| `order_status_history` | — | SELECT own or admin |
| `coupons` | — | Full CRUD, admin only |
| `reviews` | SELECT published | INSERT/UPDATE/DELETE own, or admin |
| `notifications` | — | SELECT/UPDATE/DELETE own. **No INSERT** |
| `seller_payouts` | — | SELECT own shop or admin. **No writes** |
| Storage: `product-images`, `seller-logos`, `avatars` | SELECT | INSERT/UPDATE/DELETE inside own UID folder; admin all |
| Storage: `kyc-documents` | — | SELECT/CRUD inside own UID folder; admin all |

### 4.2 Defence in depth (triggers)

RLS `WITH CHECK` only sees the *new* row, so it cannot stop a user from keeping
their own id while flipping a privileged column. Four `SECURITY DEFINER` guards
close that gap:

| Trigger | Blocks |
|---------|--------|
| `guard_user_roles` | Any role change not performed by an administrator or the service role |
| `guard_seller_status` | Changing `sellers.status`, `approved_at`, `rating_*` without admin |
| `guard_product_status` | Changing `products.status` or `is_featured` without admin |
| `guard_order_mutation` | Any client-side change to order status, totals or `paid_at` |

All four allow `auth.uid() IS NULL`, which is the service-role (backend) context.

### 4.3 Least-privileged functions

PostgreSQL grants `EXECUTE` on functions to `PUBLIC` by default. Migration 6
revokes it from `public`, `anon` and `authenticated`, then re-grants only the
safe read-only helpers:

**Re-granted:** `set_updated_at`, `assert_non_negative_amount`, `has_role`,
`is_admin`, `has_any_role`, `current_seller_id`, `is_approved_seller`,
`available_to_sell`, and the trigger functions.

**Withheld from clients:** `reserve_stock`, `release_stock`, `consume_stock`,
`redeem_coupon`, `refresh_seller_rating` — callable only by postgres / the
service role, so an attacker cannot reserve stock or redeem coupons by calling
the function directly.

Also: `REVOKE ALL ON auth.users FROM anon, authenticated`.

---

## 5. Transaction & integrity guarantees

| Concern | Mechanism |
|---------|-----------|
| Overselling | `reserve_stock()` — `SELECT … FOR UPDATE` + free-stock check, atomic |
| Optimistic concurrency | `inventory.version` |
| Order totals | CHECK `total = subtotal − discount + shipping + tax` |
| Payment/order agreement | CHECK linking `paid_at IS NOT NULL` to paid statuses |
| Duplicate webhook | `payment_events.event_id UNIQUE` |
| Duplicate payment initiation | `payments.idempotency_key UNIQUE` |
| Duplicate provider tx | `payments (provider, provider_reference)` partial unique |
| Double coupon use | `coupons.used_count ≤ max_uses` + `redeem_coupon()` row lock |
| One cart per user | `carts.user_id UNIQUE` |
| One default address | partial unique index |
| One primary image | partial unique index |
| Line-item arithmetic | CHECK `line_total = unit_price × quantity` |
| Orphaned history | `RESTRICT` on `orders.user_id`, `order_items.seller_id` |
| Unwanted history rewrite | Order address snapshot in JSONB |

---

## 6. Roles and helpers

```sql
public.has_role(user_id uuid, role user_role)  -- SECURITY DEFINER, source of truth
public.is_admin(user_id uuid default auth.uid())
public.has_any_role(role user_role)
public.current_seller_id()                     -- SECURITY DEFINER
public.is_approved_seller(user_id uuid)        -- SECURITY DEFINER
public.available_to_sell(product_id uuid)      -- SECURITY DEFINER
```

Authorization is evaluated **entirely server-side** from `user_roles`; a client
claiming `role: ADMIN` in a header or JWT custom claim has no effect.

---

## 7. Seed data

`00007_seed_dev.sql` inserts 6 root categories, 7 sub-categories and 3 coupons.
It is **idempotent** (`ON CONFLICT DO NOTHING`) and **refuses to run** when
`app.env = 'production'`:

```sql
select set_config('app.env', 'production', false);   -- blocks the seed
```

Demo user accounts are deliberately **not** seeded — they must be created through
the Auth API so password hashing and email verification behave as in production.

---

## 8. Storage

| Bucket | Public | Size limit | Allowed types |
|--------|--------|-----------|---------------|
| `product-images` | ✅ | 5 MB | jpeg, png, webp, avif |
| `seller-logos` | ✅ | 2 MB | jpeg, png, webp, svg |
| `avatars` | ✅ | 1 MB | jpeg, png, webp |
| `kyc-documents` | ❌ | 10 MB | pdf, jpeg, png |

Object path convention: `<auth_uid>/<…>` — policies use
`(storage.foldername(name))[1] = auth.uid()::text` so a user can only write
inside their own folder. Type/size limits are additionally enforced server-side
by upload middleware (storage policies cannot inspect file bytes).

---

## 9. How to apply

```bash
# Local (requires Docker — see PROJECT_PROGRESS.md)
supabase start
supabase db reset          # applies all migrations in order, then the seed

# Hosted project
supabase link --project-ref <ref>
supabase db push
```

> **Never** run `00007_seed_dev.sql` against production, and never apply a
> migration containing `DROP`/`TRUNCATE`/`ALTER … DROP` without showing Partner 2
> the diff and obtaining explicit approval.
