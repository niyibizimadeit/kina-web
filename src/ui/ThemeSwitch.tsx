import { useI18n } from '../i18n/Provider'
import { useTheme } from './theme'

/** Theme switch for the kit page. The real one lives in the menu (Phase 2/3). */
export function ThemeSwitch({ className }: { className?: string }) {
  const { t } = useI18n()
  const { theme, toggleTheme } = useTheme()
  const on = theme === 'dark'
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={on}
      className={`bg-surface shadow-[0_0_0_1px_var(--line)] inline-flex min-h-11 items-center gap-2 rounded-btn px-4 text-sm font-bold ${className ?? ''}`}
    >
      <span aria-hidden="true" className={`h-5 w-9 rounded-full p-0.5 ${on ? 'bg-blue' : 'bg-line'}`}>
        <span className={`block size-4 rounded-full bg-white shadow ${on ? 'translate-x-4' : ''}`} />
      </span>
      {t('dark_mode')}
    </button>
  )
}
