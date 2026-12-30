import { readCookieValue } from './locale'

export const ADMIN_COOKIE = 'kina_admin'
export const ADMIN_SESSION_MS = 1000 * 60 * 60 * 24 * 30 // 30 days

function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function sha256Hex(text: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
}

export async function hmacHex(key: string, message: string): Promise<string> {
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(key),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  return toHex(await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(message)))
}

/** Constant-time-ish comparison: both sides are hashed first, so lengths never leak. */
export async function verifyAdminKey(provided: string, expected: string): Promise<boolean> {
  if (!expected || !provided) return false
  return (await sha256Hex(provided)) === (await sha256Hex(expected))
}

export async function signAdminSession(expiresAt: number, key: string): Promise<string> {
  return `${expiresAt}.${await hmacHex(key, `kina-admin:${expiresAt}`)}`
}

export async function verifyAdminSession(token: string | null, key: string, now = Date.now()): Promise<boolean> {
  if (!token || !key) return false
  const [expStr, sig] = token.split('.')
  const expiresAt = Number(expStr)
  if (!Number.isFinite(expiresAt) || expiresAt <= now || !sig) return false
  const expected = await hmacHex(key, `kina-admin:${expiresAt}`)
  return (await sha256Hex(sig)) === (await sha256Hex(expected))
}

export function adminCookie(value: string, url: string, maxAgeSeconds: number): string {
  const secure = url.startsWith('https://') ? '; Secure' : ''
  return `${ADMIN_COOKIE}=${value}; Path=/; HttpOnly; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`
}

export async function isAdminRequest(request: Request, env: Env): Promise<boolean> {
  const token = readCookieValue(request.headers.get('cookie'), ADMIN_COOKIE)
  return verifyAdminSession(token, env.ADMIN_KEY ?? '')
}

const DIFFICULTIES = new Set(['easy', 'medium', 'hard'])
const STATUSES = new Set(['draft', 'approved', 'rejected'])

export interface QuestionContent {
  theme: string
  difficulty: string
  textEn: string
  textRw: string
  optionsEn: string[]
  optionsRw: string[]
  answer: number
  sourceUrl: string
}

export function isDifficulty(value: unknown): value is string {
  return typeof value === 'string' && DIFFICULTIES.has(value)
}

export function isStatus(value: unknown): value is 'draft' | 'approved' | 'rejected' {
  return typeof value === 'string' && STATUSES.has(value)
}

/** Server-side check before anything can be saved or approved. */
export function validateQuestionContent(q: QuestionContent): string[] {
  const problems: string[] = []
  if (!q.theme.trim()) problems.push('theme is required')
  if (!isDifficulty(q.difficulty)) problems.push('difficulty must be easy, medium or hard')
  if (!q.textEn.trim()) problems.push('English text is required')
  if (!q.textRw.trim()) problems.push('Kinyarwanda text is required')
  for (const [name, options] of [
    ['English', q.optionsEn],
    ['Kinyarwanda', q.optionsRw],
  ] as const) {
    if (!Array.isArray(options) || options.length !== 4) {
      problems.push(`${name} needs exactly 4 options`)
    } else if (options.some((o) => typeof o !== 'string' || !o.trim())) {
      problems.push(`${name} options must not be empty`)
    }
  }
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) {
    problems.push('answer must be 0 to 3')
  }
  if (!/^https:\/\/\S+$/.test(q.sourceUrl)) problems.push('source must be an https link')
  return problems
}
