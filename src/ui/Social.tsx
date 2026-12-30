const SOCIALS = [
  { label: 'X', href: 'https://x.com/princeuncoded' },
  { label: 'TikTok', href: 'https://www.tiktok.com/@princeuncoded' },
  { label: 'Instagram', href: 'https://www.instagram.com/princeuncoded' },
] as const

export function SocialLinks({ touch = false, className }: { touch?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-3.5 ${className ?? ''}`}>
      {SOCIALS.map((s) => (
        <a
          key={s.label}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center ${touch ? 'min-h-11 min-w-11 justify-center' : ''}`}
        >
          {s.label}
        </a>
      ))}
    </span>
  )
}

/** X, TikTok, Instagram and @princeuncoded; 13 px, muted. */
export function SocialLine({
  className,
  variant = 'default',
}: {
  className?: string
  variant?: 'default' | 'onBlue'
}) {
  const tone = variant === 'onBlue' ? 'text-white/85' : 'text-muted'
  return (
    <div
      className={`flex flex-wrap items-center justify-center gap-x-3.5 text-[13px] font-semibold ${tone} ${className ?? ''}`}
    >
      <SocialLinks touch />
      <span className="inline-flex min-h-11 items-center">@princeuncoded</span>
    </div>
  )
}
