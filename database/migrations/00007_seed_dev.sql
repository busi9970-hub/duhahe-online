-- =============================================================================
-- DUHAHE.ONLINE — Migration 00007
-- Development seed data
-- =============================================================================
-- Destructive: NO (idempotent INSERT ... ON CONFLICT DO NOTHING)
-- Re-runnable: YES
--
-- ⚠ PRODUCTION SAFETY
--   This file contains fixture data only. It refuses to run when the database
--   has been marked as production with:
--       select set_config('app.env', 'production', false);
--   Apply it to development / staging only.
--
--   Demo USER accounts are intentionally NOT seeded here: profiles and roles are
--   created by the auth.users trigger. Create test users through the Auth API
--   (or supabase/auth helpers) so password hashing and email verification behave
--   exactly as they do in production.
-- =============================================================================

do $$
begin
  if current_setting('app.env', true) = 'production' then
    raise exception 'refusing to seed: app.env is production';
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- Categories (root + children)
-- -----------------------------------------------------------------------------
insert into public.categories (name, slug, description, position, parent_id, is_active)
values
  ('Electronics',   'electronics',   'Phones, computers, audio and accessories', 1, null, true),
  ('Fashion',       'fashion',       'Clothing, shoes and jewellery',            2, null, true),
  ('Home & Garden', 'home-garden',   'Furniture, decor and garden supplies',     3, null, true),
  ('Health & Beauty','health-beauty','Personal care and wellness',               4, null, true),
  ('Groceries',     'groceries',     'Food and household essentials',            5, null, true),
  ('Sports',        'sports',        'Fitness and outdoor equipment',            6, null, true)
on conflict (slug) do nothing;

-- Children (resolved by slug so parent_id stays correct on re-runs)
insert into public.categories (name, slug, description, position, parent_id, is_active)
select v.name, v.slug, v.description, v.position, p.id, true
  from (values
    ('Smartphones',    'smartphones',    'Mobile phones and tablets', 1),
    ('Laptops',        'laptops',        'Notebooks and ultrabooks',  2),
    ('Audio',          'audio',          'Headphones and speakers',   3),
    ('Men''s Clothing','mens-clothing',  'Menswear',                  1),
    ('Women''s Clothing','womens-clothing','Womenswear',              2),
    ('Kitchen',        'kitchen',        'Cookware and appliances',   1),
    ('Skincare',       'skincare',       'Skin and hair care',        1)
  ) as v(name, slug, description, position)
  join public.categories p on p.slug = case
      when v.slug in ('smartphones','laptops','audio')            then 'electronics'
      when v.slug in ('mens-clothing','womens-clothing')          then 'fashion'
      when v.slug = 'kitchen'                                     then 'home-garden'
      when v.slug = 'skincare'                                    then 'health-beauty'
    end
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- Sample coupons
-- -----------------------------------------------------------------------------
insert into public.coupons
  (code, type, value, min_order_amount, max_uses, starts_at, expires_at, is_active)
values
  ('WELCOME10', 'PERCENTAGE', 10, 20,   null, now(), now() + interval '1 year',  true),
  ('SAVE5',     'FIXED',       5,  10,  1000, now(), now() + interval '6 months', true),
  ('LAUNCH2',   'FIXED',      15,  75,   500, now(), now() + interval '3 months', true)
on conflict (code) do nothing;
