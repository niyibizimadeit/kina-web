import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

interface Q {
  id: string
  theme: string
  difficulty: string
  answer: number
  source: string
  text: { en: string; rw: string }
  options: { en: string[]; rw: string[] }
}

const dir = join(process.cwd(), 'content', 'questions')
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
const all = files.flatMap((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')) as Q[])

describe('trivia question library', () => {
  it('has 150 questions: 15 themes of 10', () => {
    expect(all.length).toBe(150)
    const byTheme = new Map<string, number>()
    for (const q of all) byTheme.set(q.theme, (byTheme.get(q.theme) ?? 0) + 1)
    expect(byTheme.size).toBe(15)
    for (const [theme, n] of byTheme) expect(n, theme).toBe(10)
  })

  it('ids are unique', () => {
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length)
  })

  it('every question is complete in both languages and has a source', () => {
    for (const q of all) {
      expect(q.text.en.trim().length, q.id).toBeGreaterThan(5)
      expect(q.text.rw.trim().length, q.id).toBeGreaterThan(5)
      expect(q.options.en.length, q.id).toBe(4)
      expect(q.options.rw.length, q.id).toBe(4)
      expect(q.options.en.every((o) => o.trim().length > 0), q.id).toBe(true)
      expect(q.options.rw.every((o) => o.trim().length > 0), q.id).toBe(true)
      expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3, q.id).toBe(true)
      expect(q.source, q.id).toMatch(/^https:\/\/\S+$/)
      expect(['easy', 'medium', 'hard'], q.id).toContain(q.difficulty)
    }
  })

  it('has four different options in each language', () => {
    for (const q of all) {
      expect(new Set(q.options.en.map((o) => o.toLowerCase())).size, q.id).toBe(4)
      expect(new Set(q.options.rw.map((o) => o.toLowerCase())).size, q.id).toBe(4)
    }
  })

  it('never repeats the same question', () => {
    expect(new Set(all.map((q) => q.text.en.toLowerCase())).size).toBe(all.length)
    expect(new Set(all.map((q) => q.text.rw.toLowerCase())).size).toBe(all.length)
  })

  it('mixes difficulty overall and inside every theme', () => {
    const count = (qs: Q[], d: string) => qs.filter((q) => q.difficulty === d).length
    expect(count(all, 'easy')).toBeGreaterThanOrEqual(30)
    expect(count(all, 'medium')).toBeGreaterThanOrEqual(30)
    expect(count(all, 'hard')).toBeGreaterThanOrEqual(20)
    for (const theme of new Set(all.map((q) => q.theme))) {
      const inTheme = all.filter((q) => q.theme === theme)
      expect(new Set(inTheme.map((q) => q.difficulty)).size, theme).toBeGreaterThanOrEqual(2)
    }
  })

  it('spreads the correct answer across positions', () => {
    const counts = [0, 0, 0, 0]
    for (const q of all) counts[q.answer] = (counts[q.answer] ?? 0) + 1
    // The correct answer must not pile up in one position (no picking "A" every time).
    for (const c of counts) expect(c).toBeGreaterThanOrEqual(30)
  })

  it('stays off the banned topics (genocide, ethnicity, party politics)', () => {
    const banned = /genocid|jenosid|ethnic|amoko|party politics|political party|ishyaka ry'ibyara/i
    for (const q of all) {
      const strings = [q.text.en, q.text.rw, ...q.options.en, ...q.options.rw]
      for (const s of strings) expect(s, q.id).not.toMatch(banned)
    }
  })
})
