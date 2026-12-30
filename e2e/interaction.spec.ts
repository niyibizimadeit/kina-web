import { expect, test } from '@playwright/test'
import { BASE_URL, openKit } from './helpers'

test('keyboard: the main button takes the 3 px gold outline and Enter activates it', async ({
  browser,
}) => {
  const { context, page, errors } = await openKit(browser, {
    width: 390,
    height: 844,
    theme: 'light',
    lang: 'en',
  })
  await page.evaluate(() => {
    const w = window as unknown as { __clicks?: number }
    w.__clicks = 0
    document
      .querySelector('[data-testid="kit-main-button"]')
      ?.addEventListener('click', () => {
        w.__clicks = (w.__clicks ?? 0) + 1
      })
  })

  let reached = false
  for (let i = 0; i < 20 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await page.evaluate(
      () => document.activeElement?.getAttribute('data-testid') === 'kit-main-button',
    )
  }
  expect(reached, 'Tab reaches the main button').toBe(true)

  const outline = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement as Element)
    return { width: s.outlineWidth, style: s.outlineStyle, color: s.outlineColor }
  })
  expect(outline.style).toBe('solid')
  expect(outline.width).toBe('3px')
  expect(outline.color).toBe('rgb(233, 185, 73)')

  await page.keyboard.press('Enter')
  expect(await page.evaluate(() => (window as unknown as { __clicks?: number }).__clicks)).toBe(1)
  expect(errors).toEqual([])
  await context.close()
})

test('disabled and loading buttons do not fire', async ({ browser }) => {
  const { context, page } = await openKit(browser, {
    width: 390,
    height: 844,
    theme: 'light',
    lang: 'en',
  })
  await expect(page.getByTestId('kit-disabled-button')).toBeDisabled()
  const loading = page.getByTestId('kit-loading-button')
  await expect(loading).toBeDisabled()
  await expect(loading).toHaveAttribute('aria-busy', 'true')
  await context.close()
})

test('the language button flips every label and the choice is remembered', async ({ browser }) => {
  const { context, page } = await openKit(browser, {
    width: 390,
    height: 844,
    theme: 'light',
    lang: 'en',
  })
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.getByTestId('kit-main-button')).toContainText('Beat Kevin')

  await page.getByRole('banner').getByRole('button', { name: 'Language' }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'rw')
  await expect(page.getByTestId('kit-main-button')).toContainText('Tsinda Kevin')
  const cookies = await context.cookies()
  expect(cookies.find((c) => c.name === 'kina_locale')?.value).toBe('rw')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'rw')
  await expect(page.getByTestId('kit-main-button')).toContainText('Tsinda Kevin')
  await context.close()
})

test('first visit asks the server once for the language', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
  const page = await context.newPage()
  let calls = 0
  await page.route('**/api/locale', async (route) => {
    calls++
    await route.fulfill({ json: { locale: 'rw' } })
  })
  await page.goto('/kit')
  await expect(page.locator('html')).toHaveAttribute('lang', 'rw')
  await expect(page.getByTestId('kit-main-button')).toContainText('Tsinda Kevin')
  expect(calls).toBe(1)
  await context.close()
})

test('a live first visit resolves a language and the server stores it', async ({ browser }) => {
  // The answer depends on where the request comes from (Rwanda → rw), so assert
  // that the page and the stored cookie agree, not a fixed language.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'en-US' })
  const page = await context.newPage()
  await page.goto('/kit')
  await expect(page.getByTestId('kit')).toBeVisible()
  const lang = await page.locator('html').getAttribute('lang')
  expect(['rw', 'en']).toContain(lang)
  const cookies = await context.cookies(BASE_URL)
  expect(cookies.find((c) => c.name === 'kina_locale')?.value).toBe(lang)
  await context.close()
})

test('the theme follows the phone at first; the switch overrides and remembers', async ({
  browser,
}) => {
  const { context, page } = await openKit(browser, {
    width: 390,
    height: 844,
    colorScheme: 'dark',
    lang: 'en',
  })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.getByRole('button', { name: 'Dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const cookies = await context.cookies()
  expect(cookies.find((c) => c.name === 'kina_theme')?.value).toBe('light')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await context.close()
})

test('phone controls are at least 44 px (design exceptions: language controls) and named', async ({
  browser,
}) => {
  const { context, page } = await openKit(browser, {
    width: 390,
    height: 844,
    theme: 'light',
    lang: 'en',
  })
  const controls = await page.evaluate(() => {
    const els = [...document.querySelectorAll('button, a[href], [role="radio"]')]
    return els
      .filter((el) => {
        const r = el.getBoundingClientRect()
        const s = getComputedStyle(el)
        return r.width > 0 && r.height > 0 && s.visibility !== 'hidden'
      })
      .map((el) => {
        const r = el.getBoundingClientRect()
        const name = (el.getAttribute('aria-label') || el.textContent || '').trim()
        return { tag: el.tagName, name, w: Math.round(r.width), h: Math.round(r.height) }
      })
  })
  expect(controls.length).toBeGreaterThan(10)
  for (const el of controls) {
    expect(el.name.length, `unnamed <${el.tag}>`).toBeGreaterThan(0)
    // design.md §6 fixes the language button at 40 px and the switch at 42 px (36 + 3 + 3 padding).
    const minHeight = ['Language', 'Kinyarwanda', 'English'].includes(el.name) ? 36 : 44
    expect(el.h, `${el.name} height ${el.h}`).toBeGreaterThanOrEqual(minHeight)
    expect(el.w, `${el.name} width ${el.w}`).toBeGreaterThanOrEqual(44)
  }
  await context.close()
})

test('both languages render with no gaps or raw keys left on screen', async ({ browser }) => {
  for (const lang of ['rw', 'en'] as const) {
    const { context, page } = await openKit(browser, {
      width: 390,
      height: 844,
      theme: 'light',
      lang,
    })
    const text = await page.getByTestId('kit').innerText()
    expect(text, lang).not.toMatch(/[{}]/)
    expect(text, lang).not.toContain('beat_player')
    expect(text, lang).not.toContain('n_friends_playing')
    await context.close()
  }
})
