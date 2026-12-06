import { ImageResponse } from 'next/og'
import { getProductBySlug } from '@/lib/products'
import { formatPrice } from '@/lib/utils'
import { OG_SIZE, ProductCard, TitleCard, loadOgFonts } from '@/lib/ogCard'
import { ogProductPhoto } from '@/lib/og'

// Share card for each product: photo, name, price. Next wires this up as
// og:image for the page automatically.
export const alt = 'WelshDog Designs product'
export const size = OG_SIZE
export const contentType = 'image/png'
export const revalidate = 3600

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [product, fonts] = await Promise.all([getProductBySlug(slug), loadOgFonts()])

  const card = product ? (
    <ProductCard
      name={product.name}
      price={formatPrice(product.price)}
      category={String(product.category)}
      imageUrl={ogProductPhoto(product.images?.[0])}
    />
  ) : (
    <TitleCard title="Original gear from the workshop" tag="Shop" />
  )

  return new ImageResponse(card, { ...size, fonts })
}
