import { describe, expect, it } from 'vitest'
import { BROSKI, EGGS, EGG_IDS, KONAMI, createSequenceDetector } from '@/lib/hyper/eggs'

function typeAll(feed: (k: string, e: boolean) => string | null, keys: string[], editable = false) {
  return keys.map((k) => feed(k, editable))
}

describe('EGGS registry', () => {
  it('has a title and hint for exactly the 8 egg ids', () => {
    expect(Object.keys(EGGS).sort()).toEqual([...EGG_IDS].sort())
    for (const id of EGG_IDS) {
      expect(EGGS[id].title.length).toBeGreaterThan(0)
      expect(EGGS[id].hint.length).toBeGreaterThan(0)
    }
  })
})

describe('createSequenceDetector', () => {
  const make = () => createSequenceDetector({ konami: KONAMI, broski: BROSKI })

  it('fires the Konami code on its last key only', () => {
    const results = typeAll(make(), [
      'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
      'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a',
    ])
    expect(results.slice(0, -1).every((r) => r === null)).toBe(true)
    expect(results.at(-1)).toBe('konami')
  })

  it('matches broski case-insensitively', () => {
    expect(typeAll(make(), 'BROSKI'.split('')).at(-1)).toBe('broski')
  })

  it('matches after a false start', () => {
    expect(typeAll(make(), 'bbroski'.split('')).at(-1)).toBe('broski')
  })

  it('ignores keys typed into form fields', () => {
    const feed = make()
    expect(typeAll(feed, 'broski'.split(''), true).every((r) => r === null)).toBe(true)
    // ...and they don't count toward a later match either
    expect(typeAll(feed, 'ski'.split('')).at(-1)).toBeNull()
  })

  it('resets after a match', () => {
    const feed = make()
    typeAll(feed, 'broski'.split(''))
    expect(typeAll(feed, ['x', 'y', 'i']).every((r) => r === null)).toBe(true)
  })
})
