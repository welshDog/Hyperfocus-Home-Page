'use client'

import { useEffect, useRef } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { shouldTransition } from '@/lib/hyper/links'

// Runs internal link clicks through the View Transitions API so pages
// cross-fade and product images morph. Browsers without support, and
// visitors who prefer reduced motion, get normal navigation.
export function ViewTransitions() {
  const router = useRouter()
  const pathname = usePathname()
  const search = useSearchParams()
  const pending = useRef<(() => void) | null>(null)

  // The new route has rendered: let the transition animate to it.
  useEffect(() => {
    pending.current?.()
    pending.current = null
  }, [pathname, search])

  useEffect(() => {
    if (typeof document.startViewTransition !== 'function') return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')

    function onClick(e: MouseEvent) {
      if (reduce.matches) return
      const a = (e.target as Element | null)?.closest?.('a[href]')
      if (!(a instanceof HTMLAnchorElement)) return
      const path = shouldTransition(
        { href: a.href, target: a.target, download: a.hasAttribute('download') },
        e,
        window.location.origin,
        window.location.pathname,
      )
      if (!path || path === window.location.pathname + window.location.search) return

      e.preventDefault()
      document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            pending.current = resolve
            // Safety net: never hold the old page frozen for long.
            window.setTimeout(resolve, 2000)
            router.push(path)
          }),
      )
    }

    // Capture phase: runs before next/link's own handler, which then sees
    // defaultPrevented and stands down.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [router])

  return null
}
