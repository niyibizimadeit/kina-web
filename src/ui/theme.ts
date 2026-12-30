import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { readCookie, writeCookie } from '../lib/cookies'

export type Theme = 'light' | 'dark'
export const THEME_COOKIE = 'kina_theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) listener()
}

export function isTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark'
}

function systemTheme(): Theme {
  return typeof window !== 'undefined' && window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export function storedTheme(): Theme | null {
  const value = readCookie(THEME_COOKIE)
  return isTheme(value) ? value : null
}

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme
}

/** Follows the phone at first; a switch overrides it and is remembered. */
export function setTheme(theme: Theme): void {
  writeCookie(THEME_COOKIE, theme)
  applyTheme(theme)
  emit()
}

function subscribe(callback: () => void): () => void {
  listeners.add(callback)
  const media = window.matchMedia(DARK_QUERY)
  media.addEventListener('change', callback)
  return () => {
    listeners.delete(callback)
    media.removeEventListener('change', callback)
  }
}

function getSnapshot(): Theme {
  return storedTheme() ?? systemTheme()
}

export function useTheme(): { theme: Theme; setTheme: (theme: Theme) => void; toggleTheme: () => void } {
  const theme = useSyncExternalStore<Theme>(subscribe, getSnapshot, () => 'light')
  useEffect(() => {
    applyTheme(theme)
  }, [theme])
  const toggleTheme = useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme])
  return { theme, setTheme, toggleTheme }
}
