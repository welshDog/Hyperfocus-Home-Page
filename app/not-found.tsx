import type { Metadata } from 'next'
import { ArrowRight } from 'lucide-react'
import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { ButtonLink } from '@/components/ui/Button'
import { PixelDog } from '@/components/hyper/PixelDog'
import { EggHub } from '@/components/hyper/EggHub'
import { HyperMount } from '@/components/hyper/HyperMount'
import { LostDogEgg } from '@/components/hyper/LostDogEgg'

export const metadata: Metadata = {
  title: 'Lost dog',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main className="flex flex-1 items-center">
        <section className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
          <PixelDog className="lost-dog mx-auto h-24 w-32" title="A lost pixel dog" />
          <p className="mt-6 font-heading text-sm font-semibold uppercase tracking-widest text-brand dark:text-brand-200">
            404 · Lost dog
          </p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">This page wandered off.</h1>
          <p className="mt-4 text-neutral-600 dark:text-neutral-300">
            It happens to the best of us. Usually mid-sentence. The good news: you
            just found a secret.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href="/" size="lg">
              Take me home
            </ButtonLink>
            <ButtonLink href="/shop" size="lg" variant="outline">
              Browse the shop
              <ArrowRight className="h-5 w-5" />
            </ButtonLink>
          </div>
        </section>
      </main>
      <Footer />
      <HyperMount />
      <EggHub />
      <LostDogEgg />
    </div>
  )
}
