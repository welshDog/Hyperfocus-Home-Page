/** Share card URL for a page: /api/og?title=…&tag=…
 *  Relative on purpose: metadataBase in app/layout.tsx makes it absolute. */
export function ogImage(title: string, tag?: string): string {
  const params = new URLSearchParams({ title })
  if (tag) params.set('tag', tag)
  return `/api/og?${params.toString()}`
}

/** Title sizes that keep long titles inside the card. */
export function titleSize(text: string, wide: boolean): number {
  const n = text.length
  if (wide) return n > 70 ? 56 : n > 40 ? 68 : 80
  return n > 50 ? 48 : n > 28 ? 58 : 68
}

/** A product photo, shrunk by Supabase so the card renders fast
 *  (originals are ~4 MB). Non-Supabase URLs pass through unchanged. */
export function ogProductPhoto(url: string | undefined): string | null {
  if (!url) return null
  const marker = '/storage/v1/object/public/'
  if (!url.includes(marker)) return url
  return `${url.replace(marker, '/storage/v1/render/image/public/')}?width=800&height=800&resize=cover&quality=80`
}
