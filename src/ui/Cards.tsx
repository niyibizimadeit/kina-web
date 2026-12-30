import type { CSSProperties } from 'react'

const RANKS = ['a', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'j', 'q', 'k'] as const
const SUITS = ['s', 'h', 'c', 'd'] as const
const SPECIAL = ['joker', 'joker2', 'back'] as const

const CODES = new Set<string>([...RANKS.flatMap((r) => SUITS.map((s) => `${r}${s}`)), ...SPECIAL])

export function isCardCode(code: string): boolean {
  return CODES.has(code)
}

/** Card image URL; anything unknown falls back to the card back. */
export function cardUrl(code: string): string {
  return `/cards/${isCardCode(code) ? code : 'back'}.webp`
}

/** Ratio 5:7, corners 9.2% of the width. Decorative unless a label is given
    (rank words are not in the i18n files yet — do not invent copy). */
export function PlayingCard({
  code,
  alt = '',
  className,
  style,
}: {
  code: string
  alt?: string
  className?: string
  style?: CSSProperties
}) {
  return (
    <img
      src={cardUrl(code)}
      alt={alt}
      loading="lazy"
      draggable={false}
      className={`rounded-card aspect-[5/7] object-cover ${className ?? ''}`}
      style={style}
    />
  )
}

export function CardBack({ className, style }: { className?: string; style?: CSSProperties }) {
  return <PlayingCard code="back" className={className} style={style} />
}
