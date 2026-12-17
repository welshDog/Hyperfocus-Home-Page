import Image from 'next/image'
import Link from 'next/link'
import { Gift } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { CHRISTMAS_ITEMS, isChristmasOn, pickChristmasItems } from '@/lib/christmas'
import { getProductsBySlugs } from '@/lib/products'
import { formatPrice } from '@/lib/utils'

/** Compact Christmas block for the top of the home page. Renders nothing
 *  after Christmas Day, or when none of the products are live. */
export async function ChristmasSection() {
  if (!isChristmasOn()) return null

  const products = await getProductsBySlugs(CHRISTMAS_ITEMS.map((i) => i.slug))
  const items = pickChristmasItems(products)
  if (items.length === 0) return null

  return (
    <section
      aria-labelledby="christmas-heading"
      className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-10 lg:px-8"
    >
      <Card className="p-4 sm:p-6">
        <h2
          id="christmas-heading"
          className="flex items-center gap-2 text-xl font-bold sm:text-2xl"
        >
          <Gift
            className="h-5 w-5 shrink-0 text-brand dark:text-brand-200"
            aria-hidden="true"
          />
          Christmas gifts, made in Wales
        </h2>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Pick one and message us. We&apos;ll tell you if it can reach you in
          time.
        </p>

        <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
          {items.map(({ label, product }) => (
            <li key={product.slug}>
              <Link
                href={`/shop/${product.slug}`}
                className="group block rounded-xl"
              >
                <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
                  {product.images?.[0] && (
                    <Image
                      src={product.images[0]}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 33vw, 170px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                </div>
                <p className="mt-2 text-sm font-medium leading-snug group-hover:text-brand dark:group-hover:text-brand-200">
                  {label}
                </p>
                <p className="text-sm font-bold text-brand dark:text-brand-200">
                  {formatPrice(product.price)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Card>
    </section>
  )
}
