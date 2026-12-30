import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Browser } from '@playwright/test'
import { BASE_URL } from './helpers'

interface ContentQuestion {
  id: string
  answer: number
  text: { en: string; rw: string }
}
const qdir = join(process.cwd(), 'content/questions')
const ALL: ContentQuestion[] = readdirSync(qdir)
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(readFileSync(join(qdir, f), 'utf8')) as ContentQuestion[])
const ANSWER_BY_EN = new Map(ALL.map((q) => [q.text.en.trim(), q.answer]))
const MUSIC = JSON.parse(readFileSync(join(qdir, 'music.json'), 'utf8')) as ContentQuestion[]

function adminKey(): string {
  const raw = readFileSync(join(process.cwd(), '.dev.vars'), 'utf8')
  const match = /^ADMIN_KEY=(.+)$/m.exec(raw)
  if (!match?.[1]) throw new Error('ADMIN_KEY missing from .dev.vars')
  return match[1].trim()
}

async function approveMusic(browser: Browser): Promise<void> {
  const context = await browser.newContext()
  await context.request.post(`${BASE_URL}/api/admin/login`, { data: { key: adminKey() } })
  for (const q of MUSIC) {
    const res = await context.request.post(`${BASE_URL}/api/admin/questions/${q.id}/status`, {
      data: { status: 'approved' },
    })
    expect(res.status(), `approve ${q.id}`).toBe(200)
  }
  await context.close()
}

test.describe('trivia player screens', () => {
  test('a phone plays the full loop: home, 10 questions, result, one run a day', async ({ browser }) => {
    test.setTimeout(150_000)
    await approveMusic(browser)
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    await context.addCookies([{ name: 'kina_locale', value: 'en', url: BASE_URL }])
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(String(e)))

    await page.goto('/')
    await expect(page.getByTestId('home')).toBeVisible()
    await expect(page.getByTestId('home-play')).toHaveText('Play')
    await page.getByTestId('home-play').click()

    await expect(page.getByTestId('daily')).toBeVisible()
    await expect(page.getByTestId('progress')).toContainText('1 of 10')

    for (let i = 0; i < 10; i++) {
      await expect(page.getByTestId('timer')).toBeVisible()
      const qText = (await page.getByTestId('daily').locator('h1').innerText()).trim()
      const answer = ANSWER_BY_EN.get(qText)
      expect(answer, `answer for "${qText}"`).toBeDefined()
      const idx = answer ?? 0

      await expect(page.getByTestId('lock-button')).toBeDisabled()
      await page.getByTestId(`option-${idx}`).click()
      await expect(page.getByTestId(`option-${idx}`)).toHaveAttribute('data-state', 'selected')
      await expect(page.getByTestId('lock-button')).toBeEnabled()
      await page.getByTestId('lock-button').click()

      // Reveal: the correct option is marked, the timer is gone.
      await expect(page.getByTestId(`option-${idx}`)).toHaveAttribute('data-state', 'correct')
      await expect(page.getByTestId('timer')).toHaveCount(0)

      if (i < 9) {
        await expect(page.getByTestId('lock-button')).toHaveText('Next')
        await page.getByTestId('lock-button').click()
        await expect(page.getByTestId('progress')).toContainText(`${i + 2} of 10`)
      } else {
        await expect(page.getByTestId('lock-button')).toHaveText('Done')
        await page.getByTestId('lock-button').click()
      }
    }

    await expect(page.getByTestId('result')).toBeVisible()
    await expect(page.getByTestId('result-score')).toContainText('10')
    await expect(page.getByTestId('result-marks').locator('span')).toHaveCount(10)
    await page.getByTestId('result-done').click()

    await expect(page.getByTestId('home')).toBeVisible()
    await expect(page.getByTestId('home-play')).toHaveText('Open')
    // One scored run a day: opening the daily again shows the result.
    await page.getByTestId('home-play').click()
    await expect(page.getByTestId('result')).toBeVisible()
    expect(errors).toEqual([])
    await context.close()
  })

  test('a computer is driven by the keyboard: 1-4, arrows, Enter, Esc', async ({ browser }) => {
    await approveMusic(browser)
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } })
    await context.addCookies([{ name: 'kina_locale', value: 'en', url: BASE_URL }])
    const page = await context.newPage()

    await page.goto('/')
    await expect(page.getByTestId('home')).toBeVisible()
    await expect(page.locator('aside')).toBeVisible()
    await page.getByTestId('home-play').click()
    await expect(page.getByTestId('daily')).toBeVisible()
    await expect(page.locator('[data-layout="computer"]')).toBeVisible()
    await expect(page.getByTestId('timer')).toBeVisible()
    await expect(page.getByText('Press 1 to 4 to choose, Enter to lock in')).toBeVisible()

    await page.keyboard.press('2')
    await expect(page.getByTestId('option-1')).toHaveAttribute('data-state', 'selected')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByTestId('option-2')).toHaveAttribute('data-state', 'selected')
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByTestId('option-1')).toHaveAttribute('data-state', 'selected')

    await page.keyboard.press('Enter')
    await expect(page.getByTestId('timer')).toHaveCount(0)
    await expect(page.getByTestId('lock-button')).toHaveText('Next')

    await page.keyboard.press('Enter')
    await expect(page.getByTestId('progress')).toContainText('2 of 10')
    await expect(page.getByTestId('timer')).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(page.getByTestId('home')).toBeVisible()

    // Resuming the run continues at question 2.
    await page.getByTestId('home-play').click()
    await expect(page.getByTestId('progress')).toContainText('2 of 10')
    await context.close()
  })

  test('the clock runs out: the question is skipped and the right answer is revealed', async ({
    browser,
  }) => {
    await approveMusic(browser)
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } })
    await context.addCookies([{ name: 'kina_locale', value: 'en', url: BASE_URL }])
    const page = await context.newPage()
    await page.clock.install()
    await page.goto('/daily')
    await expect(page.getByTestId('timer')).toBeVisible()
    await page.clock.fastForward(16_000)
    await expect(page.getByTestId('timer')).toHaveCount(0)
    await expect(page.getByTestId('lock-button')).toHaveText('Next')
    // The correct option is marked; no option is marked as a wrong pick.
    await expect(page.locator('[data-testid^="option-"][data-state="correct"]')).toHaveCount(1)
    await expect(page.locator('[data-testid^="option-"][data-state="wrong"]')).toHaveCount(0)
    await context.close()
  })
})
