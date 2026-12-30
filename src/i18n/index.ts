import rw from './rw.json'
import en from './en.json'
import { readCookie, writeCookie } from '../lib/cookies'

export type Locale = 'rw' | 'en'

export const LOCALES: readonly Locale[] = ['rw', 'en']
export const LOCALE_COOKIE = 'kina_locale'

export const messages = { rw, en } as const
export type MessageKey = keyof typeof rw
export type Vars = Record<string, string | number>

export type Translate = (key: MessageKey, vars?: Vars) => string

export function isLocale(value: unknown): value is Locale {
  return value === 'rw' || value === 'en'
}

/** Fill named gaps in a single pass (values are never re-scanned). */
export function t(locale: Locale, key: MessageKey, vars?: Vars): string {
  const template: string = messages[locale][key]
  if (!vars) return template
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  )
}

export function translate(locale: Locale): Translate {
  return (key, vars) => t(locale, key, vars)
}

export function readLocaleCookie(): Locale | null {
  const value = readCookie(LOCALE_COOKIE)
  return isLocale(value) ? value : null
}

export function writeLocaleCookie(locale: Locale): void {
  writeCookie(LOCALE_COOKIE, locale)
}
