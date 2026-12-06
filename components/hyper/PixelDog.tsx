import { PIXEL_DOG_ART, PIXEL_DOG_FILL } from '@/lib/hyper/pixelDog'

export function PixelDog({
  className,
  title = 'WelshDog',
}: {
  className?: string
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 16 12"
      shapeRendering="crispEdges"
      className={className}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
    >
      {PIXEL_DOG_ART.flatMap((row, y) =>
        row.split('').map((ch, x) =>
          PIXEL_DOG_FILL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={PIXEL_DOG_FILL[ch]} /> : null,
        ),
      )}
    </svg>
  )
}
