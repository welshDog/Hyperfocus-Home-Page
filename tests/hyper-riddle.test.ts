import { describe, expect, it } from 'vitest'
import { ARCADE_GIFT_URL, isRiddleAnswer } from '@/lib/hyper/riddle'

describe('isRiddleAnswer', () => {
  it.each(['arcade', 'ARCADE', '  An arcade!  ', 'the arcade', 'arcades', 'an arcade machine', 'arcade.'])(
    'accepts %j',
    (g) => expect(isRiddleAnswer(g)).toBe(true),
  )

  it.each(['', 'a box', 'piggy bank', 'arcadia', 'parcade', 'slot machine', 'games'])(
    'rejects %j',
    (g) => expect(isRiddleAnswer(g)).toBe(false),
  )
})

describe('ARCADE_GIFT_URL', () => {
  it('points at the live arcade over https with the welshdog gift', () => {
    const u = new URL(ARCADE_GIFT_URL)
    expect(u.protocol).toBe('https:')
    expect(u.hostname).toBe('hyperfocus-arcade.vercel.app')
    expect(u.searchParams.get('gift')).toBe('welshdog')
  })
})
