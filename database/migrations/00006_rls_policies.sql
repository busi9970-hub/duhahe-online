-- =============================================================================
-- DUHAHE.ONLINE — Migration 00006
-- Row Level Security, privilege guards and least-privilege function grants
-- =============================================================================
-- Destructive: NO  (creates policies and revokes execute on mutable functions)
-- Re-runnable: YES (DROP POLICY IF EXISTS before each CREATE POLICY)
--
-- Core rules encoded here:
--   1. RLS is ENABLED on every table. With no matching policy, access DENIES.
--   2. Roles come ONLY from user_roles, read through SECURITY DEFINER helpers,
--      so a client can never escalate its own privileges.
--   3. Clients cannot mutate orders, payments, payment events, inventory,
--      payouts, coupons or role grants. Those writes happen exclusively
--      through the backend service-role key.
--   4. Mutable SECURITY DEFINER functions (stock, coupon redemption) are
--      revoked from anon/authenticated so they cannot be called directly.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Enable RLS on every application table
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles','user_roles','addresses','sellers','categories','products',
    'product_images','inventory','carts','cart_items','orders','order_items',
    'inventory_movements','payments','payment_events','payment_status_history',
    'order_status_history','coupons','reviews','notifications','seller_payouts'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    -- Deliberately NOT using FORCE: the postgres/service-role paths that the
    -- backend relies on must keep working, while anon/authenticated stay subject.
  end loop;
end $$;

-- -----------------------------------------------------------------------------
-- 2. Cross-cutting privilege guards (defence in depth under the RLS policies)
--    These fire even if a future policy is written too permissively.
-- -----------------------------------------------------------------------------

-- user_roles: only an administrator (or the service role) may grant roles.
create or replace function public.guard_user_roles()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- service-role / migration context has no JWT subject
  if auth.uid() is null then
    return coalesce(new, old);
  end if;

  if not public.is_admin(auth.uid()) then
    raise exception 'forbidden: only administrators may change roles'
      using errcode = '42501';
  end if;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_guard_user_roles on public.user_roles;
create trigger trg_guard_user_roles
  before insert or update or delete on public.user_roles
  for each row execute function public.guard_user_roles();

-- sellers: approval status may only be changed by an administrator or service.
create or replace function public.guard_seller_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.status is distinct from old.status then
    if not public.is_admin(auth.uid()) then
      raise exception 'forbidden: only administrators may change seller status'
        using errcode = '42501';
    end if;
  end if;

  if new.rating_avg is distinct from old.rating_avg
     or new.rating_count is distinct from old.rating_count then
    raise exception 'forbidden: seller rating is maintained by the system'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_seller_status on public.sellers;
create trigger trg_guard_seller_status
  before update on public.sellers
  for each row execute function public.guard_seller_status();

-- products: moderation status (DRAFT/PENDING_REVIEW/ACTIVE/...) and is_featured
-- may only be changed by an administrator or the service role.
create or replace function public.guard_product_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.status is distinct from old.status
     or new.is_featured is distinct from old.is_featured then
    if not public.is_admin(auth.uid()) then
      raise exception 'forbidden: only administrators may moderate products'
        using errcode = '42501';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_product_status on public.products;
create trigger trg_guard_product_status
  before update on public.products
  for each row execute function public.guard_product_status();

-- Orders: clients must never move an order through the state machine directly.
-- Only the backend (service role, auth.uid() IS NULL) may change order status.
create or replace function public.guard_order_mutation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.status is distinct from old.status
     or new.total_amount is distinct from old.total_amount
     or new.paid_at is distinct from old.paid_at then
    raise exception 'forbidden: order state may only be changed by the server'
      using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_order_mutation on public.orders;
create trigger trg_guard_order_mutation
  before update on public.orders
  for each row execute function public.guard_order_mutation();

-- -----------------------------------------------------------------------------
-- 3. profiles
-- -----------------------------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists profiles_admin_delete on public.profiles;
create policy profiles_admin_delete on public.profiles
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 4. user_roles — read-only for the subject, write denied (guard enforces).
-- -----------------------------------------------------------------------------
drop policy if exists user_roles_select_own_or_admin on public.user_roles;
create policy user_roles_select_own_or_admin on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- No INSERT/UPDATE/DELETE policy for authenticated: RLS denies by default.
-- The guard trigger additionally blocks any future permissive policy.

-- -----------------------------------------------------------------------------
-- 5. addresses
-- -----------------------------------------------------------------------------
drop policy if exists addresses_select_own_or_admin on public.addresses;
create policy addresses_select_own_or_admin on public.addresses
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists addresses_insert_own on public.addresses;
create policy addresses_insert_own on public.addresses
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists addresses_update_own on public.addresses;
create policy addresses_update_own on public.addresses
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists addresses_delete_own on public.addresses;
create policy addresses_delete_own on public.addresses
  for delete to authenticated
  using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- 6. sellers
