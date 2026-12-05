# HYPER MODE + easter eggs — design

Date: 2026-12-05 · Status: APPROVED by Lyndz 2026-12-05 ("do what you think best")

## Intent

Make welshdog.shop a site people **show their mates**. Lyndz wants "wow,
all of it": modern web effects plus hidden easter eggs. The shareable moment
is a big **HYPER MODE** switch: *"Built for brains that don't switch off…
so switch it ON."*

## Goals

1. **Everyone (default):** the site feels slick and alive. Pages flow into
   each other, sections arrive as you scroll, cards respond to the cursor.
2. **HYPER MODE (opt-in switch):** the loud layer. Particle field, glitch
   headings, sound blips, confetti, cursor trail, hue shift.
3. **Easter eggs:** at least 6 secrets, a hidden "eggs found" counter, and a
   badge for finding them all.
4. A screenshot or screen-recording of HYPER MODE is worth sending to a mate.

## Non-goals

- No layout redesign. Page structure, copy and routes stay the same
  (AGENT-START rule: "polish only").
- No shopping-cart feature (there is no cart: Buy goes straight to Stripe).
- No accounts or server storage for eggs. Progress lives in the browser.
- Admin / Mission Control is untouched.

## Anti-goals (failure even if it "works")

- `/shop` or product pages get slower for normal visitors.
- Anything gets in the way of the Buy button or Stripe checkout.
- A visitor who needs calm gets blasted: motion they didn't ask for, sound
  that autoplays, flashing.
- Effects that look like generic AI slop (gradient buttons,
  icon-in-coloured-circle; see the design rules in CLAUDE.md).

## Constraints

- Next 15 App Router, React 18, Tailwind 3. Stay on these.
- **No new runtime dependencies** for the default layer.
- HYPER MODE code is **lazy-loaded** only when the switch is turned on,
  so it costs nothing for visitors who never flip it.
- `prefers-reduced-motion: reduce`: the default layer turns its motion off
  (the existing global rule already does this). HYPER MODE still works, but
  in a **calm variant**: colours, glitch-free text, no particles, no trail,
  no shake. Easter eggs still work.
- **Sound is never on by default.** Only after the visitor turns on HYPER
  MODE, with its own mute button. Generated with the Web Audio API, so
  there are no audio files.
- No flashing faster than 3 times a second (photosensitivity rule).
- Light and dark mode both supported; mobile 375px without horizontal scroll;
  touch targets at least 44px.
- Teal `#01696f` stays the brand colour; HYPER MODE may add a neon accent
  palette on top.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| A | Lightweight, browser-native only | Fast, but no big wow and no 3D |
| B | Go all-out (WebGL + animation library everywhere) | Biggest wow, but slower shop, phones struggle, calm visitors blasted |
| **C** | **A by default + HYPER MODE switch for the loud layer** | Slightly more work. **Picked by Lyndz** because the switch itself is the shareable moment and the shop stays fast |

## The design

### Layer 1: default effects (everyone)

- **Page transitions:** View Transitions API (`document.startViewTransition`)
  around client-side navigation, so pages cross-fade and product images morph
  from card to product page (`view-transition-name` per product). Browsers
  without support just navigate normally.
- **Scroll reveal:** CSS scroll-driven animations (`animation-timeline: view()`)
  fade and lift sections in. CSS only. Unsupported browsers show content
  normally (never hidden by default).
- **Product card tilt + shine:** small 3D tilt toward the pointer with a
  light sheen. Pointer devices only, max about 6°.
- **Hero headline:** "don't switch off" gets a subtle animated teal shimmer.

### Layer 2: HYPER MODE (opt-in)

- **The switch:** in the navbar next to the theme toggle (desktop and the
  mobile menu). A labelled toggle (`role="switch"`, `aria-checked`) with a
  satisfying power-on animation. The state is remembered in `localStorage`
  and sets `data-hyper="on"` on `<html>`.
