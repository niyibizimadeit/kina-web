import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  isLocale,
  readLocaleCookie,
  translate,
  writeLocaleCookie,
  type Locale,
  type Translate,
} from './index'

interface I18nValue {
  locale: Locale
  setLocale: (locale: Locale) => void
  toggleLocale: () => void
  t: Translate
}

const I18nContext = createContext<I18nValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale | null>(() => readLocaleCookie())
  const askedRef = useRef(false)

  // First visit: no cookie yet. Ask the server once, before rendering any text,
  // so a visitor in Rwanda never sees English flash first.
  useEffect(() => {
    if (locale !== null || askedRef.current) return
    askedRef.current = true
    fetch('/api/locale')
      .then((res) => (res.ok ? (res.json() as Promise<{ locale?: string }>) : null))
      .then((data) => {
        const next: Locale = data && isLocale(data.locale) ? data.locale : 'en'
        setLocaleState(next)
      })
      .catch(() => setLocaleState('en'))
  }, [locale])

  const setLocale = useCallback((next: Locale) => {
    writeLocaleCookie(next)
    setLocaleState(next)
  }, [])

  const toggleLocale = useCallback(() => {
    if (locale !== null) setLocale(locale === 'rw' ? 'en' : 'rw')
  }, [locale, setLocale])

  const value = useMemo<I18nValue | null>(() => {
    if (locale === null) return null
    return { locale, setLocale, toggleLocale, t: translate(locale) }
  }, [locale, setLocale, toggleLocale])

  useEffect(() => {
    if (locale !== null) document.documentElement.lang = locale
  }, [locale])

  if (value === null) return null
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext)
  if (!value) throw new Error('useI18n must be used inside I18nProvider')
  return value
}

export function useT(): Translate {
  return useI18n().t
}
