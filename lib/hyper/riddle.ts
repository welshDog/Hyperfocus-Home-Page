// The paw-print riddle in the footer. Solving it sends the finder to the
// HYPERFOCUS ARCADE with a one-time bonus of Arcade Coins.
// The answer lives in the page code, so this is a fun secret, not a lock:
// never hide anything valuable (like a discount code) behind it.

export const RIDDLE =
  "I'm full of games but I'm not a box. I eat coins but I'm not a piggy bank. What am I?"

export const RIDDLE_HINT = 'You find one at the seaside, full of flashing lights and beeping machines.'

// The arcade turns ?gift=welshdog into a one-time bonus (once per device).
export const ARCADE_GIFT_URL = 'https://hyperfocus-arcade.vercel.app/?gift=welshdog'
export const ARCADE_GIFT_COINS = 100

// Wrong guesses before the hint shows by itself.
export const HINT_AFTER = 2

/** True for "arcade", "An Arcade!", "arcades", "an arcade machine"… */
export function isRiddleAnswer(guess: string): boolean {
  const words = guess
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  return words.some((w) => w === 'arcade' || w === 'arcades')
}
