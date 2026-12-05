import { describe, expect, it } from 'vitest'
import { productVtName, shouldTransition } from '@/lib/hyper/links'

const ORIGIN = 'https://welshdog.shop'
const plainClick = {
  button: 0,
  metaKey: false,
  ctrlKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
}
const link = (href: string, extra: Partial<{ target: string; download: boolean }> = {}) => ({
  href: new URL(href, ORIGIN).href,
  target: '',
  download: false,
  ...extra,
})

describe('shouldTransition', () => {
  it('returns the path for a plain internal click', () => {
    expect(shouldTransition(link('/shop'), plainClick, ORIGIN, '/')).toBe('/shop')
  })

  it.each(['ctrlKey', 'metaKey', 'shiftKey', 'altKey'] as const)(
    'bails on %s clicks',
    (key) => {
      expect(shouldTransition(link('/shop'), { ...plainClick, [key]: true }, ORIGIN, '/')).toBeNull()
    },
  )

  it('bails on middle click', () => {
    expect(shouldTransition(link('/shop'), { ...plainClick, button: 1 }, ORIGIN, '/')).toBeNull()
  })

  it('bails on new-tab targets and downloads', () => {
    expect(shouldTransition(link('/shop', { target: '_blank' }), plainClick, ORIGIN, '/')).toBeNull()
    expect(shouldTransition(link('/shop', { download: true }), plainClick, ORIGIN, '/')).toBeNull()
  })

  it('bails on external links', () => {
    expect(shouldTransition(link('https://github.com/x'), plainClick, ORIGIN, '/')).toBeNull()
  })

  it('bails on same-page hash links', () => {
    expect(shouldTransition(link('/blog#top'), plainClick, ORIGIN, '/blog')).toBeNull()
  })

  it('keeps the query string', () => {
    expect(shouldTransition(link('/shop?category=Mugs'), plainClick, ORIGIN, '/')).toBe(
      '/shop?category=Mugs',
    )
  })

  it('bails when something else already handled the click', () => {
    expect(
      shouldTransition(link('/shop'), { ...plainClick, defaultPrevented: true }, ORIGIN, '/'),
    ).toBeNull()
  })

  it('bails on non-page routes like the api and admin', () => {
    expect(shouldTransition(link('/api/og'), plainClick, ORIGIN, '/')).toBeNull()
    expect(shouldTransition(link('/admin'), plainClick, ORIGIN, '/')).toBeNull()
  })
})

describe('productVtName', () => {
  it('makes a safe view-transition name from a slug', () => {
    expect(productVtName('Mug of Tee!')).toBe('p-mug-of-tee-')
    expect(productVtName('3d-cat')).toBe('p-3d-cat')
  })
})
