'use client'

import { useEffect, useRef } from 'react'

const DOTS = 12

// Neon dots that chase a mouse pointer. Touch devices get nothing.
export function CursorTrail() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current
    if (!root || !window.matchMedia('(pointer: fine)').matches) return
    const dots = Array.from(root.children) as HTMLElement[]
    const pts = dots.map(() => ({ x: -100, y: -100 }))
    const target = { x: -100, y: -100 }
    let raf = 0

    function onMove(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      target.x = e.clientX
      target.y = e.clientY
    }
    function tick() {
      let x = target.x
      let y = target.y
      pts.forEach((p, i) => {
        p.x += (x - p.x) * 0.45
        p.y += (y - p.y) * 0.45
        dots[i].style.transform = `translate(${p.x}px, ${p.y}px) scale(${1 - i / DOTS})`
        x = p.x
        y = p.y
      })
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[9998]">
      {Array.from({ length: DOTS }, (_, i) => (
        <span
          key={i}
          className="absolute -left-1.5 -top-1.5 h-3 w-3 rounded-full"
          style={{
            background: i % 2 ? '#ff2bd6' : '#00f0ff',
            opacity: 0.55 - i * 0.04,
            boxShadow: '0 0 10px currentColor',
          }}
        />
      ))}
    </div>
  )
}
