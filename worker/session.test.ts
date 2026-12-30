import { describe, expect, it } from 'vitest'
import { GUEST_NAMES, SESSION_COOKIE, hashToken, pickGuestName, randomToken, sessionCookie } from './session'

describe('guest session helpers', () => {
  it('random tokens are URL-safe and unique', () => {
    const a = randomToken()
    const b = randomToken()
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(b).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(a).not.toBe(b)
  })

  it('hashes tokens with SHA-256 hex before storing', async () => {
    expect(await hashToken('hello')).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824')
  })

  it('sets HttpOnly and SameSite=Lax, Secure only over https', () => {
    const local = sessionCookie('tok', 'http://localhost:5173/api/me')
    expect(local).toBe(`${SESSION_COOKIE}=tok; Path=/; HttpOnly; Max-Age=31536000; SameSite=Lax`)
    const live = sessionCookie('tok', 'https://kina-web.princeuncoded.workers.dev/api/me')
    expect(live).toBe(`${SESSION_COOKIE}=tok; Path=/; HttpOnly; Max-Age=31536000; SameSite=Lax; Secure`)
  })

  it('picks a guest name from the pool', () => {
    expect(pickGuestName(0)).toBe(GUEST_NAMES[0])
    expect(pickGuestName(7)).toBe(GUEST_NAMES[7])
    expect(pickGuestName(GUEST_NAMES.length)).toBe(GUEST_NAMES[0])
    expect(pickGuestName(-1)).toBe(GUEST_NAMES[0])
    expect(new Set(GUEST_NAMES).size).toBe(GUEST_NAMES.length)
  })
})
