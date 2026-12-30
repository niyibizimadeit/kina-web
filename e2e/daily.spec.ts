import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Browser } from '@playwright/test'
import { BASE_URL } from './helpers'

interface ContentQuestion {
  id: string
  answer: number
}
const MUSIC = JSON.parse(readFileSync(join(process.cwd(), 'content/questions/music.json'), 'utf8')) as ContentQuestion[]
const ANSWERS = new Map(MUSIC.map((q) => [q.id, q.answer]))

function adminKey(): string {
  const raw = readFileSync(join(process.cwd(), '.dev.vars'), 'utf8')
  const match = /^ADMIN_KEY=(.+)$/m.exec(raw)
  if (!match?.[1]) throw new Error('ADMIN_KEY missing from .dev.vars')
  return match[1].trim()
}

/** The daily set only uses approved questions; approve the music theme for the test. */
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

test.describe('the daily trivia run', () => {
  test('a guest plays 10 questions; answers are checked on the server; one run a day', async ({ browser }) => {
    test.setTimeout(90_000)
    await approveMusic(browser)
    const context = await browser.newContext()

    const startRes = await context.request.post(`${BASE_URL}/api/daily/start`)
    expect(startRes.status()).toBe(200)
    const start = await startRes.json()
    expect(start.state).toBe('playing')
    expect(start.question.index).toBe(0)
    expect(start.question.total).toBe(10)
    expect(start.question.options.en).toHaveLength(4)
    expect(start.question.options.rw).toHaveLength(4)
    // The right answer is never sent before locking in.
    expect(JSON.stringify(start)).not.toMatch(/"answer"\s*:/)

    let question = start.question
    for (let i = 0; i < 10; i++) {
      expect(question.index, `index at ${i}`).toBe(i)
      expect(JSON.stringify(question), `q ${i}`).not.toMatch(/"answer"\s*:/)
      const correct = ANSWERS.get(question.id)
      expect(correct, `answer for ${question.id}`).toBeDefined()
      const choice = i < 8 ? (correct ?? 0) : ((correct ?? 0) + 1) % 4

      const res = await context.request.post(`${BASE_URL}/api/daily/answer`, {
        data: { q: question.id, choice },
      })
      expect(res.status()).toBe(200)
      const body = await res.json()
      expect(body.answer).toBe(correct)
      expect(body.correct).toBe(i < 8)
      if (i < 9) {
        expect(body.finished).toBe(false)
        // Between questions: the reveal shows first; the next question starts on /next.
        const nextRes = await context.request.post(`${BASE_URL}/api/daily/next`)
        expect(nextRes.status()).toBe(200)
        const nextBody = await nextRes.json()
        expect(nextBody.state).toBe('playing')
        expect(nextBody.question.index).toBe(i + 1)
        expect(JSON.stringify(nextBody)).not.toMatch(/"answer"\s*:/)
        question = nextBody.question
      } else {
        expect(body.finished).toBe(true)
        expect(body.result.score).toBe(8)
        expect(body.result.total).toBe(10)
        expect(body.result.ms).toBeGreaterThan(0)
        expect(body.result.marks).toHaveLength(10)
        expect(body.result.marks.slice(0, 8).every(Boolean)).toBe(true)
        expect(body.result.marks.slice(8).some(Boolean)).toBe(false)
      }
    }

    // One scored run a day.
    const state = await (await context.request.get(`${BASE_URL}/api/daily`)).json()
    expect(state.state).toBe('done')
    expect(state.result.score).toBe(8)
    const again = await (await context.request.post(`${BASE_URL}/api/daily/start`)).json()
    expect(again.state).toBe('done')
    expect(again.result.score).toBe(8)
    const late = await context.request.post(`${BASE_URL}/api/daily/answer`, {
      data: { q: question.id, choice: 0 },
    })
    expect(late.status()).toBe(409)
    await context.close()
  })

  test('the same set for everyone; idle before starting; stale and bad answers are refused', async ({
    browser,
  }) => {
    await approveMusic(browser)
    const a = await browser.newContext()
    const b = await browser.newContext()

    const idle = await (await a.request.get(`${BASE_URL}/api/daily`)).json()
    expect(idle.state).toBe('idle')

    const sa = await (await a.request.post(`${BASE_URL}/api/daily/start`)).json()
    const sb = await (await b.request.post(`${BASE_URL}/api/daily/start`)).json()
    expect(sa.question.id).toBe(sb.question.id)
    expect(sa.question.text).toEqual(sb.question.text)
    expect(sa.question.options).toEqual(sb.question.options)

    const stale = await a.request.post(`${BASE_URL}/api/daily/answer`, {
      data: { q: 'not-the-current-question', choice: 0 },
    })
    expect(stale.status()).toBe(409)
    const staleBody = await stale.json()
    expect(staleBody.error).toBe('stale')
    expect(staleBody.question.id).toBe(sa.question.id)
    expect(JSON.stringify(staleBody)).not.toMatch(/"answer"\s*:/)

    const bad = await a.request.post(`${BASE_URL}/api/daily/answer`, {
      data: { q: sa.question.id, choice: 9 },
    })
    expect(bad.status()).toBe(400)

    const notStarted = await b.request.get(`${BASE_URL}/api/daily`)
    expect((await notStarted.json()).state).toBe('playing')

    await a.close()
    await b.close()
  })
})
