'use client'

import { useRef, useState } from 'react'
import { Loader2, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function BuyButton({
  productId,
  inStock,
}: {
  productId: string
  inStock: boolean
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  async function checkout() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      })
      const data = (await res.json()) as { url?: string; error?: string }
      if (!res.ok || !data.url) {
        setError(data.error ?? 'Could not start checkout. Please try again.')
        setLoading(false)
        return
      }
      const url = data.url
      // HYPER MODE: confetti, then go. Never holds checkout up > 300ms.
      if (document.documentElement.dataset.hyper === 'on') {
        const r = btnRef.current?.getBoundingClientRect()
        void import('@/lib/hyper/confetti')
          .then(({ burstConfetti }) => {
            if (r) burstConfetti(r.left + r.width / 2, r.top + r.height / 2)
          })
          .catch(() => {})
        window.setTimeout(() => {
          window.location.href = url
        }, 250)
        return
      }
      window.location.href = url
    } catch {
      setError('Could not reach checkout. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <Button
        ref={btnRef}
        size="lg"
        onClick={checkout}
        disabled={loading || !inStock}
        className="w-full sm:w-auto"
      >
        {loading ? (
          <Loader2 className="h-5 w-5 animate-spin" />
        ) : (
          <ShoppingBag className="h-5 w-5" />
        )}
        {inStock ? 'Buy Now' : 'Out of stock'}
      </Button>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  )
}
