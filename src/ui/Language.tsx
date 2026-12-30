import { useI18n } from '../i18n/Provider'
import { IconGlobe } from './icons'

/** Phone: globe and RW or EN, 40 px high, one tap toggles. */
export function LanguageButton({ className }: { className?: string }) {
  const { locale, toggleLocale, t } = useI18n()
  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={t('language')}
      className={`bg-surface shadow-[0_0_0_1px_var(--line)] inline-flex h-10 min-w-11 items-center gap-1.5 rounded-full pr-3 pl-2.5 text-sm font-extrabold ${className ?? ''}`}
    >
      <IconGlobe size={18} />
      <span>{locale === 'rw' ? 'RW' : 'EN'}</span>
    </button>
  )
}

/** Kinyarwanda and English side by side, the chosen one in blue. Language names stay in their own language. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n()
  return (
    <span
      role="group"
      aria-label={t('language')}
      className={`bg-bg grid h-[42px] w-[200px] grid-cols-[1.35fr_1fr] rounded-[21px] p-[3px] text-sm font-extrabold shadow-[inset_0_0_0_1px_var(--line)] ${className ?? ''}`}
    >
      {(['rw', 'en'] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={locale === l}
          onClick={() => setLocale(l)}
          className={`rounded-[18px] ${locale === l ? 'bg-blue text-white' : 'text-muted hover:text-text'}`}
        >
          {l === 'rw' ? 'Kinyarwanda' : 'English'}
        </button>
      ))}
    </span>
  )
}
