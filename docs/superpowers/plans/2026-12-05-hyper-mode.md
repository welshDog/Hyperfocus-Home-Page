# HYPER MODE + easter eggs Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make welshdog.shop shareable: slick default motion for everyone, a lazy-loaded HYPER MODE switch for the loud layer, and 8 easter eggs with a tracker and badge.

**Architecture:** Layer 1 is CSS (scroll-driven animations, `@supports`-guarded) plus two small client components (view-transition navigation, card tilt). Layer 2 is a `HyperSwitch` that writes a tiny `localStorage` store; when on, `next/dynamic` loads `HyperLayer` (particles, cursor trail, sound, confetti). Layer 3 is an egg registry over the same store, with detectors mounted once in the public layout.

**Tech Stack:** Next 15 App Router, React 18, Tailwind 3, Vitest (node env). Web Audio API, Canvas 2D, View Transitions API, CSS `animation-timeline`. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-05-hyper-mode-design.md`

## Global Constraints

- No new runtime dependencies. HYPER MODE code is only loaded via `next/dynamic(..., { ssr: false })` when the switch is ON.
- `prefers-reduced-motion: reduce`: no particles, trail, glitch, tilt, shake or scroll reveal; HYPER MODE still toggles colours and eggs still work.
- Sound only after HYPER MODE is ON, and never while muted. Muted is the default (`muted: true` until the visitor unmutes).
- Nothing flashes more than 3 times a second.
- Buy → Stripe redirect is never delayed more than 300ms.
- Content is never hidden when a feature is unsupported (scroll reveal starts from visible in non-supporting browsers).
- Public layout only. `app/(admin)` untouched.
- Teal `#01696f` stays primary. No gradient buttons, no icon-in-coloured-circle.
- Touch targets ≥ 44px; 375px with no horizontal scroll; light and dark both work.
- No `any`, no `console.log` in production code (the deliberate console egg uses `console.info` once).
- storage keys: `wd-hyper` (`'on' | 'off'`), `wd-hyper-muted` (`'1' | '0'`), `wd-eggs` (JSON string array of egg ids).

## Review Focus

1. `localStorage` unavailable or throwing (Safari private mode, blocked storage): the site must work, state just isn't remembered. Tested in Task 4.
2. Corrupt `wd-eggs` value (not JSON, not an array, unknown ids): treated as empty/filtered, never crashes. Tested in Task 4.
3. Typing "broski" or the Konami code inside an input/textarea (contact form, subscribe form) must NOT trigger eggs. Tested in Task 7.
4. Modified clicks (ctrl/cmd/shift/middle), `target="_blank"`, external links, hash links and downloads must bypass the view-transition navigation. Tested in Task 2.
5. Hydration: the switch must render the same on server and first client paint (OFF), then read storage after mount; no hydration warning. Checked manually in Task 5.

---

## PR 1: default effects (branch `feat/hyper-mode`)

### Task 1: CSS motion layer + site URL fix

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx` (fallback `https://welshdog.designs` → `https://welshdog.shop`)
- Modify: `app/(public)/page.tsx`, `components/shop/ProductCard.tsx` (add classes only)

- [ ] **Step 1:** Add to `globals.css` inside `@supports (animation-timeline: view())` and `@media (prefers-reduced-motion: no-preference)`: class `.reveal` with `animation: wd-reveal linear both; animation-timeline: view(); animation-range: entry 0% cover 25%`, keyframes from `opacity:0; translate: 0 24px` to none. Add `.shimmer-text` (teal → brand-200 → teal `background-clip:text`, 6s ease-in-out infinite, disabled under reduced motion).
- [ ] **Step 2:** Apply `.reveal` to the home page `<section>`s after the hero, and `.shimmer-text` to the hero "don't switch off" span.
- [ ] **Step 3:** Fix the `siteUrl` fallback in `app/layout.tsx`.
- [ ] **Step 4:** Run `npm run typecheck && npm run build`. Expected: both pass.
- [ ] **Step 5:** Commit `feat(fx): scroll reveal + hero shimmer; fix site url fallback`.

### Task 2: view-transition navigation + product image morph

