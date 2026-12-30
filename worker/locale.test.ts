import { describe, expect, it } from 'vitest'
import { app } from './index'
import { decideLocale, prefersKinyarwanda, readCookieValue } from './locale'

describe('decideLocale', () => {
  it('a saved cookie always wins', () => {
    expect(decideLocale({ cookie: 'rw', acceptLanguage: 'en-US', country: 'US' })).toBe('rw')
    expect(decideLocale({ cookie: 'en', acceptLanguage: 'rw-RW', country: 'RW' })).toBe('en')
  })

  it('picks Kinyarwanda when the device language is rw', () => {
    expect(decideLocale({ acceptLanguage: 'rw-RW,rw;q=0.9,en;q=0.8' })).toBe('rw')
    expect(decideLocale({ acceptLanguage: 'rw' })).toBe('rw')
  })

  it('picks Kinyarwanda when the country is Rwanda', () => {
    expect(decideLocale({ acceptLanguage: 'en-US', country: 'RW' })).toBe('rw')
    expect(decideLocale({ acceptLanguage: 'fr-FR', country: 'rw' })).toBe('rw')
  })

  it('picks English everywhere else', () => {
    expect(decideLocale({ acceptLanguage: 'en-US,en;q=0.9', country: 'US' })).toBe('en')
    expect(decideLocale({ acceptLanguage: 'sw-KE', country: 'KE' })).toBe('en')
  })

  it('handles missing headers', () => {
    expect(decideLocale({})).toBe('en')
    expect(decideLocale({ country: null, acceptLanguage: null, cookie: null })).toBe('en')
  })

  it('does not treat a language merely containing rw as Kinyarwanda', () => {
    expect(prefersKinyarwanda('en-US,en;q=0.9')).toBe(false)
    expect(prefersKinyarwanda('krr-Latn')).toBe(false)
  })
})

describe('cookies', () => {
  it('reads a value from a cookie header', () => {
    expect(readCookieValue('a=1; kina_locale=rw; b=2', 'kina_locale')).toBe('rw')
    expect(readCookieValue('kina_locale=en', 'kina_locale')).toBe('en')
    expect(readCookieValue(undefined, 'kina_locale')).toBeNull()
    expect(readCookieValue('other=1', 'kina_locale')).toBeNull()
  })
})

describe('GET /api/locale', () => {
  it('gives rw for a Kinyarwanda device and sets the cookie', async () => {
    const res = await app.request('/api/locale', { headers: { 'accept-language': 'rw-RW' } })
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ locale: 'rw' })
    expect(res.headers.get('set-cookie')).toContain('kina_locale=rw')
  })

  it('gives rw when the connection is from Rwanda', async () => {
    const res = await app.request('/api/locale', {
      headers: { 'accept-language': 'en-US', 'cf-ipcountry': 'RW' },
    })
    expect(await res.json()).toEqual({ locale: 'rw' })
  })

  it('gives en elsewhere', async () => {
    const res = await app.request('/api/locale', {
      headers: { 'accept-language': 'en-GB', 'cf-ipcountry': 'GB' },
    })
    expect(await res.json()).toEqual({ locale: 'en' })
    expect(res.headers.get('set-cookie')).toContain('kina_locale=en')
  })

  it('keeps the chosen language and does not set the cookie again', async () => {
    const res = await app.request('/api/locale', {
      headers: { cookie: 'kina_locale=en', 'accept-language': 'rw-RW', 'cf-ipcountry': 'RW' },
    })
    expect(await res.json()).toEqual({ locale: 'en' })
    expect(res.headers.get('set-cookie')).toBeNull()
  })

  it('ignores unknown edge countries', async () => {
    const res = await app.request('/api/locale', {
      headers: { 'accept-language': 'fr-FR', 'cf-ipcountry': 'XX' },
    })
    expect(await res.json()).toEqual({ locale: 'en' })
  })
})
