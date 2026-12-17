import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Heart } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { getProducts } from '@/lib/products'
import { pickProductsForPost } from '@/lib/blog-products'
import { formatPrice } from '@/lib/utils'

/** "Made by me" box at the end of a blog post: 3 matching handmade products.
 *  Renders nothing if the shop has no products to show. */
export async function PostProducts({ slug, category }: { slug: string; category: string }) {
  const products = pickProductsForPost({ slug, category }, await getProducts())
  if (products.length === 0) return null

  return (
    <section aria-labelledby="post-products-heading" className="mt-10">
      <Card className="p-4 sm:p-6">
        <h2
          id="post-products-heading"
          className="flex items-center gap-2 text-lg font-bold sm:text-xl"
        >
          <Heart className="h-5 w-5 shrink-0 text-brand dark:text-brand-200" aria-hidden="true" />
          Made by me, in Wales
        </h2>
        <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
          Every one is handmade. Tap one to see it, then order on Messenger.
        </p>

        <ul className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
          {products.map((p) => (
            <li key={p.slug}>
              <Link href={`/shop/${p.slug}`} className="group block rounded-xl">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-neutral-100 dark:bg-neutral-800">
                  <Image
                    src={p.images![0]}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 33vw, 200px"
                    className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-2 line-clamp-2 text-sm font-medium leading-snug group-hover:text-brand dark:group-hover:text-brand-200">
                  {p.name}
                </p>
                <p className="text-sm font-bold text-brand dark:text-brand-200">
                  {formatPrice(p.price)}
                </p>
              </Link>
            </li>
          ))}
        </ul>

        <Link
          href="/shop"
          className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-brand hover:underline dark:text-brand-200"
        >
          See everything in the shop <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Card>
    </section>
  )
}