**Files:**
- Create: `lib/hyper/links.ts`, `components/fx/ViewTransitions.tsx`
- Modify: `app/(public)/layout.tsx`, `components/shop/ProductCard.tsx`, `components/shop/ProductGallery.tsx`, `app/globals.css`
- Test: `tests/hyper-links.test.ts`

**Interfaces:**
- Produces: `shouldTransition(a: { href: string; target: string; download: boolean }, e: { button: number; metaKey: boolean; ctrlKey: boolean; shiftKey: boolean; altKey: boolean; defaultPrevented: boolean }, origin: string, currentPath: string): string | null` returns the internal path+search to navigate to, or `null` to let the browser handle it.
- Produces: `productVtName(slug: string): string` → `'p-' + slug` with any char outside `[a-z0-9-]` replaced by `-`.

- [ ] **Step 1: failing tests** in `tests/hyper-links.test.ts`:
  - internal `/shop` plain left click → `'/shop'`
  - `ctrlKey`, `metaKey`, `shiftKey`, `button: 1` → `null` each
  - `target: '_blank'`, `download: true` → `null`
  - `https://github.com/x` with origin `https://welshdog.shop` → `null`
  - `/blog#top` when currentPath is `/blog` → `null` (same-page hash)
  - `/shop?category=Mugs` → `'/shop?category=Mugs'`
  - `defaultPrevented: true` → `null`
  - `productVtName('Mug of Tee!')` → `'p-mug-of-tee-'`; `productVtName('3d-cat')` → `'p-3d-cat'`
