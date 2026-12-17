// Picks a few handmade products to show at the end of a blog post, matched to
// what the post is about, so readers can find the things Lyndz makes.

type Pickable = { slug: string; name: string; images: string[] | null }

/** Product-name patterns per blog category, best match first. */
const MATCHES: Record<string, RegExp[]> = {
  'Mug of Tee': [/mug of tee/i],
  Dyslexia: [/dyslex/i, /brilliant/i, /can'?t spell/i, /mistake/i, /left or right/i],
  'ADHD & Neurodiversity': [/hyperfocus/i, /neurodivers/i, /adhd/i, /dreamer/i, /outside the box/i, /not normal/i, /fidget/i],
  Personal: [/proud/i, /choose people/i, /fix it/i, /family/i, /photo/i],
  Creativity: [/3d/i, /personalised/i, /night light/i, /sign/i],
  'Tech & AI': [/3d/i, /key ?ring/i, /fidget/i, /nfc/i, /stand/i],
}

/** What a post is about: its title (slug) wins when it names the topic,
 *  e.g. "How I Actually Use AI With Dyslexia" is filed under Tech & AI. */
export function postTopic(post: { slug: string; category: string }): string {
  if (/mug-of-tee/i.test(post.slug)) return 'Mug of Tee'
  if (/dyslex/i.test(post.slug)) return 'Dyslexia'
  if (/adhd|hyperfocus|neurodivers/i.test(post.slug)) return 'ADHD & Neurodiversity'
  return post.category
}

/** Small stable number from a string, so each post gets its own mix. */
function seed(s: string): number {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

function rotate<T>(list: T[], by: number): T[] {
  if (list.length === 0) return list
  const k = by % list.length
  return [...list.slice(k), ...list.slice(0, k)]
}

/**
 * Up to `n` products for a post: ones matching its category first (rotated per
 * post for variety), then any other products with a photo. Never repeats one,
 * never returns a product without a photo.
 */
export function pickProductsForPost<T extends Pickable>(
  post: { slug: string; category: string },
  products: T[],
  n = 3,
): T[] {
  const withPhoto = products.filter((p) => p.images && p.images.length > 0)
  const patterns = MATCHES[postTopic(post)] ?? []
  const matched = withPhoto.filter((p) => patterns.some((re) => re.test(p.name)))
  const s = seed(post.slug)
  const picked = rotate(matched, s).slice(0, n)
  if (picked.length < n) {
    const rest = rotate(
      withPhoto.filter((p) => !picked.includes(p)),
      s,
    )
    picked.push(...rest.slice(0, n - picked.length))
  }
  return picked
}
