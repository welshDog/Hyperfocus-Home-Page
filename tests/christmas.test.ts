import { describe, expect, it } from 'vitest'
import { isChristmasOn, pickChristmasItems, CHRISTMAS_ITEMS } from '@/lib/christmas'

describe('isChristmasOn', () => {
  it('is on up to the last second of Christmas Day, then off', () => {
    expect(isChristmasOn(new Date('2026-12-17T09:00:00Z'))).toBe(true)
    expect(isChristmasOn(new Date('2026-12-25T23:59:59Z'))).toBe(true)
    expect(isChristmasOn(new Date('2026-12-26T00:00:00Z'))).toBe(false)
    expect(isChristmasOn(new Date('2027-12-01T00:00:00Z'))).toBe(false)
  })
})

describe('pickChristmasItems', () => {
  it('keeps the chosen order and drops products that are switched off', () => {
    const rows = [
      { slug: CHRISTMAS_ITEMS[2].slug },
      { slug: 'something-else' },
      { slug: CHRISTMAS_ITEMS[0].slug },
    ]
    expect(pickChristmasItems(rows).map((i) => i.product.slug)).toEqual([
      CHRISTMAS_ITEMS[0].slug,
      CHRISTMAS_ITEMS[2].slug,
    ])
  })
})
