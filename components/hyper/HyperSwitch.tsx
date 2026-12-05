'use client'

import { useState } from 'react'
import { Zap } from 'lucide-react'
import { hyperStore, useHyper } from '@/lib/hyper/store'
import { sound } from '@/lib/hyper/sound'

// "Built for brains that don't switch off… so switch it ON."
export function HyperSwitch({ wide = false }: { wide?: boolean }) {
  const { hyper } = useHyper()
  const [pulse, setPulse] = useState(false)

  function toggle() {
    const next = !hyper
    hyperStore.setHyper(next)
    if (next) {
      sound.play('power')
      setPulse(true)
      window.setTimeout(() => setPulse(false), 450)
    }
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={hyper}
      aria-label="HYPER MODE"
      title={hyper ? 'HYPER MODE is on' : "Built for brains that don't switch off… so switch it ON"}
      onClick={toggle}
      data-pulse={pulse ? 'true' : undefined}
      className={[
        'hyper-switch touch-target inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 font-heading text-xs font-bold tracking-widest transition-colors',
        wide ? 'w-full justify-start px-3 py-3 text-sm' : '',
        hyper
          ? 'bg-ink text-[#00f0ff] dark:bg-white/10'
          : 'text-neutral-600 hover:bg-brand/10 hover:text-brand dark:text-neutral-300 dark:hover:bg-brand-300/10 dark:hover:text-brand-200',
      ].join(' ')}
    >
      <Zap className="h-4 w-4 shrink-0" fill={hyper ? 'currentColor' : 'none'} />
      <span className={wide ? '' : 'hidden sm:inline'}>HYPER</span>
      {wide && <span className="ml-auto text-xs font-medium opacity-70">{hyper ? 'ON' : 'OFF'}</span>}
    </button>
  )
}
