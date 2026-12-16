import { NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase'
import { checkRateLimit, clientIp } from '@/lib/rateLimit'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

/** "Tell me when I can buy this" — used while card payments are switched off.
 *  Saved as a lead so it shows in Mission Control → Leads. */
export async function POST(req: Request) {
  if (!(await checkRateLimit(`interest-ip:${clientIp(req)}`, 10, 10 * 60_000))) {
    return NextResponse.json(
      { error: 'Too many requests — please try again in a few minutes.' },
      { status: 429 },
    )
  }

  let body: { productId?: unknown; email?: unknown } | null
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 })
  }

  const productId = body?.productId
  const email = typeof body?.email === 'string' ? body.email.trim() : ''

  if (typeof productId !== 'string' || !UUID_RE.test(productId)) {
    return NextResponse.json({ error: 'Missing product.' }, { status: 400 })
  }
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: 'Please enter a valid email address.' },
      { status: 400 },
    )
  }

  const supabase = createServerClient()
  if (!supabase) {
    return NextResponse.json(
      { error: 'The list is unavailable right now. Please try again later.' },
      { status: 503 },
    )
  }

  // Product details come from the DB, never from the visitor.
  const { data: product, error: lookupError } = await supabase
    .from('products')
    .select('name, slug, external_url')
    .eq('id', productId)
    .eq('active', true)
    .maybeSingle()

  if (lookupError) {
    console.error('[api/interest] lookup failed:', lookupError.message)
    return NextResponse.json(
      { error: 'Could not save that. Please try again.' },
      { status: 500 },
    )
  }
  if (!product || product.external_url) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 })
  }

  const { error } = await supabase.from('leads').insert({
    name: 'Shop waitlist',
    email: email.toLowerCase(),
    tier: null,
    message: `Wants: ${product.name} (/shop/${product.slug})`,
  })

  if (error) {
    console.error('[api/interest] insert failed:', error.message)
    return NextResponse.json(
      { error: 'Could not save that. Please try again.' },
      { status: 500 },
    )
  }

  return NextResponse.json({ ok: true })
}
