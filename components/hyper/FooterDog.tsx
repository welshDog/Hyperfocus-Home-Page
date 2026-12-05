'use client'

import { useEffect, useState } from 'react'
import { findEgg } from '@/lib/hyper/find'
import { PixelDog } from '@/components/hyper/PixelDog'

const TROT_MS = 8000
const rand = (min: number, max: number) => min + Math.random() * (max - min)

// Every so often a little dog trots along the footer. Catch it!
// Reduced motion: it just sits and peeks from the corner instead.
export function FooterDog() {
  const [run, setRun] = useState(0) // bumps each trot so the animation restarts
  const [visible, setVisible] = useState(false)
  const [calm, setCalm] = useState(false)
  const [caught, setCaught] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCalm(true)
      setVisible(true)
      return
    }
    let t = 0
    function trot(delay: number) {
      t = window.setTimeout(() => {
        setRun((r) => r + 1)
        setVisible(true)
        t = window.setTimeout(() => {
          setVisible(false)
          trot(rand(45_000, 90_000))
        }, TROT_MS)
      }, delay)
    }
    trot(rand(10_000, 20_000)) // first visit comes a bit sooner
    return () => window.clearTimeout(t)
  }, [])

  if (!visible) return null

  return (
    <button
      key={run}
      type="button"
      aria-label="Catch the dog"
      onClick={() => {
        setCaught(true)
        findEgg('dog')
      }}
      className={[
        'footer-dog absolute bottom-2 z-10 inline-flex h-11 w-14 items-end justify-center',
        calm ? 'right-4' : 'left-0',
        caught ? 'footer-dog--caught' : '',
      ].join(' ')}
      style={calm ? undefined : { animationDuration: `${TROT_MS}ms` }}
    >
      <PixelDog className="h-8 w-11" title="" />
    </button>
  )
}
