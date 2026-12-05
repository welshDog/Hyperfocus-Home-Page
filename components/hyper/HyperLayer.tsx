'use client'

import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { hyperStore, useHyper } from '@/lib/hyper/store'
import { sound } from '@/lib/hyper/sound'
import { ParticleField } from '@/components/hyper/ParticleField'
import { CursorTrail } from '@/components/hyper/CursorTrail'

// The loud layer. Only downloaded once someone flips HYPER MODE on.
export default function HyperLayer() {
  const { muted } = useHyper()
  const [calm, setCalm] = useState(true)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setCalm(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Hover blips + click ticks on anything interactive.
  useEffect(() => {
    let last = 0
    function onOver(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      const el = (e.target as Element | null)?.closest?.('a, button')
      if (!el || el.contains(e.relatedTarget as Node | null)) return
      const now = performance.now()
      if (now - last < 80) return
      last = now
      sound.play('blip')
    }
    function onClick(e: MouseEvent) {
      if ((e.target as Element | null)?.closest?.('a, button')) sound.play('click')
    }
    document.addEventListener('pointerover', onOver)
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('pointerover', onOver)
      document.removeEventListener('click', onClick)
    }
  }, [])

  return (
    <>
      {!calm && <ParticleField />}
      {!calm && <CursorTrail />}
      <button
        type="button"
        aria-pressed={!muted}
        aria-label={muted ? 'Turn HYPER sounds on' : 'Turn HYPER sounds off'}
        onClick={() => {
          hyperStore.setMuted(!muted)
          if (muted) sound.play('power', { force: true })
        }}
        className="touch-target fixed bottom-4 left-4 z-50 inline-flex items-center justify-center rounded-full bg-ink/90 text-[#00f0ff] shadow-lg ring-1 ring-[#00f0ff]/40 backdrop-blur hover:bg-ink"
      >
        {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>
    </>
  )
}
