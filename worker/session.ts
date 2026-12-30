import { and, eq, gt } from 'drizzle-orm'
import { getDb } from './db/client'
import { players, sessions } from './db/schema'
import { LOCALE_COOKIE, countryFromRequest, decideLocale, readCookieValue, type Locale } from './locale'

export const SESSION_COOKIE = 'kina_session'
export const SESSION_MAX_AGE = 60 * 60 * 24 * 365 // one year, seconds

/** Names a guest can be given. Names are never translated. */
export const GUEST_NAMES = [
  'Aline',
  'Kevin',
  'Eric',
  'Keza',
  'Shema',
  'Ganza',
  'Uwase',
  'Muhoza',
  'Cyusa',
  'Manzi',
  'Ineza',
  'Kirezi',
  'Ntwari',
  'Teta',
  'Hirwa',
  'Nelly',
  'Yvan',
  'Divine',
  'Samuel',
  'Bella',
] as const

export interface PublicPlayer {
  id: string
  nickname: string
  nicknameOwned: boolean
  locale: Locale
}

export interface SessionResult {
  player: PublicPlayer
  /** Present only when a new session token was issued (first visit or expired/invalid cookie). */
  setCookie?: string
}

export function pickGuestName(random: number): string {
  const r = Math.trunc(random)
  const index = r > 0 ? r % GUEST_NAMES.length : 0
  return GUEST_NAMES[index] ?? GUEST_NAMES[0]
}

/** 32 random bytes, URL-safe (43 chars). */
export function randomToken(bytes = 32): string {
  const buf = crypto.getRandomValues(new Uint8Array(bytes))
  let binary = ''
  for (const b of buf) binary += String.fromCharCode(b)
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** Only a hash of the token is ever stored (instructions.md §7). */
export async function hashToken(token: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function sessionCookie(token: string, url: string): string {
  const secure = url.startsWith('https://') ? '; Secure' : ''
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Max-Age=${SESSION_MAX_AGE}; SameSite=Lax${secure}`
}

function toPublicPlayer(row: { id: string; nickname: string; nicknameOwned: boolean; locale: string }): PublicPlayer {
  return {
    id: row.id,
    nickname: row.nickname,
    nicknameOwned: row.nicknameOwned,
    locale: row.locale === 'rw' ? 'rw' : 'en',
  }
}

/**
 * Reads the session cookie. If it points at a live session, returns that player.
 * On a first visit (or a bad/expired cookie) creates a guest player, a session
 * with a hashed token, and the cookie to set.
 */
export async function ensureGuestSession(env: Env, request: Request): Promise<SessionResult> {
  const db = getDb(env)
  const now = new Date()
  const cookieHeader = request.headers.get('cookie')
  const token = readCookieValue(cookieHeader, SESSION_COOKIE)

  if (token) {
    const tokenHash = await hashToken(token)
    const found = await db
      .select({
        id: players.id,
        nickname: players.nickname,
        nicknameOwned: players.nicknameOwned,
        locale: players.locale,
        lastSeen: players.lastSeen,
      })
      .from(sessions)
      .innerJoin(players, eq(sessions.playerId, players.id))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, now)))
      .get()
    if (found) {
      // Keep last_seen fresh without writing on every request.
      if (now.getTime() - found.lastSeen.getTime() > 60 * 60 * 1000) {
        await db.update(players).set({ lastSeen: now }).where(eq(players.id, found.id))
      }
      return { player: toPublicPlayer(found) }
    }
  }

  const locale = decideLocale({
    cookie: readCookieValue(cookieHeader, LOCALE_COOKIE),
    acceptLanguage: request.headers.get('accept-language'),
    country: countryFromRequest(request),
  })
  const id = crypto.randomUUID()
  const nickname = pickGuestName(crypto.getRandomValues(new Uint32Array(1))[0] ?? 0)
  const newToken = randomToken()
  const tokenHash = await hashToken(newToken)
  const expiresAt = new Date(now.getTime() + SESSION_MAX_AGE * 1000)

  await db.batch([
    db.insert(players).values({ id, nickname, locale, createdAt: now, lastSeen: now }),
    db.insert(sessions).values({ tokenHash, playerId: id, expiresAt }),
  ])

  return {
    player: { id, nickname, nicknameOwned: false, locale },
    setCookie: sessionCookie(newToken, request.url),
  }
}
