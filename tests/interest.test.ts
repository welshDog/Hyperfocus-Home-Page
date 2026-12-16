import { beforeEach, describe, expect, it, vi } from 'vitest'

const h = vi.hoisted(() => ({
  allowed: vi.fn(),
  maybeSingle: vi.fn(),
  insert: vi.fn(),
  eq: vi.fn(),
  sendEmail: vi.fn(),
}))

vi.mock('@/lib/rateLimit', () => ({
  checkRateLimit: h.allowed,
  clientIp: () => '1.2.3.4',
}))
vi.mock('@/lib/email', () => ({ sendLeadConfirmation: h.sendEmail }))
vi.mock('@/lib/supabase', () => ({
  createServerClient: () => ({
    from: (table: string) => {
      if (table === 'leads') return { insert: h.insert }
      const query = { select: () => query, eq: h.eq, maybeSingle: h.maybeSingle }
      h.eq.mockReturnValue(query)
      return query
    },
  }),
}))

import { POST } from '@/app/api/interest/route'

const ID = '11111111-1111-4111-8111-111111111111'
const product = {
  name: 'Crown Stand',
  slug: 'crown-stand',
  external_url: null,
}

function post(body: unknown) {
  return POST(
    new Request('http://localhost/api/interest', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  vi.spyOn(console, 'error').mockImplementation(() => {})
  h.allowed.mockResolvedValue(true)
  h.maybeSingle.mockResolvedValue({ data: product, error: null })
  h.insert.mockResolvedValue({ error: null })
})

describe('POST /api/interest', () => {
  it('saves a lead using the product name from the database', async () => {
    const res = await post({
      productId: ID,
      email: ' Fan@Example.com ',
      productName: 'Injected text',
    })
    expect(res.status).toBe(200)
    expect(h.eq).toHaveBeenCalledWith('active', true)
    expect(h.insert).toHaveBeenCalledWith({
      name: 'Shop waitlist',
      email: 'fan@example.com',
      tier: null,
      message: 'Wants: Crown Stand (/shop/crown-stand)',
    })
    expect(h.sendEmail).not.toHaveBeenCalled()
  })

  it.each([
    ['bad email', { productId: ID, email: 'nope' }],
    ['missing email', { productId: ID }],
    ['overlong email', { productId: ID, email: `${'a'.repeat(250)}@example.com` }],
    ['bad product id', { productId: 'x', email: 'a@b.co' }],
    ['null body', null],
    ['broken JSON', '{'],
  ])('rejects %s', async (_label, body) => {
    expect((await post(body)).status).toBe(400)
    expect(h.insert).not.toHaveBeenCalled()
  })

  it('returns 404 for an unknown or hidden product', async () => {
    h.maybeSingle.mockResolvedValue({ data: null, error: null })
    expect((await post({ productId: ID, email: 'a@b.co' })).status).toBe(404)
    expect(h.insert).not.toHaveBeenCalled()
  })

  it('returns 404 for a product sold on another store', async () => {
    h.maybeSingle.mockResolvedValue({
      data: { ...product, external_url: 'https://example.com' },
      error: null,
    })
    expect((await post({ productId: ID, email: 'a@b.co' })).status).toBe(404)
  })

  it('rate limits', async () => {
    h.allowed.mockResolvedValue(false)
    expect((await post({ productId: ID, email: 'a@b.co' })).status).toBe(429)
    expect(h.insert).not.toHaveBeenCalled()
  })

  it('never claims success when the lookup or save fails', async () => {
    h.maybeSingle.mockResolvedValueOnce({ data: null, error: { message: 'down' } })
    expect((await post({ productId: ID, email: 'a@b.co' })).status).toBe(500)
    h.insert.mockResolvedValue({ error: { message: 'down' } })
    expect((await post({ productId: ID, email: 'a@b.co' })).status).toBe(500)
  })
})
