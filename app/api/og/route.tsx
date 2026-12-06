import { ImageResponse } from 'next/og'
import { OG_SIZE, TitleCard, loadOgFonts } from '@/lib/ogCard'

// Generic share card: /api/og?title=...&tag=...
// Node runtime so the brand fonts can be read from assets/fonts.
export const runtime = 'nodejs'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const title = (searchParams.get('title') ?? 'Built for brains that don’t switch off').slice(0, 120)
  const tag = searchParams.get('tag')?.slice(0, 40) ?? null

  return new ImageResponse(<TitleCard title={title} tag={tag} />, {
    ...OG_SIZE,
    fonts: await loadOgFonts(),
    headers: { 'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' },
  })
}
