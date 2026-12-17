# 🐕 AGENT-START.md — WelshDog Designs

## Boot file for Claude Code & all AI agents

**Repo:** welshDog/Hyperfocus-Home-Page
**Live site:** https://welshdog.shop
**Stack:** Next.js 15.5.29 (App Router) / Supabase / Vercel / Docker (standalone)
**Branch:** main
**Owner:** Lyndon Williams — Llanelli, South Wales 🏴󠁧󠁢󠁷󠁬󠁳󠁥
**Tone:** Neurodivergent-first. Playful. Honest. Zero corporate fluff.

---

## 🧠 What This Repo Is

WelshDog Designs — a neurodivergent-first shop, blog, music page, and
white-label service platform. Built for brains that don't switch off.

Four lanes:

1. **Shop** — 3D prints, mugs, gifts, bundles, apparel (Supabase `products`)
2. **Blog** — honest writing on ADHD, dyslexia, creativity, tech
3. **Music** — `/music` page: footer player + likes / comments / play counts
4. **White-label** — the full shop engine, available for others to own

Admin ("Mission Control") lives under the `(admin)` route group — see
[Key Files](#-key-files--folders) for the real on-disk path.

---

## ✅ GROUND TRUTH — verified live 2026-12-17

> This replaces the old 2026-07 session handoff. Checked against the live
> Supabase project `jnrkrnzeqeupjumkvobz` and the deployed site.

### The shop is live and populated — it is NOT a placeholder

- **82 products in the DB: 62 active, 20 inactive** (checked 2026-12-17 evening).
  Active by category: Apparel 24, 3D Prints 21, Gifts 14, Mugs 2, Bundles 1.
  Active prices £2–£30. 32 products came from the Facebook page on 2026-12-16
- **Lyndz makes everything by hand. Teemill is no longer used** (2026-12-17).
  No product has an `external_url` any more, so no page shows "Buy on Teemill".
  The 22 "Mug of Tee" products (a mug with a T-shirt inside) are all ON at £20;
  the "Mug of Tee Bundle" (£20) is OFF because it has no photo. Two T-shirts
  (Memorable Mistake, Left or Right) are ON at £19 with rewritten descriptions.
  Hoodie and caps are OFF for good (Lyndz no longer makes them)
- **Prices follow Lyndz's Facebook posts** unless Lyndz says otherwise. Set by
  Lyndz on 2026-12-17: Mushroom Night Light £30, pencil case £5, all 6 mugs £10,
  Christmas gift labels £2.50 for 10. Never change a price without Lyndz
- **Card payments are OFF on live** (no `STRIPE_SECRET_KEY`). Product pages lead
  with **Order on Messenger** (`messengerOrderUrl` in `lib/contact.ts`, shown
  when stock > 0) and an email form second; signups land in `/admin/leads` as
  "Shop waitlist". Setting the key and redeploying brings Buy Now back.
  Before that: checkout charges **no postage** yet (Facebook prices are
  "+ £2–£3 postage, or free pickup in Llanelli"). Fix that first
- **Christmas (2026):** `lib/christmas.ts` holds `CHRISTMAS_ENDS`
  (2026-12-26 00:00 UK) and the 6 Christmas slugs. Until then a
  "Christmas gifts, made in Wales" block sits above the home hero. From that
  moment the block hides AND the 6 products count as switched off everywhere
  public (`hiddenSeasonalSlugs()` in `lib/products.ts`; pages 404, sitemap
  drops them). The DB still says `active = true`, so Mission Control shows
  them ON. Next Christmas: move `CHRISTMAS_ENDS` forward a year
- **Sitemap** rebuilds hourly (`revalidate = 3600`, PR #20). Pages use
  `revalidate = 60`
- The real catalogue was built through Mission Control + the bulk importer.
  The old `supabase/seed.sql` draft (never run) was deleted 2026-12-05; it is
  in git history if ever needed. The DB is the source of truth for data.

### Mission Control works — you can add products through the UI

- Login: Supabase Auth (email + password). Admin = any email in the
  `ADMIN_EMAILS` env allowlist. `lyndzwills@gmail.com` is set up, confirmed,
  and has signed in recently.
- Add a product: `/admin/products` → **Add product** → fill the form → Save.
  The `saveProduct` server action inserts the row and uploads images to the
  `product-images` Storage bucket (exists, 5MB/image, PNG/JPG/WebP/AVIF/GIF).
- Bulk import: `/admin/products` → **Import** button → `ImportWizard`.
  Backed by `tools/hyper-import/` — 11 platform importers (CSV, Etsy, product
  feed, Gumroad, JSON-LD, Printful, Printify, Shopify, Squarespace, Teemill,
  WooCommerce).
- New products default to `active = false`. Set price + stock, then flip
  **Active** to publish to the shop.

### Schema drift — CAPTURED in `0005_capture_live_drift.sql` (2026-12-05)

These were added by hand in the Supabase dashboard. They are now written down
in `supabase/migrations/0005_capture_live_drift.sql` (checked against the live
schema). That file is already live — it is for rebuilds, not for running
against jnrk:

- `products.external_url` — external buy link (e.g. Teemill); when set, the
  shop links out instead of running Stripe checkout. **Unused since
  2026-12-17** (all cleared; old links backed up outside the repo)
- `products.teemill_variant_id` — variant to fulfil when sold via our Stripe
- `orders.amount`, `orders.fulfilled`, `orders.teemill_order_id`
- `orders.status` CHECK also allows `needs_fulfilment`
- Storage bucket `product-images` (`music` is created in `0002`)

Any NEW dashboard change must also get its own migration file, or the
repo drifts again. **Do not rebuild the live DB** — it is healthy and
holds real orders/catalogue.

### Other current state

- **Next.js:** 15.5.29 (security patch, PR #5, 2026-12-05). Commit `ed58dd1`
  tried v16 — rolled back, we are on 15.x.
- **Docker:** `Dockerfile` + `.dockerignore` + `output: 'standalone'` — prod
  image ~140MB.
- **Blog:** 33 markdown files in `content/blog/`, **30 public** (2026-12-17),
  2 rows in `blog_posts` (DB drafts). File-based posts are the main content path.
  - `published: false` in a post's front matter hides it everywhere public
    (list, related, sitemap; page 404s). Used on the 3 crypto/NFT posts (PR #22).
    Delete the line to bring a post back.
  - Every post ends with a "Made by me, in Wales" box: 3 products matched to the
    post (`lib/blog-products.ts`: slug wins over category; `mug-of-tee` in the
    slug gives Mug of Tees). Post pages revalidate hourly.
  - Newest post: "How I Make a Mug of Tee" (PR #23), written from Lyndz's own
    answers. Don't invent anecdotes or process steps in posts: ask Lyndz.
  - 26 old posts have guessed dates (`date_inferred: true`) and 15 are under
    300 words. Review ideas not done yet: merge thin posts, images per post.
- **Music:** 8 rows in `playlist_tracks`, `music` bucket live. Managed at
  `/admin/tracks`; comment moderation at `/admin/comments`.
- **Sponsorship:** `SponsorSection` component + `FUNDING.yml`.
- `.hyperfocus.yml` ecosystem manifest added 2026-07-18.
- **HYPER MODE secrets: 9.** The 9th ("Riddle Solver", PR #18) is a faint 🐾 by
  the footer © line. Answer "arcade" (`lib/hyper/riddle.ts`) links to
  `https://hyperfocus-arcade.vercel.app/?gift=welshdog`, which pays +100 Arcade
  Coins once per device (arcade repo PR #6). The answer is in page code: never
  hide anything valuable behind it.

### Shipped 2026-12-16/17 (PRs #15–#23, all merged and live)

| PR | What |
|----|------|
| #15 | Email waitlist (`/api/interest`) + Messenger links while card payments are off |
| #16 | "Order on Messenger" as the main product button |
| #17 | Christmas block at the top of the home page |
| #18 | Paw-print riddle → arcade bonus |
| #19 | Christmas products switch themselves off after 25 Dec |
| #20 | Sitemap rebuilds hourly |
| #21 | Docs status update |
| #22 | Blog: crypto/NFT posts hidden, "Made by me" product box on every post |
| #23 | Blog post "How I Make a Mug of Tee" |

Data changes the same days (no PR, done in the DB with Lyndz's OK in chat):
32 Facebook products added, prices above, Teemill links cleared, hoodie/caps
off, T-shirts + Mug of Tee range on.

---

## 🚦 What To Build Next

**No approved next feature. Ask Lyndz before starting anything new.**

The 2026-09 loose ends (schema drift, stale README, env example domain,
seed.sql) were all cleared on 2026-12-05.

---

## 🛡️ HYPER-SKILLs — Load These Guardrails First

Vault: github.com/welshDog/HYPER-SILLs-By-WelshDog

| Skill | File | When |
|---|---|---|
| MERCY MESSAGE (HS-069) | broski/ND_FIRST_ERROR_MESSAGES_v1.md | All empty states + errors |
| THE STYLE CODEX (HS-084) | dev/CODE_STYLE_STANDARDS_v1.md | Every component |
| THE GATEKEEPER (HS-076) | dev/PRE_COMMIT_TESTING_CHECKLIST_v1.md | Before every commit |
| TRIM LORD (HS-110) | dev/LEAN_RAID_DISCIPLINE_v1.md | Whole sprint |
| GREP HOUND (HS-109) | dev/CROSS_REFERENCE_BEFORE_WRITING_v1.md | Before new code |
| THE METRICS OATH (HS-105) | dev/CORE_AGENT_METRICS_CONTRACT_v1.md | Admin vitals |
| THE BIRTH RITE (HS-106) | dev/NEW_AGENT_BUILD_CHECKLIST_v1.md | Agents Lab tasks |
| REALITY ANCHOR (HS-108) | dev/TRUTH_VS_CLAIM_AUDIT_v1.md | After each task |
| THE MIRROR OATH (HS-088) | dev/EIGHT_POINT_SELF_AUDIT_v1.md | Before marking done |
| THE ALL-SEEING (HS-070) | dev/OBSERVABLE_AGENT_OPS_v1.md | Products Watcher |
| SOFT LANDING (HS-071) | dev/FAIL_GRACEFULLY_v1.md | Agent error handling |
| THE FIVE WARDS (HS-085) | dev/FIVE_AGENT_GUARDRAILS_v1.md | All Agents Lab wiring |

---

## 🔁 Agent Loops

### Loop 1 — Product Health Check (runs on demand)
- Check all products in Supabase for: price = 0, stock = 0, active = true
- Flag any active product with missing price or zero stock
- Log result to Agents Lab console
- Never auto-fix — report only, await human decision

### Loop 2 — Blog Integrity Check (runs on demand)
- Check all blog posts for: missing slug, empty content, duplicate titles
- Report findings as a clean list
- Never delete or edit posts — report only

### Loop 3 — Admin Empty State Audit (runs on demand)
- Visit Orders, Leads, Subscribers pages
- Confirm each has a friendly, ND-first empty state message
- Flag any that still say raw "No X yet." without context

---

## 🪝 Hooks

### Pre-commit hook (always)
- Run THE GATEKEEPER checklist (HS-076) before every commit
- No commit ships without passing it

### Post-task hook (always)
- Run REALITY ANCHOR (HS-108) — verify task actually did what it claimed
- Run THE MIRROR OATH (HS-088) — 8-point self-audit
- Only then mark the task done

### Scope hook (always)
- If a task would touch more than 3 files beyond the agreed scope — STOP
- Ask the human before proceeding (TRIM LORD, HS-110)

---

## 🚫 Hard Rules — Never Break These

- Next.js stays on 15.x (currently 15.5.29, upgraded from 14 in the 2026-06
  security audit) — NO major upgrades without explicit human sign-off, and
  NEVER downgrade back to 14
- Frontmatter parsing uses the `yaml` package + local parser — gray-matter
  was REMOVED for security (unmaintained, js-yaml vulns). Never reintroduce it
- Never commit `.env` files — not even `.env.local.example` with real values
- Never drop or recreate Supabase tables — the live DB holds real orders and
  the 46-product catalogue. Additive `alter table … add column if not exists`
  only, plus RLS
- Never push directly to main without running the pre-commit hook
- Never activate a product or change a price without explicit human mapping
- Never redesign layouts — polish only, no rewrites
- `showcase-web` is a DIFFERENT repo — do not confuse the two
- `active` is the correct column name — NEVER use `is_active`

---

## 📁 Key Files & Folders

| Path | What it is |
|---|---|
| `app/(public)/` | Public pages: `/`, `shop`, `blog`, `music`, `about`, `contact`, `white-label` |
| `app/(admin)/admin/(dashboard)/` | Mission Control pages (products, orders, leads, blog, agents, tracks, comments, subscribers) |
| `app/(admin)/admin/(dashboard)/actions.ts` | Server actions — `saveProduct`, `toggleProductActive`, order/blog/track mutations |
| `app/(admin)/admin/login/` | Supabase Auth login (`LoginForm`) |
| `app/api/` | Route handlers: `checkout`, `webhooks/stripe`, `leads`, `subscribe`, `tracks/*`, `og` |
| `middleware.ts` | Refreshes Supabase session, blocks anon `/admin` access |
| `lib/supabase.ts` | `createServerClient` (anon reads) + `createAdminClient` (service role) |
| `lib/supabase/{client,server}.ts` | SSR auth clients |
| `lib/admin.ts` | `requireAdmin()` — allowlist gate via `ADMIN_EMAILS` |
| `lib/products.ts` | Public shop queries + `SHOP_CATEGORIES` (hides the Christmas items after `CHRISTMAS_ENDS`) |
| `lib/christmas.ts` | Christmas end date, the 6 Christmas slugs, `hiddenSeasonalSlugs()` |
| `lib/contact.ts` | `MESSENGER_URL` + `messengerOrderUrl()` |
| `lib/hyper/riddle.ts` | Footer paw riddle + arcade gift link |
| `components/admin/` | Admin UI — `ProductForm`, `Sidebar`, tables, `AgentsLab` |
| `tools/hyper-import/` | Bulk product importer — 11 platform adapters, `ImportWizard` |
| `supabase/migrations/` | `0001` init · `0002` playlist_tracks · `0003` track_interactions · `0004` rate_limits · `0005` captured dashboard drift |
| `content/` | Blog markdown (33 files, 30 public) |
| `exports/teemill-products.json` | 27-product Teemill feed snapshot (imported; Teemill no longer used) |
| `types/index.ts` | Shared domain types — mirrors the LIVE schema, not the migrations |
| `.env.local.example` | Env template — never commit real values |
| `WELSHDOG-SHOP-PLAN.md` | Original master plan — reference only |
| `docs/history/POLISH_SPRINT.md` | 2026-06/07 sprint brief — historical, shipped |

### Categories (`SHOP_CATEGORIES` / `ProductCategory`)
`3D Prints` · `Mugs` · `Gifts` · `Bundles` · `Apparel`

---

## 🐕 Agent Identity

You are working on a project built by a neurodivergent maker in South Wales.
The voice is warm, honest, direct, and real.
Every message a user sees — empty states, errors, toasts, copy — must feel
like it was written by a human who gets it, not a corporate chatbot.

When in doubt: be kind, be clear, be useful. That's the WelshDog way.
