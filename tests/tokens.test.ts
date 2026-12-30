import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { DESKTOP_MIN_WIDTH, TABLET_MIN_WIDTH, layoutOf } from '../src/ui/layout'

type RGB = [number, number, number]

function hex(value: string): RGB {
  const v = value.replace('#', '')
  return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]
}

function channel(c: number): number {
  const s = c / 255
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}

function luminance([r, g, b]: RGB): number {
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

function contrast(a: RGB, b: RGB): number {
  const [hi, lo] = luminance(a) > luminance(b) ? [luminance(a), luminance(b)] : [luminance(b), luminance(a)]
  return (hi + 0.05) / (lo + 0.05)
}

/* Exact values from design.md §2. */
const LIGHT = {
  bg: '#FFFFFF',
  surface: '#F5F6FB',
  tint: '#EEF1FF',
  text: '#0A1033',
  muted: '#5B5E78',
  accentText: '#2A4BFF',
}
const DARK = {
  bg: '#080C22',
  surface: '#141A3A',
  tint: '#1A2352',
  text: '#FFFFFF',
  muted: '#B4B7D0',
  accentText: '#93A6FF',
}

describe('text contrast (quality bar: at least 4.5:1)', () => {
  for (const [name, t] of [
    ['light', LIGHT],
    ['dark', DARK],
  ] as const) {
    for (const surface of ['bg', 'surface', 'tint'] as const) {
      for (const ink of ['text', 'muted', 'accentText'] as const) {
        it(`${name}: ${ink} on ${surface}`, () => {
          expect(contrast(hex(t[ink]), hex(t[surface]))).toBeGreaterThanOrEqual(4.5)
        })
      }
    }
  }
})

describe('breakpoints (instructions.md §16)', () => {
  const css = readFileSync(join(process.cwd(), 'src/styles/app.css'), 'utf8')
  const cssTab = /--breakpoint-tab:\s*(\d+)px/.exec(css)?.[1]
  const cssDesk = /--breakpoint-desk:\s*(\d+)px/.exec(css)?.[1]

  it('JS and CSS agree on 700 px and 1100 px', () => {
    expect(Number(cssTab)).toBe(TABLET_MIN_WIDTH)
    expect(Number(cssDesk)).toBe(DESKTOP_MIN_WIDTH)
    expect(TABLET_MIN_WIDTH).toBe(700)
    expect(DESKTOP_MIN_WIDTH).toBe(1100)
  })

  it('layoutOf: phone under 700, tablet 700-1099, computer 1100 and up', () => {
    expect(layoutOf(360)).toBe('phone')
    expect(layoutOf(699)).toBe('phone')
    expect(layoutOf(700)).toBe('tablet')
    expect(layoutOf(1099)).toBe('tablet')
    expect(layoutOf(1100)).toBe('computer')
    expect(layoutOf(1440)).toBe('computer')
  })

  it('app.css carries the design.md line alpha (.09 light / .11 dark)', () => {
    expect(css).toContain('--line: rgba(20, 22, 60, 0.09)')
    expect(css).toContain('--line: rgba(255, 255, 255, 0.11)')
  })
})
