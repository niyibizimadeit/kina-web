type LogoProps = {
  tone?: 'onBlue' | 'onWhite'
  height?: number
  className?: string
}

const TONES = {
  onBlue: { triangle: '#fff', arrow: '#E9B949', ina: '#fff' },
  onWhite: { triangle: '#2A4BFF', arrow: '#E3A62F', ina: '#2A4BFF' },
} as const

const K_TRIANGLE = 'M2.60,2.60L2.60,97.40L48.60,50.00Z'
const K_ARROW = 'M60.10,50.00L106.10,2.60L136.10,2.60L90.10,50.00L136.10,97.40L106.10,97.40Z'
const LETTERS = [
  'M150.30,2.60L167.10,2.60L167.10,97.40L150.30,97.40Z',
  'M182.30,2.60L202.10,2.60L252.30,58.40L252.30,2.60L269.10,2.60L269.10,97.40L249.30,97.40L199.10,41.60L199.10,97.40L182.30,97.40Z',
  'M279.30,97.40L317.20,2.60L344.20,2.60L382.10,97.40L357.60,97.40L330.70,33.60L303.80,97.40Z',
]

function Path({ d, color }: { d: string; color: string }) {
  return <path d={d} fill={color} fillRule="evenodd" stroke={color} strokeWidth="5.2" strokeLinejoin="round" />
}

/** The Kina word mark. Never recolour by hand — use tone; never type it in a font. */
export function Logo({ tone = 'onWhite', height = 27, className }: LogoProps) {
  const c = TONES[tone]
  return (
    <svg
      viewBox="0 0 384.7 100"
      role="img"
      aria-label="Kina"
      className={className}
      style={{ height, width: (height * 384.7) / 100, display: 'block' }}
    >
      <Path d={K_TRIANGLE} color={c.triangle} />
      <Path d={K_ARROW} color={c.arrow} />
      {LETTERS.map((d) => (
        <Path key={d} d={d} color={c.ina} />
      ))}
    </svg>
  )
}

/** The mark alone: app icon, card back, profile picture. */
export function Mark({ tone = 'onWhite', width = 20, className }: LogoProps & { width?: number }) {
  const c = TONES[tone]
  return (
    <svg
      viewBox="0 0 138.7 100"
      role="img"
      aria-label="Kina"
      className={className}
      style={{ width, height: (width * 100) / 138.7, display: 'block' }}
    >
      <Path d={K_TRIANGLE} color={c.triangle} />
      <Path d={K_ARROW} color={c.arrow} />
    </svg>
  )
}
