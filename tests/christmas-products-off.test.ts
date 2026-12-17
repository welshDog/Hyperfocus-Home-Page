import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CHRISTMAS_ITEMS, hiddenSeasonalSlugs } from '@/lib/christmas'
import { getFeaturedProducts, getProductBySlug, getProducts, getProductsBySlugs } from '@/lib/products'

// A fake Supabase query that records every filter and returns `rows`.
const calls: Array<[string, unknown[]]> = []
let rows: Array<{ slug: string }> = []
let fromCalls = 0

function fakeQuery() {
  const q: Record<string, unknown> = {}
  for (const m of ['select', 'eq', 'in', 'not', 'order', 'limit']) {
    q[m] = (...args: unknown[]) => {
      calls.push([m, args])
      return q
    }
  }
  q.maybeSingle = async () => ({ data: rows[0] ?? null, error: null })
  q.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(ok)
  return q
}

vi.mock('@/lib/supabase', () => ({
  createServerClient: () => ({
    from: () => {
      fromCalls++
      return fakeQuery()
    },
  }),
}))


const XMAS = CHRISTMAS_ITEMS.map((i) => i.slug)
const notFilter = () => calls.find(([m]) => m === 'not')

beforeEach(() => {
  calls.length = 0
  rows = []
  fromCalls = 0
})
afterEach(() => vi.useRealTimers())

describe('hiddenSeasonalSlugs', () => {
  it('hides nothing up to the end of Christmas Day, then all six', () => {
    expect(hiddenSeasonalSlugs(new Date('2026-12-25T23:59:59Z'))).toEqual([])
    expect(hiddenSeasonalSlugs(new Date('2026-12-26T00:00:00Z'))).toEqual(XMAS)
  })
})

describe('before Christmas is over', () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-20T12:00:00Z'), toFake: ['Date'] }))

  it('shop and featured lists are not filtered', async () => {
    await getProducts()
    await getFeaturedProducts()
    expect(notFilter()).toBeUndefined()
  })

  it('a Christmas product page still loads', async () => {
    rows = [{ slug: XMAS[0] }]
    expect(await getProductBySlug(XMAS[0])).toEqual({ slug: XMAS[0] })
  })
})

describe('from 26 December', () => {
  beforeEach(() => vi.useFakeTimers({ now: new Date('2026-12-26T00:00:01Z'), toFake: ['Date'] }))

  it('the shop list leaves the six out (any category)', async () => {
    await getProducts('Gifts')
    expect(notFilter()).toEqual(['not', ['slug', 'in', `(${XMAS.join(',')})`]])
  })

  it('featured products leave them out before the limit is applied', async () => {
    await getFeaturedProducts(3)
    const names = calls.map(([m]) => m)
    expect(names.indexOf('not')).toBeGreaterThan(-1)
    expect(names.indexOf('not')).toBeLessThan(names.indexOf('limit'))
  })

  it('their product pages are gone without asking the database', async () => {
    rows = [{ slug: XMAS[3] }]
    expect(await getProductBySlug(XMAS[3])).toBeNull()
    expect(fromCalls).toBe(0)
  })

  it('other product pages still load', async () => {
    rows = [{ slug: 'mushroom-night-light' }]
    expect(await getProductBySlug('mushroom-night-light')).toEqual({ slug: 'mushroom-night-light' })
  })

  it('the home Christmas block gets nothing (and other slugs pass through)', async () => {
    expect(await getProductsBySlugs(XMAS)).toEqual([])
    expect(fromCalls).toBe(0)
    await getProductsBySlugs(['mushroom-night-light', XMAS[0]])
    expect(calls.find(([m]) => m === 'in')).toEqual(['in', ['slug', ['mushroom-night-light']]])
  })
})
