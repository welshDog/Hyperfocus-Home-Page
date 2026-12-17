import { describe, expect, it } from 'vitest'
import { getAllPosts, getPostBySlug } from '@/lib/blog'
import { pickProductsForPost, postTopic } from '@/lib/blog-products'

const HIDDEN = [
  'https-cryptocurrencyfacts-com-how-does-cryptocurrency-work-for-beginners',
  'lets-talk-about-crypto',
  'nfts-the-next-tec-generation',
]

describe('hidden blog posts', () => {
  it('are left out of the post list (and so the sitemap and related posts)', () => {
    const slugs = getAllPosts().map((p) => p.slug)
    for (const s of HIDDEN) expect(slugs).not.toContain(s)
    expect(slugs).toContain('think-you-might-have-adhd-the-honest-uk-guide')
    expect(slugs.length).toBe(30)
  })

  it('have no page', async () => {
    for (const s of HIDDEN) expect(await getPostBySlug(s)).toBeNull()
    expect(await getPostBySlug('who-i-really-am')).not.toBeNull()
  })
})

const P = (name: string, photo = true) => ({
  slug: name.toLowerCase().replace(/\W+/g, '-'),
  name,
  images: photo ? ['https://example.com/x.jpg'] : [],
})
const SHOP = [
  P('Dyslexic are Brilliant Mug of Tee'),
  P('Meaning Dyslexic Mug of Tee'),
  P('Hyperfocus Mode On Mug of Tee'),
  P('"Embrace Neurodiversity" Mug'),
  P('3D Printed Key Ring'),
  P('Fidget Toys'),
  P('Public Warning I Am Dyslexic Mug of Tee', false),
  P('Family Names Frame'),
]

describe('pickProductsForPost', () => {
  it('matches the post topic first', () => {
    const picks = pickProductsForPost({ slug: 'a', category: 'Dyslexia' }, SHOP)
    expect(picks).toHaveLength(3)
    expect(picks.slice(0, 2).every((p) => /dyslex/i.test(p.name))).toBe(true)
  })

  it('never picks a product without a photo, never repeats', () => {
    for (const category of ['Dyslexia', 'ADHD & Neurodiversity', 'Tech & AI', 'Personal', 'Creativity', 'Unknown']) {
      for (const slug of ['a', 'b', 'who-i-really-am', 'the-truth-behind-hyperfocus']) {
        const picks = pickProductsForPost({ slug, category }, SHOP)
        expect(picks).toHaveLength(3)
        expect(new Set(picks.map((p) => p.slug)).size).toBe(3)
        expect(picks.some((p) => p.name.startsWith('Public Warning'))).toBe(false)
      }
    }
  })

  it('a topic in the title beats the category', () => {
    expect(postTopic({ slug: 'how-i-actually-use-ai-with-dyslexia', category: 'Tech & AI' })).toBe('Dyslexia')
    expect(postTopic({ slug: 'the-truth-behind-hyperfocus', category: 'Personal' })).toBe('ADHD & Neurodiversity')
    expect(postTopic({ slug: 'the-best-free-ai-coding-tools-in-2025', category: 'Tech & AI' })).toBe('Tech & AI')
  })

  it('a Mug of Tee post gets Mug of Tees', () => {
    expect(postTopic({ slug: 'how-i-make-a-mug-of-tee', category: 'Creativity' })).toBe('Mug of Tee')
    const picks = pickProductsForPost({ slug: 'how-i-make-a-mug-of-tee', category: 'Creativity' }, SHOP)
    expect(picks.slice(0, 3).every((p) => /mug of tee/i.test(p.name))).toBe(true)
  })

  it('tech posts get 3D prints', () => {
    const picks = pickProductsForPost({ slug: 'x', category: 'Tech & AI' }, SHOP)
    expect(picks.slice(0, 2).every((p) => /3d|fidget|key ring/i.test(p.name))).toBe(true)
  })

  it('returns what it can from a tiny shop, and nothing from an empty one', () => {
    expect(pickProductsForPost({ slug: 'a', category: 'Dyslexia' }, SHOP.slice(0, 2))).toHaveLength(2)
    expect(pickProductsForPost({ slug: 'a', category: 'Dyslexia' }, [])).toEqual([])
  })
})
