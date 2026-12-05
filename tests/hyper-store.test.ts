import { describe, expect, it, vi } from 'vitest'
import { createHyperStore } from '@/lib/hyper/store'

function memoryStorage(seed: Record<string, string> = {}) {
  const data = new Map(Object.entries(seed))
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  }
}

describe('createHyperStore', () => {
  it('starts off, muted, with no eggs', () => {
    expect(createHyperStore(memoryStorage()).get()).toEqual({
      hyper: false,
      muted: true,
      eggs: [],
    })
  })

  it('setHyper persists and notifies once', () => {
    const s = memoryStorage()
    const store = createHyperStore(s)
    const fn = vi.fn()
    store.subscribe(fn)
    store.setHyper(true)
    expect(store.get().hyper).toBe(true)
    expect(s.data.get('wd-hyper')).toBe('on')
    expect(fn).toHaveBeenCalledTimes(1)
  })

  it('reads saved state back', () => {
    const store = createHyperStore(
      memoryStorage({ 'wd-hyper': 'on', 'wd-hyper-muted': '0', 'wd-eggs': '["konami"]' }),
    )
    expect(store.get()).toEqual({ hyper: true, muted: false, eggs: ['konami'] })
  })

  it('setMuted persists', () => {
    const s = memoryStorage()
    const store = createHyperStore(s)
    store.setMuted(false)
    expect(store.get().muted).toBe(false)
    expect(s.data.get('wd-hyper-muted')).toBe('0')
  })

  it('addEgg reports only new finds', () => {
    const s = memoryStorage()
    const store = createHyperStore(s)
    expect(store.addEgg('konami')).toBe(true)
    expect(store.addEgg('konami')).toBe(false)
    expect(store.get().eggs).toEqual(['konami'])
    expect(s.data.get('wd-eggs')).toBe('["konami"]')
  })

  it('ignores unknown egg ids', () => {
    const store = createHyperStore(memoryStorage())
    expect(store.addEgg('not-an-egg')).toBe(false)
    expect(store.get().eggs).toEqual([])
  })

  it.each([
    ['not json', []],
    ['{"a":1}', []],
    ['["konami",5,"nope","broski"]', ['konami', 'broski']],
    ['["konami","konami"]', ['konami']],
  ])('survives a corrupt saved egg list %s', (raw, expected) => {
    expect(createHyperStore(memoryStorage({ 'wd-eggs': raw })).get().eggs).toEqual(expected)
  })

  it('keeps working in memory when storage throws', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
    }
    const store = createHyperStore(broken)
    expect(store.get().hyper).toBe(false)
    store.setHyper(true)
    expect(store.get().hyper).toBe(true)
    expect(store.addEgg('dog')).toBe(true)
  })

  it('works with no storage at all', () => {
    const store = createHyperStore(null)
    store.setHyper(true)
    expect(store.get().hyper).toBe(true)
  })

  it('returns a stable snapshot until something changes', () => {
    const store = createHyperStore(memoryStorage())
    const a = store.get()
    expect(store.get()).toBe(a)
    store.setHyper(true)
    expect(store.get()).not.toBe(a)
  })

  it('unsubscribe stops notifications', () => {
    const store = createHyperStore(memoryStorage())
    const fn = vi.fn()
    const off = store.subscribe(fn)
    off()
    store.setHyper(true)
    expect(fn).not.toHaveBeenCalled()
  })
})
