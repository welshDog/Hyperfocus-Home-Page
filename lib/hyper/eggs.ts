// Easter egg ids. The registry (titles, hints) is added with the eggs PR.
export const EGG_IDS = [
  'konami',
  'broski',
  'logo',
  'dog',
  'anthem',
  'console',
  'lost',
  'sleep',
] as const

export type EggId = (typeof EGG_IDS)[number]

export function isEggId(v: unknown): v is EggId {
  return typeof v === 'string' && (EGG_IDS as readonly string[]).includes(v)
}
