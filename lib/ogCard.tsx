import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import { PIXEL_DOG_ART, PIXEL_DOG_FILL } from '@/lib/hyper/pixelDog'
import { titleSize } from '@/lib/og'

// Share cards (Open Graph / X) for welshdog.shop. Rendered by next/og
// (Satori), so every element with more than one child needs display:flex
// and only inline styles work.

export const OG_SIZE = { width: 1200, height: 630 }

const BRAND = '#01696f'
const BRAND_LIGHT = '#6fb4b6'
const INK = '#0d0d0d'
const MUTED = '#a3a3a3'

/** Space Grotesk (headings) + Inter (body), as the site uses. */
export async function loadOgFonts() {
  const dir = join(process.cwd(), 'assets/fonts')
  const [heading, body] = await Promise.all([
    readFile(join(dir, 'SpaceGrotesk-Bold.woff')),
    readFile(join(dir, 'Inter-Medium.woff')),
  ])
  return [
    { name: 'Space Grotesk', data: heading, weight: 700 as const, style: 'normal' as const },
    { name: 'Inter', data: body, weight: 500 as const, style: 'normal' as const },
  ]
}

function PixelDogArt({ size }: { size: number }) {
  return (
    <svg width={size * 16} height={size * 12} viewBox="0 0 16 12" shapeRendering="crispEdges">
      {PIXEL_DOG_ART.flatMap((row, y) =>
        row.split('').map((ch, x) =>
          PIXEL_DOG_FILL[ch] ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PIXEL_DOG_FILL[ch]} />
          ) : null,
        ),
      )}
    </svg>
  )
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        display: 'flex',
        alignSelf: 'flex-start',
        padding: '8px 20px',
        borderRadius: 999,
        border: `2px solid ${BRAND}`,
        backgroundColor: 'rgba(1,105,111,0.18)',
        color: BRAND_LIGHT,
        fontFamily: 'Inter',
        fontSize: 26,
      }}
    >
      {children}
    </div>
  )
}

/** Dark card with a teal glow, wordmark + pixel dog along the bottom. */
export function OgFrame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: INK,
        backgroundImage:
          'radial-gradient(circle at 88% 8%, rgba(1,105,111,0.45), rgba(13,13,13,0) 55%)',
        padding: '64px 72px 52px',
        fontFamily: 'Inter',
        color: 'white',
      }}
    >
      <div style={{ display: 'flex', flex: 1 }}>{children}</div>
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          marginTop: 32,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18 }}>
          <PixelDogArt size={5} />
          <div
            style={{
              display: 'flex',
              fontFamily: 'Space Grotesk',
              fontSize: 36,
              lineHeight: 1,
            }}
          >
            WelshDog<span style={{ color: BRAND_LIGHT }}>.</span>
          </div>
        </div>
        <div style={{ display: 'flex', fontSize: 24, color: MUTED }}>
          welshdog.shop · Made in South Wales
        </div>
      </div>
    </div>
  )
}

/** Any page: a tag and a big title. */
export function TitleCard({ title, tag }: { title: string; tag?: string | null }) {
  return (
    <OgFrame>
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 28 }}>
        {tag ? <Tag>{tag}</Tag> : null}
        <div
          style={{
            display: 'flex',
            fontFamily: 'Space Grotesk',
            fontSize: titleSize(title, true),
            lineHeight: 1.08,
            letterSpacing: '-0.02em',
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
      </div>
    </OgFrame>
  )
}

/** Product pages: photo on the right, name + price on the left. */
export function ProductCard({
  name,
  price,
  category,
  imageUrl,
}: {
  name: string
  price: string
  category: string
  imageUrl: string | null
}) {
  return (
    <OgFrame>
      <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: 56 }}>
        <div style={{ display: 'flex', flex: 1, flexDirection: 'column', gap: 26 }}>
          <Tag>{category}</Tag>
          <div
            style={{
              display: 'flex',
              fontFamily: 'Space Grotesk',
              fontSize: titleSize(name, false),
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
            }}
          >
            {name}
          </div>
          <div style={{ display: 'flex', fontFamily: 'Space Grotesk', fontSize: 52, color: BRAND_LIGHT }}>
            {price}
          </div>
        </div>
        {imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- Satori needs a plain img
          <img
            src={imageUrl}
            width={400}
            height={400}
            alt=""
            style={{
              width: 400,
              height: 400,
              objectFit: 'cover',
              borderRadius: 28,
              border: `3px solid ${BRAND}`,
            }}
          />
        ) : null}
      </div>
    </OgFrame>
  )
}
