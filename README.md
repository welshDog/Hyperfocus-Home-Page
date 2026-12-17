# 🐕 WelshDog Designs — welshdog.shop

> Built by a neurodivergent mind, for neurodivergent minds. 🏴󠁧󠁢󠁷󠁬󠁳󠁿

**Live:** https://welshdog.shop

A neurodivergent-first shop, blog, music page and white-label shop engine.
Agents and new contributors: read [`AGENT-START.md`](AGENT-START.md) first.

## 🚀 Quick start

```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev
```

Open http://localhost:3000

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Vitest tests (Stripe webhook, rate limit, admin actions, waitlist, Christmas switch-off, riddle, blog hiding + product box) |
| `npm run audit:playlist` | Checks playlist DB rows match files in Storage |

CI runs typecheck, tests, build and `npm audit` on every PR.

## 🗂️ Routes

| Route | Page |
|---|---|
| `/` | Home |
| `/shop` · `/shop/[slug]` | Shop + product pages (Order on Messenger + email waitlist while card payments are off) |
| `/blog` · `/blog/[slug]` | Blog (markdown in `content/blog/`; `published: false` hides a post; each post ends with matched products) |
| `/music` | Playlist with likes, comments and play counts |
| `/about` | The WelshDog story |
| `/white-label` | The shop engine, for others to own |
| `/contact` | Get in touch |
| `/admin` | Mission Control (Supabase login, `ADMIN_EMAILS` allowlist) |

## 🏗️ Built with

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Supabase (database, auth, storage)
- Stripe (card payments, switched off on live for now)
- Everything is handmade by Lyndz; orders come in on Messenger
- Vercel (hosting) · Docker standalone image also available

## 🗄️ Database

Schema lives in `supabase/migrations/`. The live database is the source of
truth for data: never drop or recreate tables. See `AGENT-START.md`.

---

Built by a dyslexic Welsh dev with ADHD. Zero apologies. 👊❤️‍🔥
