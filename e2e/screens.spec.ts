import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { BASE_URL, LANGS, THEMES } from './helpers'

interface ContentQuestion {
  id: string
  text: { en: string; rw: string }
  options: { en: string[]; rw: string[] }
}
const MUSIC = JSON.parse(readFileSync(join(process.cwd(), 'content/questions/music.json'), 'utf8')) as ContentQuestion[]
const FIXTURE_Q = MUSIC[0] as ContentQuestion

const VIEWPORTS = [
  { name: 'phone-390', width: 390, height: 844 },
  { name: 'computer-1280', width: 1280, height: 720 },
] as const

const PLAYER = { id: '00000000-0000-4000-8000-000000000001', nickname: 'Aline', nicknameOwned: false, locale: 'en' }
const RESULT = {
  score: 8,
  ms: 48_000,
  total: 10,
  theme: 'music',
  marks: [true, true, true, true, false, true, true, true, false, true],
}

async function settle(page: Page) {
  await page.evaluate(async () => {
    const images = [...document.images]
    for (const img of images) img.loading = 'eager'
    await Promise.all(
      images.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((resolve) => {
              img.addEventListener('load', () => resolve(), { once: true })
              img.addEventListener('error', () => resolve(), { once: true })
            }),
      ),
    )
    await document.fonts.ready
  })
}

/* Screenshots of the player screens (Home, question, result) with API fixtures so they are
   identical on every run, in both languages and light/dark, phone and computer. */
test('screenshots: home, question and result in both languages, light and dark', async ({ browser }) => {
  test.setTimeout(180_000)
  const outDir = join(process.cwd(), 'screenshots')
  mkdirSync(outDir, { recursive: true })

  for (const vp of VIEWPORTS) {
    for (const theme of THEMES) {
      for (const lang of LANGS) {
        for (const screen of ['home', 'question', 'result'] as const) {
          const context = await browser.newContext({
            viewport: { width: vp.width, height: vp.height },
            reducedMotion: 'reduce',
            colorScheme: theme,
          })
          await context.addCookies([
            { name: 'kina_theme', value: theme, url: BASE_URL },
            { name: 'kina_locale', value: lang, url: BASE_URL },
          ])
          const page = await context.newPage()
          const errors: string[] = []
          page.on('pageerror', (e) => errors.push(String(e)))
          page.on('console', (msg) => {
            if (msg.type() === 'error') errors.push(msg.text())
          })
          await page.route('**/api/me', (route) => route.fulfill({ json: { player: PLAYER, created: false } }))
          if (screen === 'home') {
            await page.route('**/api/daily', (route) =>
              route.fulfill({ json: { day: '2026-01-01', state: 'idle' } }),
            )
            await page.goto('/')
            await expect(page.getByTestId('home')).toBeVisible()
          } else if (screen === 'question') {
            await page.route('**/api/daily', (route) =>
              route.fulfill({
                json: {
                  day: '2026-01-01',
                  state: 'playing',
                  now: Date.now(),
                  question: {
                    id: FIXTURE_Q.id,
                    index: 2,
                    total: 10,
                    text: FIXTURE_Q.text,
                    options: FIXTURE_Q.options,
                    ms: 15_000,
                    endsAt: Date.now() + 900_000,
                  },
                },
              }),
            )
            await page.goto('/daily')
            await expect(page.getByTestId('daily')).toBeVisible()
            await page.getByTestId('option-1').click()
            await expect(page.getByTestId('option-1')).toHaveAttribute('data-state', 'selected')
          } else {
            await page.route('**/api/daily', (route) =>
              route.fulfill({ json: { day: '2026-01-01', state: 'done', result: RESULT } }),
            )
            await page.goto('/daily')
            await expect(page.getByTestId('result')).toBeVisible()
          }

          await settle(page)
          await expect(page.locator('html')).toHaveAttribute('lang', lang)
          await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
          expect(overflow, `${screen} ${vp.name} ${theme} ${lang}`).toBeLessThanOrEqual(0)
          expect(errors, `${screen} ${vp.name} ${theme} ${lang}`).toEqual([])
          await page.screenshot({
            path: join(outDir, `${screen}-${vp.name}-${theme}-${lang}.png`),
            fullPage: true,
          })
          await context.close()
        }
      }
    }
  }
})