-- -----------------------------------------------------------------------------
drop policy if exists sellers_select_all on public.sellers;
create policy sellers_select_all on public.sellers
  for select to public
  using (true);   -- shop names are public; approval status is not sensitive

drop policy if exists sellers_insert_own_pending on public.sellers;
create policy sellers_insert_own_pending on public.sellers
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'PENDING'
    and approved_at is null
    and approved_by is null
    and rating_avg = 0
    and rating_count = 0
  );

drop policy if exists sellers_update_own on public.sellers;
create policy sellers_update_own on public.sellers
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists sellers_admin_delete on public.sellers;
create policy sellers_admin_delete on public.sellers
  for delete to authenticated
  using (public.is_admin());

-- -----------------------------------------------------------------------------
-- 7. categories
-- -----------------------------------------------------------------------------
drop policy if exists categories_select_active on public.categories;
create policy categories_select_active on public.categories
  for select to public
  using (is_active or public.is_admin());

drop policy if exists categories_admin_write on public.categories;
create policy categories_admin_write on public.categories
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 8. products
-- -----------------------------------------------------------------------------
drop policy if exists products_public_read on public.products;
create policy products_public_read on public.products
  for select to public
  using (
    deleted_at is null
    and (
      (status = 'ACTIVE' and published_at is not null)
      or public.is_admin()
      or seller_id = public.current_seller_id()
    )
  );

drop policy if exists products_seller_insert on public.products;
create policy products_seller_insert on public.products
  for insert to authenticated
  with check (
    seller_id = public.current_seller_id()
    and public.is_approved_seller()
    and status in ('DRAFT', 'PENDING_REVIEW')
  );

drop policy if exists products_seller_update on public.products;
create policy products_seller_update on public.products
  for update to authenticated
  using (seller_id = public.current_seller_id() or public.is_admin())
  with check (seller_id = public.current_seller_id() or public.is_admin());

drop policy if exists products_seller_delete on public.products;
create policy products_seller_delete on public.products
  for delete to authenticated
  using (seller_id = public.current_seller_id() or public.is_admin());

-- -----------------------------------------------------------------------------
-- 9. product_images
-- -----------------------------------------------------------------------------
drop policy if exists product_images_public_read on public.product_images;
create policy product_images_public_read on public.product_images
  for select to public
  using (
    exists (
      select 1 from public.products p
       where p.id = product_id
         and p.deleted_at is null
         and (p.status = 'ACTIVE' or p.seller_id = public.current_seller_id() or public.is_admin())
    )
  );

drop policy if exists product_images_seller_write on public.product_images;
create policy product_images_seller_write on public.product_images
  for all to authenticated
  using (
    exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    ) or public.is_admin()
  )
  with check (
    exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    ) or public.is_admin()
  );

-- -----------------------------------------------------------------------------
-- 10. inventory — sellers and admins only; customers see stock via the API.
-- -----------------------------------------------------------------------------
drop policy if exists inventory_seller_read on public.inventory;
create policy inventory_seller_read on public.inventory
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    )
  );

drop policy if exists inventory_seller_update on public.inventory;
create policy inventory_seller_update on public.inventory
  for update to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    )
  )
  with check (
    public.is_admin()
    or exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    )
  );

-- No INSERT/DELETE policy: inventory rows are created with the product.

-- -----------------------------------------------------------------------------
-- 11. inventory_movements — append-only, server-side only.
-- -----------------------------------------------------------------------------
drop policy if exists inventory_movements_seller_read on public.inventory_movements;
create policy inventory_movements_seller_read on public.inventory_movements
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    )
  );

-- No write policy: movements are written by SECURITY DEFINER stock functions.

-- -----------------------------------------------------------------------------
-- 12. carts & cart_items — strict owner isolation.
-- -----------------------------------------------------------------------------
drop policy if exists carts_select_own on public.carts;
create policy carts_select_own on public.carts
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists carts_insert_own on public.carts;
create policy carts_insert_own on public.carts
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists carts_update_own on public.carts;
create policy carts_update_own on public.carts
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists carts_delete_own on public.carts;
create policy carts_delete_own on public.carts
  for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists cart_items_select_own on public.cart_items;
create policy cart_items_select_own on public.cart_items
  for select to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

drop policy if exists cart_items_insert_own on public.cart_items;
create policy cart_items_insert_own on public.cart_items
  for insert to authenticated
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

drop policy if exists cart_items_update_own on public.cart_items;
create policy cart_items_update_own on public.cart_items
  for update to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

drop policy if exists cart_items_delete_own on public.cart_items;
create policy cart_items_delete_own on public.cart_items
  for delete to authenticated
  using (exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid()));

-- -----------------------------------------------------------------------------
-- 13. orders — read for owner/admin; all writes are server-side only.
-- -----------------------------------------------------------------------------
drop policy if exists orders_select_own_or_admin on public.orders;
create policy orders_select_own_or_admin on public.orders
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- No INSERT policy: orders are created by the backend using the service role,
-- which is the only path that can validate prices and reserve stock atomically.

