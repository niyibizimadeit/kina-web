import { describe, expect, it } from 'vitest'
import rw from './rw.json'
import en from './en.json'
import { messages, t, type Locale, type MessageKey } from './index'

const GAP = /\{([a-zA-Z0-9_]+)\}/g

function gapNames(text: string): string[] {
  return [...new Set([...text.matchAll(GAP)].map((m) => m[1] ?? ''))]
}

describe('t()', () => {
  it('replaces named gaps in both languages', () => {
    expect(t('en', 'beat_player', { name: 'Kevin' })).toBe('Beat Kevin')
    expect(t('rw', 'beat_player', { name: 'Kevin' })).toBe('Tsinda Kevin')
    expect(t('en', 'player_got_n_out_of_n2', { name: 'Aline', n: 7, n2: 10 })).toBe('Aline got 7 out of 10')
    expect(t('rw', 'player_got_n_out_of_n2', { name: 'Aline', n: 7, n2: 10 })).toBe('Aline yabonye 7 kuri 10')
  })

  it('takes numbers as values', () => {
    expect(t('en', 'n_cards', { n: 5 })).toBe('5 cards')
    expect(t('rw', 'n_cards', { n: 5 })).toBe('Amakarita 5')
  })

  it('runs a single pass: a value that looks like a gap is not re-scanned', () => {
    expect(t('en', 'beat_player', { name: '{name}' })).toBe('Beat {name}')
  })

  it('leaves unknown gaps in place', () => {
    expect(t('en', 'beat_player', {})).toBe('Beat {name}')
  })

  it('keeps the two files distinct (1_card is not n_cards)', () => {
    expect(t('en', '1_card')).toBe('1 card!')
    expect(t('en', 'n_cards', { n: 1 })).toBe('1 cards')
  })

  it('fills every gap in every entry of both files', () => {
    for (const locale of ['rw', 'en'] as Locale[]) {
      for (const key of Object.keys(messages[locale]) as MessageKey[]) {
        const gaps = gapNames(messages[locale][key])
        const vars = Object.fromEntries(gaps.map((g, i) => [g, i + 1]))
        const filled = t(locale, key, vars)
        expect(filled, `${locale}.${key}`).not.toMatch(/[{}]/)
        expect(filled.length).toBeGreaterThan(0)
      }
    }
  })

  it('both files keep the same gap names per key', () => {
    for (const key of Object.keys(en) as MessageKey[]) {
      expect(gapNames(rw[key]).sort(), key).toEqual(gapNames(en[key]).sort())
    }
  })
})
