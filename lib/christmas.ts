/** Seasonal block on the home page. It hides itself after Christmas Day
 *  (UK time is GMT in December, so midnight UTC is midnight here). */
const CHRISTMAS_ENDS = new Date('2026-12-26T00:00:00Z')

export const CHRISTMAS_ITEMS = [
  { slug: 'personalised-christmas-bauble', label: 'Name baubles' },
  { slug: 'personalised-gift-box-bauble-with-sweets', label: 'Sweet gift box' },
  { slug: 'flickering-tealight-christmas-tree', label: 'Tealight tree' },
  { slug: 'flickering-tealight-cottage', label: 'Tealight cottage' },
  { slug: 'elf-yourself-tree-decoration', label: 'Elf yourself' },
  { slug: 'personalised-christmas-present-labels', label: '10 gift labels' },
] as const

export function isChristmasOn(now: Date = new Date()): boolean {
  return now < CHRISTMAS_ENDS
}

/** After Christmas Day the six Christmas products count as switched off
 *  everywhere on the public site (shop, home, product pages), as if they
 *  were switched off in Mission Control. Mission Control itself still shows
 *  them, so they can be switched back on by moving CHRISTMAS_ENDS next year. */
export function hiddenSeasonalSlugs(now: Date = new Date()): string[] {
  return isChristmasOn(now) ? [] : CHRISTMAS_ITEMS.map((i) => i.slug)
}

/** Pair live products with their short labels, in the order above.
 *  Anything switched off in Mission Control simply drops out. */
export function pickChristmasItems<T extends { slug: string }>(products: T[]) {
  return CHRISTMAS_ITEMS.flatMap(({ slug, label }) => {
    const product = products.find((p) => p.slug === slug)
    return product ? [{ label, product }] : []
  })
}
