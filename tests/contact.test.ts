import { describe, expect, it } from 'vitest'
import { MESSENGER_URL, messengerOrderUrl } from '@/lib/contact'

describe('messengerOrderUrl', () => {
  it('opens the shop chat with the product name and page in the message', () => {
    const url = new URL(messengerOrderUrl('Crown Stand', 'crown-stand'))
    expect(url.origin + url.pathname).toBe(MESSENGER_URL)
    expect(url.searchParams.get('text')).toBe(
      "Hi! I'd like to order: Crown Stand https://welshdog.shop/shop/crown-stand",
    )
  })

  it('escapes names that would break the link', () => {
    const url = new URL(messengerOrderUrl('Mug & "Tee" #1', 'mug'))
    expect(url.searchParams.get('text')).toContain('Mug & "Tee" #1')
    expect(Array.from(url.searchParams.keys())).toEqual(['text'])
  })
})
