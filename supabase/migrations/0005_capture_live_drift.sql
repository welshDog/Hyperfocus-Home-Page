-- 0005_capture_live_drift: write down changes that were made by hand in the
-- Supabase dashboard so a rebuild from migrations matches the live DB.
--
-- ALREADY LIVE on project jnrkrnzeqeupjumkvobz. You do NOT need to run this
-- against the live DB. It exists so a fresh/rebuilt DB gets the same shape.
-- Column list checked against the live PostgREST schema on 2026-12-05.
--
-- Strictly additive + re-runnable: "if not exists" everywhere, the bucket
-- upsert only rewrites the same settings, and the status check is swapped for
-- one that allows every status the code writes.

-- ── products: external buy link + Teemill variant to fulfil ──
alter table public.products add column if not exists external_url text;
alter table public.products add column if not exists teemill_variant_id text;

-- ── orders: amount paid + fulfilment tracking ──
alter table public.orders add column if not exists amount numeric;
alter table public.orders add column if not exists fulfilled boolean not null default false;
alter table public.orders add column if not exists teemill_order_id text;

-- ── orders.status: allow needs_fulfilment (self-fulfilled items) ──
-- 0001 created this as an inline check, which Postgres names orders_status_check.
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check
  check (status in ('pending','paid','needs_fulfilment','fulfilled','cancelled','refunded'));

-- ── Storage: product images uploaded from Mission Control ──
-- Public read (shop images), 5 MB per file. Uploads go through the service
-- role in a server action, so no storage policies are needed.
insert into storage.buckets (id, name, public, allowed_mime_types, file_size_limit)
values (
  'product-images', 'product-images', true,
  array['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'image/gif'],
  5242880
)
on conflict (id) do update
set public = excluded.public,
    allowed_mime_types = excluded.allowed_mime_types,
    file_size_limit = excluded.file_size_limit;