- [ ] **Step 2:** `npx vitest run tests/hyper-links.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3:** Implement `lib/hyper/links.ts` (lowercase the slug before replacing).
- [ ] **Step 4:** Implement `ViewTransitions` (client, renders `null`): when `document.startViewTransition` exists and reduced motion is not set, a capture-phase `click` listener on `document` finds the closest `a[href]`, calls `shouldTransition`, and if non-null calls `preventDefault()` then `document.startViewTransition(() => new Promise<void>(res => { pendingRef.current = res; router.push(path) }))`. A `usePathname`/`useSearchParams` effect resolves `pendingRef` after the route changes; a 2s timeout resolves it as a safety net. Wrap the `useSearchParams` user in `<Suspense>` in the layout.
- [ ] **Step 5:** Set `style={{ viewTransitionName: productVtName(product.slug) }}` on the ProductCard image wrapper and on the ProductGallery main image wrapper (gallery gets a new optional `slug?: string` prop, passed from `app/(public)/shop/[slug]/page.tsx`). CSS: `::view-transition-old(root), ::view-transition-new(root) { animation-duration: 220ms }`.
- [ ] **Step 6:** `npm test && npm run typecheck`. Expected: all pass.
- [ ] **Step 7:** Commit `feat(fx): view-transition page navigation + product image morph`.

### Task 3: product card tilt + shine

**Files:**
- Create: `components/fx/TiltCard.tsx`
- Modify: `components/shop/ProductCard.tsx`, `app/globals.css`

**Interfaces:**
- Produces: `TiltCard({ children, className }: { children: React.ReactNode; className?: string })` client wrapper.

- [ ] **Step 1:** Implement: on `pointermove` (only `pointerType === 'mouse'`, and only when `matchMedia('(prefers-reduced-motion: no-preference)')`), set CSS vars `--rx`, `--ry` (max ±6deg) and `--mx`, `--my` (percent) via `requestAnimationFrame`; reset on `pointerleave`. CSS `.tilt { transform: perspective(800px) rotateX(var(--rx,0)) rotateY(var(--ry,0)); transition: transform 150ms }` and a `::after` radial-gradient sheen at `--mx/--my` with `pointer-events:none`.
- [ ] **Step 2:** Wrap the `Card` in ProductCard (ProductCard stays a server component; TiltCard is the client leaf).
- [ ] **Step 3:** `npm run typecheck && npm run build`. Expected: pass.
- [ ] **Step 4: manual check** with `npm run dev`: `/` → card tilts with the mouse, click a card → image morphs into the product page, back works, ctrl-click opens a new tab, DevTools "emulate prefers-reduced-motion" → no tilt/reveal. Mobile 375px: no horizontal scroll.
- [ ] **Step 5:** Commit `feat(fx): product card tilt + shine`. Push, open PR 1.

## PR 2: HYPER MODE (branch `feat/hyper-mode-switch`, from updated main)

### Task 4: hyper store

**Files:**
- Create: `lib/hyper/store.ts`
- Test: `tests/hyper-store.test.ts`

**Interfaces:**
- Produces:
  - `type HyperState = { hyper: boolean; muted: boolean; eggs: string[] }`
  - `createHyperStore(storage: Pick<Storage,'getItem'|'setItem'> | null): { get(): HyperState; subscribe(fn: () => void): () => void; setHyper(on: boolean): void; setMuted(m: boolean): void; addEgg(id: string): boolean /* true if newly found */ }`
  - `hyperStore` singleton using `window.localStorage` when available (guarded by try/catch), else `null`.
  - `useHyper(): HyperState` via `useSyncExternalStore(subscribe, get, () => SERVER_STATE)` where `SERVER_STATE = { hyper: false, muted: true, eggs: [] }`.
  - `setHyper` also sets `document.documentElement.dataset.hyper = on ? 'on' : 'off'` when `document` exists.

- [ ] **Step 1: failing tests:**
  - fresh memory storage → `{ hyper:false, muted:true, eggs:[] }`
  - `setHyper(true)` → `get().hyper === true`, storage `wd-hyper` = `'on'`, subscriber called once
  - `addEgg('konami')` → `true`; again → `false`; `eggs` = `['konami']`
  - `wd-eggs` = `'not json'` → `eggs: []`; `'{"a":1}'` → `[]`; `'["konami",5,"nope"]'` with known ids → `['konami']`
  - storage whose `getItem`/`setItem` throw → no throw, state still updates in memory
  - `storage = null` → works in memory
  - `get()` returns the same object reference until something changes (needed by `useSyncExternalStore`)
- [ ] **Step 2:** Run, expect FAIL. **Step 3:** Implement. Unknown egg ids are filtered against `EGG_IDS` from Task 7; until Task 7 exists, define `EGG_IDS` in `lib/hyper/eggs.ts` now as the readonly tuple `['konami','broski','logo','dog','anthem','console','lost','sleep'] as const`.
- [ ] **Step 4:** Run, expect PASS. **Step 5:** Commit `feat(hyper): persisted hyper/mute/eggs store`.

### Task 5: HYPER switch + neon theme

**Files:**
- Create: `components/hyper/HyperSwitch.tsx`
- Modify: `components/layout/Navbar.tsx`, `app/globals.css`, `app/layout.tsx`

- [ ] **Step 1:** `HyperSwitch`: `<button role="switch" aria-checked={hyper} aria-label="HYPER MODE">`, 44px min height, label text "HYPER" visible on ≥sm, a lightning (`Zap`) icon. Placed before `ThemeToggle` in the desktop bar and as a full-width row in the mobile menu. Power-on: a 400ms CSS scale/glow keyframe (one pulse, no flashing).
- [ ] **Step 2:** In `app/layout.tsx` add an inline `<script>` in `<head>` that sets `data-hyper` from `localStorage['wd-hyper']` before paint (try/catch). Add `suppressHydrationWarning` already present on `<html>`.
- [ ] **Step 3:** CSS under `html[data-hyper='on']`: neon accent vars (`--hyper-a: #00f0ff; --hyper-b: #ff2bd6`), headings get a subtle text-shadow glow, `hue-rotate` drift animation (20s) on `.shimmer-text`; under reduced motion only static colours. Glitch: `html[data-hyper='on'] h1, h2` play a one-shot 600ms `wd-glitch` keyframe (clip-path slices + 2px offset in `--hyper-a`/`--hyper-b`, max 3 steps/second) when they enter the viewport via the `.reveal` timeline (or on load for the hero); never looping.
- [ ] **Step 4:** `npm run typecheck && npm run build`; manual: toggle persists across reload, no hydration warning in console, keyboard Space/Enter toggles it, screen reader label reads "HYPER MODE, switch, on".
- [ ] **Step 5:** Commit `feat(hyper): HYPER MODE switch + neon theme`.

### Task 6: HyperLayer (particles, trail, sound, confetti)

