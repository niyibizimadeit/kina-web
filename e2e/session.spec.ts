import { expect, test } from '@playwright/test'
import { BASE_URL } from './helpers'

test.describe('guest player and session', () => {
  test('the server issues an HttpOnly, SameSite=Lax cookie on a first visit', async ({ browser }) => {
    const context = await browser.newContext()
    const res = await context.request.get(`${BASE_URL}/api/me`)
    const setCookie = res.headers()['set-cookie'] ?? ''
    expect(setCookie).toContain('kina_session=')
    expect(setCookie).toContain('HttpOnly')
    expect(setCookie).toContain('SameSite=Lax')

    const body = await res.json()
    expect(body.created).toBe(true)
    expect(body.player.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(body.player.nickname.length).toBeGreaterThan(1)
    expect(body.player.nicknameOwned).toBe(false)
    await context.close()
  })

  test('the app creates the guest on boot and keeps the same player afterwards', async ({ browser }) => {
    const context = await browser.newContext()
    const page = await context.newPage()
    await page.goto('/kit')
    await expect(page.getByTestId('kit')).toBeVisible()
    // The app asks /api/me on boot; wait for its cookie.
    await expect
      .poll(async () => (await context.cookies(BASE_URL)).some((c) => c.name === 'kina_session'))
      .toBe(true)

    const cookies = await context.cookies(BASE_URL)
    const session = cookies.find((c) => c.name === 'kina_session')
    expect(session?.httpOnly).toBe(true)
    expect(session?.sameSite).toBe('Lax')

    const me = await (await context.request.get(`${BASE_URL}/api/me`)).json()
    expect(me.created).toBe(false)
    await page.reload()
    await expect(page.getByTestId('kit')).toBeVisible()
    const again = await (await context.request.get(`${BASE_URL}/api/me`)).json()
    expect(again.player.id).toBe(me.player.id)
    await context.close()
  })

  test('a bad cookie is replaced with a fresh guest', async ({ browser }) => {
    const context = await browser.newContext()
    await context.addCookies([{ name: 'kina_session', value: 'not-a-real-token', url: BASE_URL }])
    const res = await context.request.get(`${BASE_URL}/api/me`)
    expect(res.headers()['set-cookie']).toContain('kina_session=')
    const body = await res.json()
    expect(body.created).toBe(true)
    const next = await (await context.request.get(`${BASE_URL}/api/me`)).json()
    expect(next.player.id).toBe(body.player.id)
    await context.close()
  })

  test('two visitors are two different players', async ({ browser }) => {
    const a = await browser.newContext()
    const b = await browser.newContext()
    const pa = await (await a.request.get(`${BASE_URL}/api/me`)).json()
    const pb = await (await b.request.get(`${BASE_URL}/api/me`)).json()
    expect(pa.player.id).not.toBe(pb.player.id)
    await a.close()
    await b.close()
  })

  test('a guest player takes the language from the locale cookie', async ({ browser }) => {
    const context = await browser.newContext()
    await context.addCookies([{ name: 'kina_locale', value: 'en', url: BASE_URL }])
    const body = await (await context.request.get(`${BASE_URL}/api/me`)).json()
    expect(body.player.locale).toBe('en')
    await context.close()
  })
})
