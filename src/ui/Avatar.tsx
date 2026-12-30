import { cardUrl } from './Cards'

export type AvatarSize = 28 | 38 | 42 | 48 | 58 | 78
export type AvatarTone = 'blue' | 'white' | 'gold' | 'tint'

const SIZE_CLASS: Record<AvatarSize, string> = {
  28: 'size-7 text-[10px]',
  38: 'size-[38px] text-sm',
  42: 'size-[42px] text-[15px]',
  48: 'size-12 text-base',
  58: 'size-[58px] text-xl',
  78: 'size-[78px] text-[26px]',
}

const TONE_CLASS: Record<AvatarTone, string> = {
  blue: 'bg-blue text-white',
  white: 'bg-white text-blue-deep',
  gold: 'bg-gold text-ink',
  tint: 'bg-tint text-accent-text',
}

/** Circle with the first letter, or a character card. Gold ring = their turn. */
export function Avatar({
  name,
  size = 38,
  tone = 'blue',
  turn = false,
  card,
  label,
  className,
}: {
  name: string
  size?: AvatarSize
  tone?: AvatarTone
  turn?: boolean
  card?: string
  label?: string
  className?: string
}) {
  const ring = turn ? 'shadow-[0_0_0_4px_#E9B949]' : ''
  if (card) {
    return (
      <img
        src={cardUrl(card)}
        alt={label ?? ''}
        loading="lazy"
        draggable={false}
        className={`shrink-0 rounded-full object-cover ${ring} ${className ?? ''}`}
        style={{ width: size, height: size }}
      />
    )
  }
  const letter = (name.trim().charAt(0) || '?').toUpperCase()
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`font-display inline-grid shrink-0 place-items-center rounded-full font-extrabold tracking-display ${SIZE_CLASS[size]} ${TONE_CLASS[tone]} ${ring} ${className ?? ''}`}
    >
      {letter}
    </span>
  )
}
