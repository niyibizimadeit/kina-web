import type { ButtonHTMLAttributes } from 'react'

type CommonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  loading?: boolean
  block?: boolean
  size?: 'md' | 'lg'
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  )
}

function sizeClass(size: 'md' | 'lg'): string {
  return size === 'lg' ? 'h-[64px] desk:h-[68px]' : 'h-[58px]'
}

/** Main button: gold, ink text, 58 px, light top line and 4 px darker bottom edge.
    Pressed: moves down 3 px and the edge disappears. */
export function MainButton({
  loading = false,
  block = true,
  size = 'md',
  disabled,
  className,
  children,
  ...rest
}: CommonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'bg-gold-button type-button text-ink rounded-btn inline-flex items-center justify-center gap-2 px-6 select-none',
        'shadow-[inset_0_2px_0_rgba(255,255,255,0.5),inset_0_-4px_0_rgba(10,16,60,0.14),0_12px_24px_rgba(8,8,40,0.18)]',
        'transition-transform duration-100',
        'active:translate-y-[3px] active:shadow-[inset_0_2px_0_rgba(255,255,255,0.5),0_4px_10px_rgba(8,8,40,0.12)]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0',
        sizeClass(size),
        block ? 'w-full max-w-[640px]' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      <span>{children}</span>
    </button>
  )
}

/** Second button: tint background, accent-text, same height as the main button. */
export function SecondButton({
  loading = false,
  block = true,
  size = 'md',
  disabled,
  className,
  children,
  ...rest
}: CommonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'bg-tint type-button text-accent-text rounded-btn inline-flex items-center justify-center gap-2 px-6 select-none',
        'transition-transform duration-100 active:translate-y-[3px]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:active:translate-y-0',
        sizeClass(size),
        block ? 'w-full max-w-[640px]' : '',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      <span>{children}</span>
    </button>
  )
}

/** Text button: plain bold text with a 44 px touch area. */
export function TextButton({
  loading = false,
  disabled,
  className,
  children,
  ...rest
}: Omit<CommonProps, 'block' | 'size'>) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={[
        'type-body text-accent-text inline-flex min-h-11 items-center justify-center gap-2 px-2 font-bold select-none',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className ?? '',
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {loading ? <Spinner /> : null}
      <span>{children}</span>
    </button>
  )
}
