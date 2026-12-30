import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { BASE_URL } from './helpers'

function adminKey(): string {
  const raw = readFileSync(join(process.cwd(), '.dev.vars'), 'utf8')
  const match = /^ADMIN_KEY=(.+)$/m.exec(raw)
  if (!match?.[1]) throw new Error('ADMIN_KEY missing from .dev.vars')
  return match[1].trim()
}

test.describe('admin content review', () => {
  test('questions need the admin cookie', async ({ request }) => {
    const res = await request.get(`${BASE_URL}/api/admin/questions`)
    expect(res.status()).toBe(401)
  })

  test('wrong key is refused; right key opens the queue of 150 questions', async ({ browser }) => {
    const context = await browser.newContext()
    const bad = await context.request.post(`${BASE_URL}/api/admin/login`, { data: { key: 'wrong-key' } })
    expect(bad.status()).toBe(401)

    const good = await context.request.post(`${BASE_URL}/api/admin/login`, { data: { key: adminKey() } })
    expect(good.status()).toBe(200)
    const cookie = (await context.cookies(BASE_URL)).find((c) => c.name === 'kina_admin')
    expect(cookie?.httpOnly).toBe(true)

    const list = await (await context.request.get(`${BASE_URL}/api/admin/questions`)).json()
    expect(list.questions.length).toBe(150)
    expect(list.counts.draft + list.counts.approved + list.counts.rejected).toBe(150)
    await context.close()
  })

  test('approve, reject with a note, and send back to draft', async ({ browser }) => {
    const context = await browser.newContext()
    await context.request.post(`${BASE_URL}/api/admin/login`, { data: { key: adminKey() } })
    const id = 'rw-geo-01'

    const approved = await (
      await context.request.post(`${BASE_URL}/api/admin/questions/${id}/status`, { data: { status: 'approved' } })
    ).json()
    expect(approved.question.status).toBe('approved')
    expect(approved.question.checkedBy).toBe('owner')

    const rejected = await (
      await context.request.post(`${BASE_URL}/api/admin/questions/${id}/status`, {
        data: { status: 'rejected', note: 'check the source' },
      })
    ).json()
    expect(rejected.question.status).toBe('rejected')
    expect(rejected.question.reviewNote).toBe('check the source')

    const back = await (
      await context.request.post(`${BASE_URL}/api/admin/questions/${id}/status`, { data: { status: 'draft' } })
    ).json()
    expect(back.question.status).toBe('draft')
    expect(back.question.checkedBy).toBeNull()
    await context.close()
  })

  test('edits are validated and saved; editing an approved question sends it back to draft', async ({
    browser,
  }) => {
    const context = await browser.newContext()
    await context.request.post(`${BASE_URL}/api/admin/login`, { data: { key: adminKey() } })
    const id = 'rw-geo-02'

    const bad = await context.request.patch(`${BASE_URL}/api/admin/questions/${id}`, {
      data: { sourceUrl: 'not-a-url' },
    })
    expect(bad.status()).toBe(400)

    const list = await (await context.request.get(`${BASE_URL}/api/admin/questions`)).json()
    const before = list.questions.find((q: { id: string }) => q.id === id)

    await context.request.post(`${BASE_URL}/api/admin/questions/${id}/status`, { data: { status: 'approved' } })
    const edited = await (
      await context.request.patch(`${BASE_URL}/api/admin/questions/${id}`, {
        data: { textRw: `${before.textRw} ` },
      })
    ).json()
    expect(edited.question.status).toBe('draft')
    expect(edited.question.checkedBy).toBeNull()

    // restore the original wording
    const restored = await (
      await context.request.patch(`${BASE_URL}/api/admin/questions/${id}`, { data: { textRw: before.textRw } })
    ).json()
    expect(restored.question.textRw).toBe(before.textRw)
    await context.close()
  })

  test('the admin page signs in and approves through the UI', async ({ browser }) => {
    const id = 'rw-geo-03'
    // Make sure this question starts as a draft, whatever earlier runs left behind.
    const reset = await browser.newContext()
    await reset.request.post(`${BASE_URL}/api/admin/login`, { data: { key: adminKey() } })
    await reset.request.post(`${BASE_URL}/api/admin/questions/${id}/status`, { data: { status: 'draft' } })
    await reset.close()

    const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    const page = await context.newPage()
    await page.goto('/admin')
    await page.getByLabel('Admin key').fill(adminKey())
    await page.getByRole('button', { name: 'Sign in' }).click()
    // Signed in: the filter row (with counts) appears.
    await expect(page.getByRole('button', { name: /^To check \d+/ })).toBeVisible()

    await page.getByRole('button', { name: /^All/ }).click()
    const card = page.getByTestId(`question-${id}`)
    await expect(card).toBeVisible()
    await expect(card.getByTestId('status-badge')).toContainText('To check')

    await card.getByTestId(`approve-${id}`).click()
    await expect(card.getByTestId('status-badge')).toContainText('Approved')

    await card.getByTestId(`draft-${id}`).click()
    await expect(card.getByTestId('status-badge')).toContainText('To check')
    await context.close()
  })
})
