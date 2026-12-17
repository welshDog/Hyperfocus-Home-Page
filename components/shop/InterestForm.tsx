'use client'

import { useState } from 'react'
import { CheckCircle2, Loader2, Mail } from 'lucide-react'
import { Button } from '@/components/ui/Button'

type State = 'idle' | 'loading' | 'done' | 'error'

/** Shown instead of Buy Now while card payments are switched off. */
export function InterestForm({ productId }: { productId: string }) {
  const [email, setEmail] = useState('')
  const [state, setState] = useState<State>('idle')
  const [error, setError] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setState('loading')
    setError('')
    try {
      const res = await fetch('/api/interest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, email }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) {
        setState('error')
        setError(data.error ?? 'Something went wrong. Please try again.')
        return
      }
      setState('done')
    } catch {
      setState('error')
      setError('Could not reach the server. Please try again.')
    }
  }

  if (state === 'done') {
    return (
      <div
        role="status"
        className="flex items-center gap-3 rounded-xl bg-brand/10 p-4 text-brand-700 dark:bg-brand-300/15 dark:text-brand-200"
      >
        <CheckCircle2 className="h-5 w-5 shrink-0" />
        <p className="text-sm font-medium">
          You&apos;re on the list. Diolch! I&apos;ll email you when you can buy
          it. 🐕
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-2">
      <label htmlFor="interest-email" className="font-heading font-semibold">
        Rather buy on the website? Leave your email.
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative sm:flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-600 dark:text-neutral-400" />
          <input
            id="interest-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@email.com"
            aria-describedby="interest-note"
            className="h-12 w-full rounded-xl border border-black/10 bg-white pl-10 pr-3 text-base text-neutral-900 placeholder:text-neutral-400 focus-visible:border-brand focus-visible:outline-none dark:border-white/10 dark:bg-card dark:text-neutral-100"
          />
        </div>
        <Button
          type="submit"
          size="lg"
          variant="outline"
          disabled={state === 'loading'}>
          {state === 'loading' ? (
            <Loader2 className="h-5 w-5 animate-spin" aria-label="Saving" />
          ) : (
            'Tell me when'
          )}
        </Button>
      </div>
      <p
        id="interest-note"
        className="text-sm text-neutral-600 dark:text-neutral-400"
      >
        I&apos;ll email you when online checkout opens, and only about this
        product.
      </p>
      {state === 'error' && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </form>
  )
}
