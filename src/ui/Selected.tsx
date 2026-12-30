import type { ReactNode } from 'react'
import { IconCheck } from './icons'

/** Selected state: 3 px gold outline plus a gold tick (design.md §6). */
export function Selected({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="radio"
      aria-checked="true"
      tabIndex={0}
      className={`bg-tint flex h-[66px] items-center justify-between gap-3 rounded-[22px] px-5 font-bold shadow-[0_0_0_3px_#E9B949] ${className ?? ''}`}
    >
      <span>{children}</span>
      <span className="bg-gold text-ink grid size-[26px] shrink-0 place-items-center rounded-full">
        <IconCheck size={14} />
      </span>
    </div>
  )
}
