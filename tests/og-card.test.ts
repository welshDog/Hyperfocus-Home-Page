import { describe, expect, it } from 'vitest'
import { ogImage, ogProductPhoto, titleSize } from '@/lib/og'

describe('ogProductPhoto', () => {
  it('asks Supabase for a small resized copy of the photo', () => {
    const url =
      'https://x.supabase.co/storage/v1/object/public/product-images/mug/a.jpg'
    expect(ogProductPhoto(url)).toBe(
      'https://x.supabase.co/storage/v1/render/image/public/product-images/mug/a.jpg?width=800&height=800&resize=cover&quality=80',
    )
  })
  it('leaves other hosts alone and handles no photo', () => {
    expect(ogProductPhoto('https://cdn.example.com/a.jpg')).toBe('https://cdn.example.com/a.jpg')
    expect(ogProductPhoto(undefined)).toBeNull()
  })
})

describe('titleSize', () => {
  it('shrinks long titles so they stay on the card', () => {
    expect(titleSize('Shop', true)).toBeGreaterThan(titleSize('x'.repeat(80), true))
    expect(titleSize('Mug', false)).toBeGreaterThan(titleSize('x'.repeat(60), false))
  })
})

describe('ogImage', () => {
  it('is a relative /api/og URL so metadataBase picks the domain', () => {
    expect(ogImage('Get in touch', 'Contact')).toBe('/api/og?title=Get+in+touch&tag=Contact')
  })
})