- **When ON:**
  - Particle field behind the hero and page background: a canvas 2D
    constellation that reacts to the cursor and scroll. Paused when the tab
    is hidden; fewer particles on small screens.
  - Glitch effect on headings when they come into view (CSS, one-shot,
    not looping).
  - Neon hue shift on accents and a cursor glow trail (pointer devices).
  - Sound blips on hovers, clicks and the switch (Web Audio), with a mute
    button that appears once HYPER MODE is on. Muted state is remembered.
  - Confetti burst on **Buy** click, fired before the Stripe redirect,
    never delaying it more than about 300ms.
  - A toast on first activation: "HYPER MODE ON. There are secrets on this
    site… 0/N found."

### Layer 3: easter eggs

Progress is stored in `localStorage`. Each find shows a toast and plays a
sound if HYPER MODE is on with sound unmuted. Finding all of them unlocks
a **"Certified Hyperfocus Brain"** badge and a share-card. The proposed list:

1. **Konami code** (↑↑↓↓←→←→BA): turns HYPER MODE on with a full-screen
   power-surge moment.
2. **Type "broski"** anywhere (not inside form fields): a BROski shout.
3. **Click the logo 7 times:** the dot in "WelshDog." turns into a dog.
4. **Footer dog:** a small pixel dog occasionally trots across the footer.
   Click it to catch it.
5. **Secret anthem:** a hidden chiptune "WelshDog anthem" played by the
   Web Audio engine (no audio file). Triggered by clicking the music
   player's "Listen while you browse" heading 3 times.
6. **Console message** for developers: an ASCII WelshDog + a hiring/
   white-label line + a hint.
7. **404 page** turned into a mini secret (the lost-dog page).
8. **Stay idle 60s** in HYPER MODE: the screen "falls asleep" and wakes
   on move.

The progress counter is opened from the HYPER MODE toast or with a
keyboard shortcut (`?`) so it is discoverable.

### Code shape (builder's guide)

- `lib/hyper/` holds state (a tiny store over `localStorage` with
  `useSyncExternalStore`), the egg registry, and the sound engine.
- `components/hyper/` holds `HyperSwitch`, `HyperLayer` (lazy, via
  `next/dynamic` with `ssr: false`), `ParticleField`, `Confetti`,
  `EggToast`, `EggTracker`, `FooterDog`.
- CSS for layer 1 lives in `globals.css` under `@supports` guards.
- Mounted once in `app/(public)/layout.tsx`. Admin layout untouched.
- Unit tests (Vitest) for the egg registry, the key-sequence detector and
  the store. One Playwright smoke check if a repo-local Playwright exists;
  otherwise a manual check list in the PR.

### Shipping

Three PRs so each can be checked live before the next:

1. Layer 1 (default effects).
2. HYPER MODE switch + its effects.
3. Easter eggs + tracker + badge.

Each PR is checked for: build/tests green, `/shop` load not worse, reduced
motion respected, mobile 375px, light + dark.

## Calls made by Claude (correct any)

- Particles use **canvas 2D, not three.js/WebGL**. The look is a 3D-ish
  constellation, it is far lighter, and there is no 3D product model to
  show yet.
- **Confetti fires on Buy**, because there is no Add to Cart.
- Egg progress is **per browser** (no accounts).
- HYPER MODE is **remembered** across visits once switched on.

## Answers (Lyndz delegated these to Claude, 2026-12-05)

1. **Hidden track:** a generated chiptune anthem instead of a real song.
2. **Prize:** badge + shareable card only. No discount code (money changes
   need Lyndz's explicit sign-off).
3. **Dog:** a hand-made pixel-art SVG dog, drawn in code.

## Known small bug spotted while reading

`app/layout.tsx` falls back to `https://welshdog.designs` when
`NEXT_PUBLIC_SITE_URL` is not set. It should be `welshdog.shop`. Fold the
fix into PR 1.
