// One-shot confetti burst on a throwaway canvas. No-op for reduced motion.

const COLOURS = ['#01696f', '#00f0ff', '#ff2bd6', '#ffd400', '#6fb4b6']

export function burstConfetti(x: number, y: number): void {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const canvas = document.createElement('canvas')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = window.innerWidth * dpr
  canvas.height = window.innerHeight * dpr
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, {
    position: 'fixed',
    inset: '0',
    width: '100vw',
    height: '100vh',
    pointerEvents: 'none',
    zIndex: '9999',
  })
  document.body.appendChild(canvas)
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    canvas.remove()
    return
  }
  ctx.scale(dpr, dpr)

  const pieces = Array.from({ length: 110 }, () => {
    const a = Math.random() * Math.PI * 2
    const v = 4 + Math.random() * 7
    return {
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - 5,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      w: 5 + Math.random() * 5,
      c: COLOURS[Math.floor(Math.random() * COLOURS.length)],
    }
  })

  const start = performance.now()
  function frame(now: number) {
    const t = now - start
    ctx!.clearRect(0, 0, window.innerWidth, window.innerHeight)
    ctx!.globalAlpha = Math.max(0, 1 - t / 1500)
    for (const p of pieces) {
      p.vy += 0.35
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.r += p.vr
      ctx!.save()
      ctx!.translate(p.x, p.y)
      ctx!.rotate(p.r)
      ctx!.fillStyle = p.c
      ctx!.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2)
      ctx!.restore()
    }
    if (t < 1500) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
