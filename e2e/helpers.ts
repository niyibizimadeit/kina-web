import { expect, type Browser, type BrowserContext, type Page } from '@playwright/test'

export const BASE_URL = 'http://localhost:5173'

export const VIEWPORTS = [
  { name: 'phone-360', width: 360, height: 800, kind: 'phone' },
  { name: 'phone-390', width: 390, height: 844, kind: 'phone' },
  { name: 'tablet-800', width: 800, height: 900, kind: 'tablet' },
  { name: 'computer-1280', width: 1280, height: 720, kind: 'computer' },
  { name: 'computer-1440', width: 1440, height: 900, kind: 'computer' },
  { name: 'computer-1920', width: 1920, height: 1080, kind: 'computer' },
] as const

export const THEMES = ['light', 'dark'] as const
export const LANGS = ['rw', 'en'] as const

export type Theme = (typeof THEMES)[number]
export type Lang = (typeof LANGS)[number]

export interface OpenOptions {
  width: number
  height: number
  theme?: Theme
  lang?: Lang
  colorScheme?: 'light' | 'dark'
}

export interface OpenedKit {
  context: BrowserContext
  page: Page
  requests: string[]
  errors: string[]
}

/** Opens the kit page with the given viewport and (optionally) chosen theme and language. */
export async function openKit(browser: Browser, opts: OpenOptions): Promise<OpenedKit> {
  const context = await browser.newContext({
    viewport: { width: opts.width, height: opts.height },
    reducedMotion: 'reduce',
    colorScheme: opts.colorScheme ?? opts.theme ?? 'light',
  })
  const cookies: { name: string; value: string; url: string }[] = []
  if (opts.theme) cookies.push({ name: 'kina_theme', value: opts.theme, url: BASE_URL })
  if (opts.lang) cookies.push({ name: 'kina_locale', value: opts.lang, url: BASE_URL })
  if (cookies.length > 0) await context.addCookies(cookies)

  const page = await context.newPage()
  const requests: string[] = []
  const errors: string[] = []
  page.on('request', (r) => requests.push(r.url()))
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e)}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console: ${msg.text()}`)
  })
  await page.goto('/kit')
  await page.evaluate(() => document.fonts.ready)
  await expect(page.getByTestId('kit')).toBeVisible()
  return { context, page, requests, errors }
}
