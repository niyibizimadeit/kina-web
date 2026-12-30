import { describe, expect, it } from 'vitest'
import { QUESTION_MS, judgeAnswer, kigaliDay, parseRunState, viewQuestion, type QuestionRow, type RunState } from './daily'

describe('kigaliDay', () => {
  it('changes at midnight in Kigali (UTC+2)', () => {
    expect(kigaliDay(Date.parse('2026-12-30T21:59:59.000Z'))).toBe('2026-12-30')
    expect(kigaliDay(Date.parse('2026-12-30T22:00:00.000Z'))).toBe('2026-12-31')
    expect(kigaliDay(Date.parse('2026-12-30T00:00:00.000Z'))).toBe('2026-12-30')
    expect(kigaliDay(Date.parse('2027-01-01T01:30:00.000Z'))).toBe('2027-01-01')
  })
})

describe('judgeAnswer (server clock)', () => {
  const sentAt = 1_000_000

  it('accepts an on-time correct answer', () => {
    expect(judgeAnswer(2, sentAt, sentAt + 4200, 2)).toEqual({ choice: 2, ms: 4200, correct: true, onTime: true })
  })

  it('marks an on-time wrong answer wrong', () => {
    expect(judgeAnswer(2, sentAt, sentAt + 4200, 0)).toEqual({ choice: 0, ms: 4200, correct: false, onTime: true })
  })

  it('refuses a late answer even when the choice was right', () => {
    expect(judgeAnswer(2, sentAt, sentAt + QUESTION_MS + 400, 2)).toEqual({
      choice: null,
      ms: QUESTION_MS,
      correct: false,
      onTime: false,
    })
  })

  it('allows the small network grace', () => {
    expect(judgeAnswer(1, sentAt, sentAt + QUESTION_MS + 200, 1).correct).toBe(true)
    expect(judgeAnswer(1, sentAt, sentAt + QUESTION_MS + 301, 1).correct).toBe(false)
  })

  it('treats a skipped question (null choice) as wrong', () => {
    const r = judgeAnswer(2, sentAt, sentAt + 9000, null)
    expect(r).toEqual({ choice: null, ms: 9000, correct: false, onTime: true })
  })

  it('clamps negative time to zero and ms to the question limit', () => {
    expect(judgeAnswer(0, sentAt, sentAt - 500, 0).ms).toBe(0)
    expect(judgeAnswer(0, sentAt, sentAt + 999_999, 0).ms).toBe(QUESTION_MS)
  })
})

describe('viewQuestion', () => {
  const row: QuestionRow = {
    id: 'mus-01',
    theme: 'music',
    difficulty: 'easy',
    textRw: 'Igitari gisanzwe gifite imirongo ingahe?',
    textEn: 'How many strings does a standard guitar have?',
    optionsRw: JSON.stringify(['4', '6', '8', '12']),
    optionsEn: JSON.stringify(['4', '6', '8', '12']),
    answer: 1,
    sourceUrl: 'https://en.wikipedia.org/wiki/Guitar',
    status: 'approved',
    reviewNote: null,
    checkedBy: 'owner',
    checkedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  }
  const state: RunState = {
    startedAt: 1_000_000,
    theme: 'music',
    questionIds: ['mus-01', 'mus-02'],
    items: [],
    current: { index: 0, sentAt: 1_000_000 },
  }

  it('never includes the answer before lock-in', () => {
    const view = viewQuestion(row, state)
    expect(view).not.toBeNull()
    expect(view && 'answer' in view).toBe(false)
    expect(JSON.stringify(view)).not.toMatch(/"answer"\s*:/)
    expect(view).toMatchObject({
      id: 'mus-01',
      index: 0,
      total: 2,
      ms: QUESTION_MS,
      endsAt: 1_000_000 + QUESTION_MS,
      text: { en: row.textEn, rw: row.textRw },
      options: { en: ['4', '6', '8', '12'], rw: ['4', '6', '8', '12'] },
    })
  })

  it('returns null when no question is current', () => {
    expect(viewQuestion(row, { ...state, current: null })).toBeNull()
  })
})

describe('parseRunState', () => {
  it('round-trips', () => {
    const state: RunState = {
      startedAt: 5,
      finishedAt: 9,
      theme: 'music',
      questionIds: ['a'],
      items: [{ q: 'a', choice: 1, ms: 2000, correct: true }],
      current: null,
    }
    expect(parseRunState(JSON.stringify(state))).toEqual(state)
  })
})
