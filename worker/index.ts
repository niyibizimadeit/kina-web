import { Hono } from 'hono'
import { adminRoutes } from './adminRoutes'
import { dailyRoutes } from './dailyRoutes'
import { ensureGuestSession } from './session'
import {
  LOCALE_COOKIE,
  countryFromRequest,
  decideLocale,
  localeCookieHeader,
  readCookieValue,
} from './locale'

export const app = new Hono<{ Bindings: Env }>()

app.get('/api/health', async (c) => {
  await c.env.DB.prepare('SELECT 1').first()
  return c.json({ ok: true })
})

app.get('/api/locale', (c) => {
  const request = c.req.raw
  const cookie = readCookieValue(request.headers.get('cookie'), LOCALE_COOKIE)
  const locale = decideLocale({
    cookie,
    acceptLanguage: request.headers.get('accept-language'),
    country: countryFromRequest(request),
  })
  const response = c.json({ locale })
  if (cookie !== locale) {
    response.headers.append('set-cookie', localeCookieHeader(locale, request.url))
  }
  return response
})

app.get('/api/me', async (c) => {
  const { player, setCookie } = await ensureGuestSession(c.env, c.req.raw)
  const response = c.json({ player, created: Boolean(setCookie) })
  if (setCookie) response.headers.append('set-cookie', setCookie)
  return response
})

app.route('/api/admin', adminRoutes)
app.route('/api/daily', dailyRoutes)

export default app
