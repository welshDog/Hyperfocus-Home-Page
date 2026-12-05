import { Navbar } from '@/components/layout/Navbar'
import { Footer } from '@/components/layout/Footer'
import { Suspense } from 'react'
import { ViewTransitions } from '@/components/fx/ViewTransitions'
import { HyperMount } from '@/components/hyper/HyperMount'
import { EggHub } from '@/components/hyper/EggHub'

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Suspense fallback={null}>
        <ViewTransitions />
      </Suspense>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <HyperMount />
      <EggHub />
    </div>
  )
}