-- No UPDATE/DELETE policy: state transitions are enforced by the backend and
-- additionally protected by trg_guard_order_mutation.

-- -----------------------------------------------------------------------------
-- 14. order_items — read-only for owner/admin.
-- -----------------------------------------------------------------------------
drop policy if exists order_items_select_own_or_admin on public.order_items;
create policy order_items_select_own_or_admin on public.order_items
  for select to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- -----------------------------------------------------------------------------
-- 15. payments — read-only for the payer/admin; writes are server-side only.
-- -----------------------------------------------------------------------------
drop policy if exists payments_select_own_or_admin on public.payments;
create policy payments_select_own_or_admin on public.payments
  for select to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- -----------------------------------------------------------------------------
-- 16. payment_events / payment_status_history / order_status_history
--      No policies for payment_events at all => only the service role can read
--      or write raw provider payloads (they may contain sensitive data).
-- -----------------------------------------------------------------------------
drop policy if exists payment_status_history_select on public.payment_status_history;
create policy payment_status_history_select on public.payment_status_history
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.payments p
       join public.orders o on o.id = p.order_id
       where p.id = payment_id and o.user_id = auth.uid()
    )
  );

drop policy if exists order_status_history_select on public.order_status_history;
create policy order_status_history_select on public.order_status_history
  for select to authenticated
  using (
    public.is_admin()
    or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- -----------------------------------------------------------------------------
-- 17. coupons — administrators only (no policy for anyone else => denied).
-- -----------------------------------------------------------------------------
drop policy if exists coupons_admin_all on public.coupons;
create policy coupons_admin_all on public.coupons
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- 18. reviews
-- -----------------------------------------------------------------------------
drop policy if exists reviews_public_read on public.reviews;
create policy reviews_public_read on public.reviews
  for select to public
  using (
    is_published
    or user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.products p
       where p.id = product_id and p.seller_id = public.current_seller_id()
    )
  );

drop policy if exists reviews_insert_own on public.reviews;
create policy reviews_insert_own on public.reviews
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists reviews_update_own on public.reviews;
create policy reviews_update_own on public.reviews
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

drop policy if exists reviews_delete_own on public.reviews;
create policy reviews_delete_own on public.reviews
  for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- 19. notifications
-- -----------------------------------------------------------------------------
drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own on public.notifications
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists notifications_delete_own on public.notifications;
create policy notifications_delete_own on public.notifications
  for delete to authenticated
  using (user_id = auth.uid());

-- No INSERT policy: notifications are created by the backend only.

-- -----------------------------------------------------------------------------
-- 20. seller_payouts
-- -----------------------------------------------------------------------------
drop policy if exists seller_payouts_seller_read on public.seller_payouts;
create policy seller_payouts_seller_read on public.seller_payouts
  for select to authenticated
  using (public.is_admin() or seller_id = public.current_seller_id());

-- No write policy: payouts are created by the backend only.

-- -----------------------------------------------------------------------------
-- 21. Least-privileged function execution
--      Default PostgreSQL grants EXECUTE on functions to PUBLIC, which would let
--      anon/authenticated call mutating SECURITY DEFINER functions directly.
-- -----------------------------------------------------------------------------
revoke execute on all functions in schema public from public, anon, authenticated;

grant execute on function public.set_updated_at() to public, anon, authenticated;
grant execute on function public.assert_non_negative_amount(numeric, text) to public, anon, authenticated;
grant execute on function public.has_role(uuid, public.user_role) to anon, authenticated;
grant execute on function public.is_admin(uuid) to anon, authenticated;
grant execute on function public.has_any_role(public.user_role) to anon, authenticated;
grant execute on function public.current_seller_id() to anon, authenticated;
grant execute on function public.is_approved_seller(uuid) to anon, authenticated;
grant execute on function public.available_to_sell(uuid) to anon, authenticated;
grant execute on function public.handle_new_user() to public, anon, authenticated;
grant execute on function public.sync_profile_email() to public, anon, authenticated;
grant execute on function public.enforce_payment_success_fields() to public, anon, authenticated;
grant execute on function public.log_payment_status_change() to public, anon, authenticated;
grant execute on function public.log_order_status_change() to public, anon, authenticated;
grant execute on function public.guard_user_roles() to public, anon, authenticated;
grant execute on function public.guard_seller_status() to public, anon, authenticated;
grant execute on function public.guard_product_status() to public, anon, authenticated;
grant execute on function public.guard_order_mutation() to public, anon, authenticated;

-- Deliberately NOT granted to anon/authenticated:
--   reserve_stock, release_stock, consume_stock, redeem_coupon, refresh_seller_rating
-- They remain callable only by postgres / the service role (backend).

-- -----------------------------------------------------------------------------
-- 22. Re-check that anonymous and authenticated cannot touch auth.users
-- -----------------------------------------------------------------------------
revoke all on auth.users from anon, authenticated;
revoke all on auth.roles   from anon, authenticated;