**Files:**
- Create: `components/hyper/HyperLayer.tsx`, `components/hyper/ParticleField.tsx`, `components/hyper/CursorTrail.tsx`, `lib/hyper/sound.ts`, `lib/hyper/confetti.ts`, `components/hyper/HyperMount.tsx`
- Modify: `app/(public)/layout.tsx`, `components/shop/BuyButton.tsx`
- Test: `tests/hyper-sound.test.ts`

**Interfaces:**
- Produces: `sound.play(name: 'blip' | 'click' | 'power' | 'egg' | 'anthem'): void` — no-op unless `hyperStore.get().hyper && !muted`; lazily creates one `AudioContext`.
- Produces: `anthemNotes(): Array<{ f: number; d: number }>` (pure, frequencies Hz + durations s) — the chiptune melody, 16–32 notes, total ≤ 12s.
- Produces: `burstConfetti(x: number, y: number): void` — canvas overlay, ≤ 120 pieces, removes itself after 1.5s; no-op under reduced motion.
- Produces: `HyperMount` — client component: `const { hyper } = useHyper(); return hyper ? <HyperLayer/> : null`, where `HyperLayer = dynamic(() => import('./HyperLayer'), { ssr: false })`.

- [ ] **Step 1: failing tests:** `anthemNotes()` length 16–32, every `f` in 100–2000, every `d` > 0, sum of `d` ≤ 12; `sound.play` with hyper off or muted does not construct an `AudioContext` (stub `globalThis.AudioContext` with a counter).
- [ ] **Step 2:** Run, FAIL. **Step 3:** Implement `sound.ts` (square/triangle oscillators + gain envelope).
- [ ] **Step 4:** `ParticleField`: fixed full-viewport canvas behind content (`-z-10`, `pointer-events:none`), ~90 points desktop / 40 if `innerWidth < 640`, links between near points in teal/neon, gentle pull toward pointer, `requestAnimationFrame` paused on `visibilitychange` hidden, DPR capped at 2, not rendered under reduced motion.
- [ ] **Step 5:** `CursorTrail`: 12 fading dots following a mouse pointer; skipped for touch and reduced motion.
- [ ] **Step 6:** `HyperLayer` renders both plus a fixed mute button (bottom-left, 44px, `aria-pressed`), and delegated listeners: `pointerover` on `a,button` → `sound.play('blip')` (throttled 80ms), `click` → `'click'`.
- [ ] **Step 7:** `BuyButton`: before `window.location.href = data.url`, if `document.documentElement.dataset.hyper === 'on'` import `burstConfetti` and fire at the button centre, then redirect after `Math.min(300, ...)` ms (`setTimeout(…, 250)`); otherwise redirect immediately.
- [ ] **Step 8:** Mount `<HyperMount/>` in the public layout. `npm test && npm run typecheck && npm run build`; check `.next` build output: the home/shop First Load JS grows ≤ 3 kB vs PR 1.
- [ ] **Step 9:** Manual: toggle on → particles + trail; unmute → blips; Buy (Stripe test mode) → confetti then redirect; toggle off → all gone, no leftover listeners (particles stop). Commit `feat(hyper): lazy HyperLayer — particles, trail, sound, confetti`. Push, PR 2.

## PR 3: easter eggs (branch `feat/hyper-eggs`, from updated main)

### Task 7: egg registry + key-sequence detector

**Files:**
- Modify: `lib/hyper/eggs.ts`
- Test: `tests/hyper-eggs.test.ts`

**Interfaces:**
- Produces: `EGGS: Record<EggId, { title: string; hint: string }>` for all 8 ids (copy below).
- Produces: `createSequenceDetector(sequences: Record<string, string[]>, maxLen?: number): (key: string, inEditable: boolean) => string | null` returns the matched sequence name when the latest keys complete it; resets on match; ignores keys while `inEditable` (and does not record them); case-insensitive for letters.
- Produces: `KONAMI = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a']`, `BROSKI = ['b','r','o','s','k','i']`.

Copy (title / hint):
- konami: "Power Surge" / "Old-school cheat codes still work here."
- broski: "BROski!" / "Just type it. Anywhere."
- logo: "Dog Spotted" / "That dot in the logo looks clickable…"
- dog: "Caught the Dog" / "Something trots along the footer sometimes."
- anthem: "Secret Anthem" / "The music player has a hidden track."
- console: "Dev Mode" / "Developers, check your console."
- lost: "Lost Dog" / "Try a page that doesn't exist."
- sleep: "Power Nap" / "Leave HYPER MODE alone for a minute."

