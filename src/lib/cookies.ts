export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null
  const match = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`).exec(document.cookie)
  return match ? decodeURIComponent(match[1] ?? '') : null
}

export function writeCookie(name: string, value: string, maxAgeSeconds = 31536000): void {
  const secure = typeof location !== 'undefined' && location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secure}`
}
