// The WelshDog, hand-drawn in pixels. 16×12 grid, facing right.
// . empty · B fur · D dark (ears, eye, nose, tail tip, paws) · C teal collar
const ART = [
  '...........DD...',
  '..........DBBD..',
  '..........BBBBBD',
  '..........BDBBBB',
  'D.........BBBB..',
  'BD.......CCCC...',
  '.BBBBBBBBBBBB...',
  '.BBBBBBBBBBBB...',
  '.BBBBBBBBBBBB...',
  '.BB.BB....BB.BB.',
  '.BB.BB....BB.BB.',
  '.DD.DD....DD.DD.',
]

const FILL: Record<string, string> = { B: '#c8843a', D: '#3b2414', C: '#01696f' }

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
      {ART.flatMap((row, y) =>
        row.split('').map((ch, x) =>
          FILL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={FILL[ch]} /> : null,
        ),
      )}
    </svg>
  )
}
