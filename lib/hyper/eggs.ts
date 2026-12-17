// Easter eggs: ids, the registry shown in the tracker, and key sequences.
export const EGG_IDS = [
  'konami',
  'broski',
  'logo',
  'dog',
  'anthem',
  'console',
  'lost',
  'sleep',
  'riddle',
] as const

export type EggId = (typeof EGG_IDS)[number]

export function isEggId(v: unknown): v is EggId {
  return typeof v === 'string' && (EGG_IDS as readonly string[]).includes(v)
}

export const EGGS: Record<EggId, { title: string; hint: string }> = {
  konami: { title: 'Power Surge', hint: 'Old-school cheat codes still work here.' },
  broski: { title: 'BROski!', hint: 'Just type it. Anywhere.' },
  logo: { title: 'Dog Spotted', hint: 'That dot in the logo looks clickable…' },
  dog: { title: 'Caught the Dog', hint: 'Something trots along the footer sometimes.' },
  anthem: { title: 'Secret Anthem', hint: 'The music player has a hidden track.' },
  console: { title: 'Dev Mode', hint: 'Developers, check your console.' },
  lost: { title: 'Lost Dog', hint: "Try a page that doesn't exist." },
  sleep: { title: 'Power Nap', hint: 'Leave HYPER MODE alone for a minute.' },
  riddle: { title: 'Riddle Solver', hint: 'A paw print hides near the bottom of every page.' },
}

export const KONAMI = [
  'arrowup', 'arrowup', 'arrowdown', 'arrowdown',
  'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a',
]
export const BROSKI = ['b', 'r', 'o', 's', 'k', 'i']

/**
 * Feed it key presses; it returns a sequence's name the moment that
 * sequence is completed. Keys typed into form fields are ignored.
 */
export function createSequenceDetector(
  sequences: Record<string, string[]>,
  maxLen = Math.max(...Object.values(sequences).map((s) => s.length)),
): (key: string, inEditable: boolean) => string | null {
  let recent: string[] = []
  return (key, inEditable) => {
    if (inEditable) return null
    recent = [...recent, key.toLowerCase()].slice(-maxLen)
    for (const [name, seq] of Object.entries(sequences)) {
      if (recent.length < seq.length) continue
      const tail = recent.slice(-seq.length)
      if (tail.every((k, i) => k === seq[i])) {
        recent = []
        return name
      }
    }
    return null
  }
}
