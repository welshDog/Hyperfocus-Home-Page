'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { BROSKI, EGGS, EGG_IDS, KONAMI, createSequenceDetector } from '@/lib/hyper/eggs'
import { hyperStore, useHyper } from '@/lib/hyper/store'
import { sound } from '@/lib/hyper/sound'
import {
  EGG_EVENT,
  OPEN_TRACKER_EVENT,
  findEgg,
  openEggTracker,
  type EggFoundDetail,
} from '@/lib/hyper/find'
import { PixelDog } from '@/components/hyper/PixelDog'

const TOTAL = EGG_IDS.length
const SHARE_URL = 'https://welshdog.shop/?ref=hyperbrain'
const IDLE_MS = 60_000

function isEditable(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false
  return t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)
}

let consoleGreeted = false

// Listens for easter eggs, celebrates finds, and shows the tracker.
export function EggHub() {
  const { hyper, eggs } = useHyper()
  const [toast, setToast] = useState<string | null>(null)
  const [asleep, setAsleep] = useState(false)
  const [copied, setCopied] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const toastTimer = useRef(0)
  const asleepRef = useRef(false)

  // Toasts queue up so two finds at once both get their moment.
  const queue = useRef<string[]>([])
  const showNext = useCallback(() => {
    const next = queue.current.shift() ?? null
    setToast(next)
    toastTimer.current = next ? window.setTimeout(showNext, 4500) : 0
  }, [])
  const say = useCallback(
    (text: string) => {
      queue.current.push(text)
      if (!toastTimer.current) showNext()
    },
    [showNext],
  )

  const openTracker = useCallback(() => {
    const d = dialog.current
    if (d && !d.open) d.showModal()
  }, [])

  // Celebrate finds.
  useEffect(() => {
    function onFound(e: Event) {
      const { id, isNew } = (e as CustomEvent<EggFoundDetail>).detail
      if (!isNew) return
      const count = hyperStore.get().eggs.length
      sound.play('egg')
      say(`Egg found: ${EGGS[id].title} · ${count}/${TOTAL}`)
      if (count === TOTAL) window.setTimeout(openTracker, 900)
    }
    window.addEventListener(EGG_EVENT, onFound)
    window.addEventListener(OPEN_TRACKER_EVENT, openTracker)
    return () => {
      window.removeEventListener(EGG_EVENT, onFound)
      window.removeEventListener(OPEN_TRACKER_EVENT, openTracker)
    }
  }, [say, openTracker])

  // Konami, "broski", and "?" for the tracker.
  useEffect(() => {
    const detect = createSequenceDetector({ konami: KONAMI, broski: BROSKI })
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const editable = isEditable(e.target)
      if (e.key === '?' && !editable) {
        openTracker()
        return
      }
      const hit = detect(e.key, editable)
      if (hit === 'konami') {
        hyperStore.setHyper(true)
        sound.play('power')
        document.documentElement.dataset.surge = 'true'
        window.setTimeout(() => delete document.documentElement.dataset.surge, 1200)
        findEgg('konami')
      } else if (hit === 'broski') {
        findEgg('broski')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openTracker])

  // First time HYPER MODE goes on: tell them there are secrets.
  useEffect(() => {
    if (!hyper) return
    try {
      if (localStorage.getItem('wd-hyper-seen')) return
      localStorage.setItem('wd-hyper-seen', '1')
    } catch {
      return
    }
    say(`HYPER MODE ON. There are secrets on this site… ${hyperStore.get().eggs.length}/${TOTAL} found. Press ? to see.`)
  }, [hyper, say])

  // Developer console egg.
  useEffect(() => {
    const w = window as typeof window & { wd?: () => string }
    w.wd = () => {
      findEgg('console')
      return '🐕 Dev Mode unlocked. Want this whole shop engine for yourself? welshdog.shop/white-label'
    }
    if (consoleGreeted) return
    consoleGreeted = true
    console.info(
      '%c  /^ ^\\\n / 0 0 \\   WelshDog\n V\\ Y /V   built by a dyslexic Welsh dev with ADHD\n  / - \\\n /    |    Psst… run wd() for a secret.\n',
      'color:#01696f;font-family:monospace;font-size:13px',
    )
  }, [])

  // Power nap: HYPER MODE left alone for a minute falls asleep.
  useEffect(() => {
    if (!hyper) return
    function nap() {
      asleepRef.current = true
      setAsleep(true)
    }
    let timer = window.setTimeout(nap, IDLE_MS)
    function wake() {
      window.clearTimeout(timer)
      if (asleepRef.current) {
        asleepRef.current = false
        setAsleep(false)
        findEgg('sleep')
      }
      timer = window.setTimeout(nap, IDLE_MS)
    }
    const evs = ['pointermove', 'keydown', 'scroll', 'touchstart'] as const
    evs.forEach((ev) => window.addEventListener(ev, wake, { passive: true }))
    return () => {
      window.clearTimeout(timer)
      evs.forEach((ev) => window.removeEventListener(ev, wake))
    }
  }, [hyper])

  async function share() {
    const text = `I found all ${TOTAL} secrets on welshdog.shop. Certified Hyperfocus Brain 🧠⚡ Can you?`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Certified Hyperfocus Brain', text, url: SHARE_URL })
        return
      }
      await navigator.clipboard.writeText(`${text} ${SHARE_URL}`)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
    } catch {
      // Share sheet closed or clipboard blocked: nothing to do.
    }
  }

  const allFound = eggs.length === TOTAL

  return (
    <>
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex max-w-[calc(100vw-2rem)] justify-end">
        <div role="status" aria-live="polite">
          {toast && (
            <button
              type="button"
              onClick={openEggTracker}
              className="egg-toast pointer-events-auto flex min-h-11 items-center gap-3 rounded-xl bg-ink px-4 py-3 text-left text-sm font-medium text-white shadow-xl ring-1 ring-[#00f0ff]/50"
            >
              <PixelDog className="h-6 w-8 shrink-0" title="" />
              <span>{toast}</span>
            </button>
          )}
        </div>
      </div>

      {asleep && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/80 text-center text-white backdrop-blur-sm"
        >
          <div>
            <PixelDog className="mx-auto h-24 w-32 opacity-80" title="" />
            <p className="mt-4 font-heading text-2xl font-bold">zzz… power nap</p>
            <p className="mt-1 text-white/70">Even hyper brains need a rest. Move to wake me up.</p>
          </div>
        </div>
      )}

      <dialog
        ref={dialog}
        aria-labelledby="egg-tracker-title"
        className="w-[min(28rem,calc(100vw-2rem))] rounded-2xl bg-paper p-0 text-neutral-900 shadow-2xl backdrop:bg-black/60 dark:bg-card dark:text-neutral-50"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close()
        }}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="egg-tracker-title" className="text-xl font-bold">
                Secrets found: {eggs.length}/{TOTAL}
              </h2>
              <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                Every page hides something. Hints below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="touch-target -mr-2 -mt-2 inline-flex items-center justify-center rounded-lg text-lg text-neutral-600 dark:text-neutral-400 hover:bg-brand/10"
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          {allFound && (
            <div className="mt-5 rounded-xl bg-ink p-5 text-center text-white ring-1 ring-[#00f0ff]/50">
              <PixelDog className="mx-auto h-12 w-16" title="" />
              <p className="mt-3 font-heading text-lg font-bold text-[#00f0ff]">
                Certified Hyperfocus Brain
              </p>
              <p className="mt-1 text-sm text-white/75">
                All {TOTAL} found. You don&apos;t switch off either, do you?
              </p>
              <button
                type="button"
                onClick={share}
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-brand px-5 font-semibold text-white hover:bg-brand-600"
              >
                {copied ? 'Copied! Send it to your mates' : 'Share your badge'}
              </button>
            </div>
          )}

          <ul className="mt-5 flex flex-col gap-2">
            {EGG_IDS.map((id) => {
              const found = eggs.includes(id)
              return (
                <li
                  key={id}
                  className="flex items-center gap-3 rounded-lg border border-black/5 px-3 py-2 text-sm dark:border-white/10"
                >
                  <span aria-hidden="true" className="text-base">
                    {found ? '✅' : '🔒'}
                  </span>
                  <span className={found ? 'font-semibold' : 'text-neutral-600 dark:text-neutral-400'}>
                    {found ? EGGS[id].title : EGGS[id].hint}
                  </span>
                  <span className="sr-only">{found ? '(found)' : '(not found yet)'}</span>
                </li>
              )
            })}
          </ul>
        </div>
      </dialog>
    </>
  )
}
