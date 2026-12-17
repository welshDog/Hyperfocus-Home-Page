'use client'

import { useRef, useState } from 'react'
import { findEgg } from '@/lib/hyper/find'
import {
  ARCADE_GIFT_COINS,
  ARCADE_GIFT_URL,
  HINT_AFTER,
  RIDDLE,
  RIDDLE_HINT,
  isRiddleAnswer,
} from '@/lib/hyper/riddle'

// A tiny paw print in the footer. Tap it for a riddle; solve it to unlock
// a one-time bonus in the HYPERFOCUS ARCADE.
export function RiddlePaw() {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [guess, setGuess] = useState('')
  const [misses, setMisses] = useState(0)
  const [wrong, setWrong] = useState(false)
  const [solved, setSolved] = useState(false)

  function open() {
    setWrong(false)
    dialog.current?.showModal()
  }

  function check(e: React.FormEvent) {
    e.preventDefault()
    if (!guess.trim()) return
    if (isRiddleAnswer(guess)) {
      setSolved(true)
      setWrong(false)
      findEgg('riddle')
    } else {
      setMisses((m) => m + 1)
      setWrong(true)
      setGuess('')
      input.current?.focus()
    }
  }

  const showHint = misses >= HINT_AFTER

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-label="A paw print. What's this?"
        className="touch-target inline-flex items-center justify-center rounded-lg text-base opacity-40 grayscale transition hover:opacity-100 hover:grayscale-0 focus-visible:opacity-100 focus-visible:grayscale-0"
      >
        <span aria-hidden="true">🐾</span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="riddle-title"
        className="w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-paper p-0 text-neutral-900 shadow-2xl backdrop:bg-black/60 dark:bg-card dark:text-neutral-50"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id="riddle-title" className="font-heading text-xl font-bold">
              {solved ? 'You cracked it! 🎉' : 'A riddle 🐾'}
            </h2>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="touch-target -mr-2 -mt-2 inline-flex items-center justify-center rounded-lg text-lg text-neutral-600 hover:bg-brand/10 dark:text-neutral-400"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          {solved ? (
            <div className="mt-4">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                It&apos;s an <strong>arcade</strong>. And we&apos;ve got one! Three brain games,
                one coin wallet, free to play.
              </p>
              <p className="mt-3 rounded-xl bg-ink p-4 text-center font-heading font-bold text-[#00f0ff] ring-1 ring-[#00f0ff]/50">
                +{ARCADE_GIFT_COINS} ⚡ Arcade Coins waiting for you
              </p>
              <a
                href={ARCADE_GIFT_URL}
                target="_blank"
                rel="noopener"
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-brand px-5 font-semibold text-white hover:bg-brand-600"
              >
                Open the arcade 🕹️
              </a>
              <p className="mt-2 text-center text-xs text-neutral-600 dark:text-neutral-400">
                Opens in a new tab. The bonus works once per device.
              </p>
            </div>
          ) : (
            <form onSubmit={check} className="mt-4">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">{RIDDLE}</p>
              <label htmlFor="riddle-guess" className="sr-only">
                Your answer
              </label>
              <div className="mt-4 flex gap-2">
                <input
                  id="riddle-guess"
                  ref={input}
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  autoComplete="off"
                  placeholder="Your answer"
                  className="min-h-11 min-w-0 flex-1 rounded-lg border border-black/10 bg-white px-3 text-base dark:border-white/15 dark:bg-ink"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-11 items-center rounded-lg bg-brand px-4 font-semibold text-white hover:bg-brand-600"
                >
                  Check
                </button>
              </div>
              <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm text-neutral-600 dark:text-neutral-400">
                {wrong && (showHint ? `Not quite. Hint: ${RIDDLE_HINT}` : 'Not quite, have another go!')}
              </p>
            </form>
          )}
        </div>
      </dialog>
    </>
  )
}