- [ ] **Step 1: failing tests:** Konami keys → `'konami'` on the last key only; "broski" typed with `inEditable: true` → never matches; "bbroski" → matches (overlap); "BROSKI" uppercase → matches; random keys after a match don't re-fire; `EGGS` has exactly the 8 ids of `EGG_IDS`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS. **Step 5:** Commit `feat(eggs): registry + key sequence detector`.

### Task 8: egg triggers + toast + tracker + badge

**Files:**
- Create: `components/hyper/EggHub.tsx` (key listener, toast, tracker panel, badge, console + sleep eggs), `components/hyper/FooterDog.tsx`, `components/hyper/PixelDog.tsx`, `app/not-found.tsx`
- Modify: `app/(public)/layout.tsx`, `components/layout/Navbar.tsx` (logo click counter), `components/layout/ListenWhileBrowse.tsx` (3 clicks on "Listen while you browse" heading → `sound.play('anthem')` played regardless of HYPER, since the visitor asked for it; marks `anthem`)

**Interfaces:**
- Consumes: `hyperStore.addEgg`, `EGGS`, `createSequenceDetector`, `KONAMI`, `BROSKI`, `sound.play`, `burstConfetti`.
- Produces: `findEgg(id: EggId): void` exported from `components/hyper/EggHub.tsx` via a module-level event (`window.dispatchEvent(new CustomEvent('wd-egg', { detail: id }))`) so server-rendered pages and other components can trigger finds.

- [ ] **Step 1:** `EggHub`: `keydown` listener (editable = target is input/textarea/select/contenteditable) → konami: `findEgg('konami')` + `setHyper(true)` + `sound.play('power')`; broski: `findEgg('broski')` + toast "BROski! 👊". Toast is `role="status"` `aria-live="polite"`, auto-hides after 4s, shows "Egg found: {title} · {n}/8". The first time hyper turns on (tracked as `wd-hyper-seen` in localStorage), toast "HYPER MODE ON. There are secrets on this site… {n}/8 found. Press ? to see." `?` key (not editable) opens the tracker: a dialog listing all 8 with found ones showing title and unfound ones showing hint; Esc closes; focus returns.
- [ ] **Step 2:** All 8 found → badge panel "Certified Hyperfocus Brain" with a "Share" button using `navigator.share` when available, else copying `https://welshdog.shop/?ref=hyperbrain` to clipboard with a "Copied!" message.
- [ ] **Step 3:** Console egg: on mount `console.info` an ASCII WelshDog + "Built by a dyslexic Welsh dev. Want this shop engine? /white-label. Psst: type broski." then on the first `window.wd()` call (defined as a global function) `findEgg('console')`. The console text tells them to run `wd()`.
- [ ] **Step 4:** Sleep egg: when hyper is on and no pointer/key/scroll for 60s, dim the screen with a "zzz" overlay (no flashing); any input wakes and finds `sleep`.
- [ ] **Step 5:** `PixelDog` (SVG pixel art, 16×12 grid, `shape-rendering="crispEdges"`, teal collar). `FooterDog`: every 45–90s (random) trots across the footer over 8s (CSS translate; static peek under reduced motion); a 44px button with `aria-label="Catch the dog"` → `findEgg('dog')`.
- [ ] **Step 6:** Logo: Navbar logo click counter, 7 clicks within 3s → `preventDefault` on the 7th, swap the "." for `<PixelDog/>` for the session, `findEgg('logo')`.
- [ ] **Step 7:** `app/not-found.tsx`: "Lost dog" page with the pixel dog, "This page wandered off" copy, links to Shop and Home; mounts a tiny client child that calls `findEgg('lost')`. Wrapped with Navbar/Footer like public pages.
- [ ] **Step 8:** `npm test && npm run typecheck && npm run build`. Manual: each of the 8 eggs once, counter reaches 8/8, badge shows; typing "broski" in the contact form does nothing; reload keeps progress.
- [ ] **Step 9:** Commit `feat(eggs): 8 easter eggs, tracker, badge`. Push, PR 3.
