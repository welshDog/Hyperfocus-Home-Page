'use client'

import { useEffect, useRef } from 'react'

// A drifting constellation behind the page that leans toward the pointer.
// Paused when the tab is hidden; lighter on small screens.
export function ParticleField() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    const pointer = { x: -9999, y: -9999 }
    const count = window.innerWidth < 640 ? 40 : 90
    const pts = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.0006,
      vy: (Math.random() - 0.5) * 0.0006,
      z: 0.4 + Math.random() * 0.6, // depth: size + parallax
    }))

    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      canvas!.width = w * dpr
      canvas!.height = h * dpr
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    let raf = 0
    function draw() {
      ctx!.clearRect(0, 0, w, h)
      const scroll = window.scrollY
      const link = Math.min(140, w / 8)
      const pos = pts.map((p) => {
        p.x = (p.x + p.vx + 1) % 1
        p.y = (p.y + p.vy + 1) % 1
        let x = p.x * w
        let y = ((p.y * h - scroll * 0.15 * p.z) % h + h) % h
        const dx = pointer.x - x
        const dy = pointer.y - y
        const d = Math.hypot(dx, dy)
        if (d < 180) {
          x += (dx / d) * 18 * (1 - d / 180) * p.z
          y += (dy / d) * 18 * (1 - d / 180) * p.z
        }
        return { x, y, z: p.z }
      })
      for (let i = 0; i < pos.length; i++) {
        for (let j = i + 1; j < pos.length; j++) {
          const d = Math.hypot(pos[i].x - pos[j].x, pos[i].y - pos[j].y)
          if (d < link) {
            ctx!.strokeStyle = `rgba(0, 240, 255, ${0.22 * (1 - d / link)})`
            ctx!.lineWidth = 1
            ctx!.beginPath()
            ctx!.moveTo(pos[i].x, pos[i].y)
            ctx!.lineTo(pos[j].x, pos[j].y)
            ctx!.stroke()
          }
        }
      }
      for (const p of pos) {
        ctx!.fillStyle = p.z > 0.8 ? 'rgba(255, 43, 214, 0.75)' : 'rgba(0, 240, 255, 0.7)'
        ctx!.beginPath()
        ctx!.arc(p.x, p.y, 1.2 + p.z * 1.6, 0, Math.PI * 2)
        ctx!.fill()
      }
      raf = requestAnimationFrame(draw)
    }

    function onPointer(e: PointerEvent) {
      pointer.x = e.clientX
      pointer.y = e.clientY
    }
    function onVisibility() {
      cancelAnimationFrame(raf)
      if (!document.hidden) raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-screen w-screen"
    />
  )
}
