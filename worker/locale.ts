export type Locale = 'rw' | 'en'

export const LOCALE_COOKIE = 'kina_locale'

export interface LocaleInput {
  cookie?: string | null
  acceptLanguage?: string | null
  country?: string | null
}

/** instructions.md section 17: cookie wins; then device language rw; then country RW; else en. */
export function decideLocale({ cookie, acceptLanguage, country }: LocaleInput): Locale {
  if (cookie === 'rw' || cookie === 'en') return cookie
  if (acceptLanguage && prefersKinyarwanda(acceptLanguage)) return 'rw'
  if (country && country.toUpperCase() === 'RW') return 'rw'
  return 'en'
}

export function prefersKinyarwanda(acceptLanguage: string): boolean {
  return acceptLanguage.split(',').some((part) => {
    const tag = (part.split(';')[0] ?? '').trim().toLowerCase()
    return tag === 'rw' || tag.startsWith('rw-')
  })
}

export function readCookieValue(header: string | null | undefined, name: string): string | null {
  if (!header) return null
  const match = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(header)
  return match ? decodeURIComponent(match[1] ?? '') : null
}

/** Country from the Cloudflare edge (country only, never city or IP). Null when unknown. */
export function countryFromRequest(request: Request): string | null {
  const cf = (request as Request & { cf?: { country?: string } }).cf?.country
  const raw = cf ?? request.headers.get('CF-IPCountry') ?? null
  if (!raw || raw === 'XX' || raw === 'T1') return null
  return raw.toUpperCase()
}

export function localeCookieHeader(locale: Locale, url: string): string {
  const secure = url.startsWith('https://') ? '; Secure' : ''
  return `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
}
