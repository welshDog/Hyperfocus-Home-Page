# 🤖 Claude Code — WelshDog Designs New Shop Build

> Read this entire file before writing a single line of code. This is your mission briefing.

---

## Who You Are Building For

Lyndon Williams — dyslexic maker, AI agent architect, and founder of WelshDog Designs and Hyperfocus Zone Ltd (S. Wales, UK). Lyndon builds tools for neurodivergent people and sells original 3D printed products, personalised gifts, and a white-label shop service. He talks in a playful, direct "broski" tone but ships clean, professional work.

---

## What You Are Building

A full production e-commerce and creator brand site for **WelshDog Designs** — a neurodivergent-first shop, blog, and white-label service platform. The full plan is in `WELSHDOG-SHOP-PLAN.md` in this repo. Read it now.

The North Star: someone lands on the homepage and within 10 seconds knows — this person makes original stuff, has a genuine story, and is selling the machine that powers it all.

---

## ✅ Current Repo Reality — updated 2026-12-17

This file contains the original build brief, but the repo is no longer at Phase 1.
**`AGENT-START.md` is the up-to-date status** (products, prices, Christmas
switch-off, Messenger ordering, no Teemill). Read it first; it wins over this file.

Quick facts as of 2026-12-17: 62 of 82 products live, every product handmade by
Lyndz (Teemill no longer used), card payments off so orders come in on
Messenger, Christmas items hide themselves after 25 Dec.

Current ground truth:

- core shop, blog, admin, HyperImport, and webhook work are already shipped
- the homepage footer playlist player is now live
- `playlist_tracks` plus Supabase Storage bucket `music` are already wired and working
- the last real bug was a path mismatch between `playlist_tracks.audio_path` and `storage.objects.name`
- that playback mismatch is now fixed
- the repo uses a root-level layout (`app/`, `components/`, `lib/`, `types/`), with no `src/`

Shipped 2026-07-02 (do not rebuild):

- `/admin/tracks` — playlist metadata editing with `storage_exists` badge
- `npm run audit:playlist` — CLI guardrail catching Storage/DB path drift

No approved next feature — ask the human first.

Current source docs, in order:

1. `AGENT-START.md`
2. `docs/superpowers/specs/2026-07-01-playlist-admin-cli-audit-design.md`
3. this file

If this file conflicts with `AGENT-START.md` or the newer playlist spec, the newer docs win.

---

## Repo & Stack

- **Repo:** `welshDog/Hyperfocus-Home-Page` (this repo)
- **Hosting:** Vercel
- **Admin:** Custom Mission Control at `/admin` — hidden, Supabase auth protected

---

## Existing Assets in This Repo — Use Them

```
scripts/teemill-backup/
  blogs/        ← 26 .md blog posts — import ALL of these into content/blog/
  pages/        ← 7 backed-up site pages — use for copy/content reference
  seo/          ← seo_data.csv with 33 rows — use for meta tags and sitemap
  manifest.csv  ← full backup manifest for verification
```

These are real content assets. Do NOT ignore them or create placeholder content when real content is available.

---

## Design Rules — Do Not Break These

- **Primary colour:** `#01696f` (Hyperfocus teal) — used for CTAs, accents, active states
- **No gradient buttons** — solid filled or outlined only
- **No icon-in-coloured-circle pattern** — that's generic AI slop
- **Product cards:** white/dark card surface with subtle shadow elevation — no coloured left borders
- **Typography:** Space Grotesk for headings, Inter for body — never fall back to system fonts
- **Mobile first** — 375px base, scale up. Touch targets minimum 44x44px
- **Dark mode first** for Mission Control — light mode for public shop
- **No walls of text** — neurodivergent-friendly means clear hierarchy, short paragraphs, scannable sections
- **Brand voice in copy:** direct, warm, a little cheeky — "built for brains that don't switch off", not corporate fluff

---

## Environment Variables

Do not create `.env.local` itself. `.env.local.example` lists the required vars.

---

## How to Work

1. **Read `WELSHDOG-SHOP-PLAN.md` first** — it is the source of truth
2. **Use real content** — pull from backup files in `scripts/teemill-backup/` not placeholders
3. **Ask before inventing** — if something is unclear (a price, a copy line, a colour), ask Lyndon rather than making something up
4. **Commit after each major milestone** — one commit per component group or page built
5. **TypeScript strict** — no `any` types, full type safety throughout
6. **No console.logs in production code** — use proper error handling
7. **Test the happy path first** — get it working, then handle edge cases

---

## Done Means Done

A feature is only "done" when:
- It renders correctly in both light and dark mode
- It works on mobile (375px) without horizontal scroll
- It is connected to real Supabase data (not hardcoded mock data)
- TypeScript has no errors
- The component has clear, typed props
