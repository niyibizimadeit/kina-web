import type { ReactNode } from 'react'

/** Hero panel: the blue gradient panel with white text. One card or number may break its edge. */
export function HeroPanel({
  children,
  glow = false,
  className,
}: {
  children: ReactNode
  glow?: boolean
  className?: string
}) {
  return (
    <section
      className={`bg-hero rounded-panel relative overflow-hidden text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.35),0_20px_36px_rgba(42,75,255,0.32)] ${className ?? ''}`}
    >
      {glow ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[34px] -right-[52px] size-[210px] rounded-full bg-[radial-gradient(circle_at_34%_26%,#7C93FF,#2A4BFF_58%,#1226A8)] opacity-75"
        />
      ) : null}
      {children}
    </section>
  )
}

/** Tile: surface card with a blue picture area on top. Lifts 3 px on hover (computer). */
export function Tile({
  title,
  meta,
  media,
  tone = 'light',
  className,
}: {
  title: string
  meta?: string
  media: ReactNode
  tone?: 'light' | 'deep'
  className?: string
}) {
  const gradient = tone === 'deep' ? 'bg-linear-to-br from-blue to-blue-deep' : 'bg-linear-to-br from-blue-light to-blue'
  return (
    <div
      className={`rounded-tile bg-surface border-line border shadow-[0_10px_22px_rgba(20,22,60,0.10)] transition-transform duration-150 desk:hover:-translate-y-[3px] ${className ?? ''}`}
    >
      <div className={`mx-[5px] mt-[5px] flex h-[118px] items-center justify-center overflow-hidden rounded-[20px] ${gradient}`}>
        {media}
      </div>
      <div className="flex flex-col gap-[3px] px-3 pt-2.5 pb-[13px]">
        <span className="text-base font-extrabold">{title}</span>
        {meta ? <span className="text-[13px] font-semibold text-muted">{meta}</span> : null}
      </div>
    </div>
  )
}

/** Glass: only on blue. A translucent pill over the hero gradient. */
export function Glass({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={`glass inline-flex items-center gap-1.5 ${className ?? ''}`}>{children}</span>
}
