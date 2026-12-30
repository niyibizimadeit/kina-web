import { eq } from 'drizzle-orm'
import type { getDb } from './db/client'
import { dailySets, questions } from './db/schema'

/** 15 seconds a question (instructions.md §6, DEFAULT). */
export const QUESTION_MS = 15_000
/** Small network grace so a tap right at the deadline still counts. */
export const GRACE_MS = 300
export const QUESTIONS_PER_DAY = 10

/** The day changes at midnight in Kigali (UTC+2, no DST). */
export function kigaliDay(nowMs: number): string {
  return new Date(nowMs + 2 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

export interface RunItem {
  q: string
  /** The choice the server accepted; null when unanswered or late. */
  choice: number | null
  ms: number
  correct: boolean
}

export interface RunState {
  startedAt: number
  finishedAt?: number
  theme: string
  questionIds: string[]
  items: RunItem[]
  current: { index: number; sentAt: number } | null
}

export function parseRunState(json: string): RunState {
  return JSON.parse(json) as RunState
}

export function parseOptions(json: string): string[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed) ? parsed.map((v) => String(v)) : []
  } catch {
    return []
  }
}

export interface JudgeResult {
  choice: number | null
  ms: number
  correct: boolean
  onTime: boolean
}

/** Decides an answer from the server's own clock: late answers and skips are wrong. */
export function judgeAnswer(
  correctIndex: number,
  sentAt: number,
  nowMs: number,
  choice: number | null,
): JudgeResult {
  const elapsed = Math.max(0, nowMs - sentAt)
  const onTime = elapsed <= QUESTION_MS + GRACE_MS
  const ms = Math.min(elapsed, QUESTION_MS)
  const accepted = onTime ? choice : null
  return { choice: accepted, ms, correct: accepted !== null && accepted === correctIndex, onTime }
}

export type QuestionRow = typeof questions.$inferSelect

export interface DailyQuestionView {
  id: string
  index: number
  total: number
  text: { en: string; rw: string }
  options: { en: string[]; rw: string[] }
  ms: number
  endsAt: number
}

/** What a phone may see before locking in. Never includes the right answer. */
export function viewQuestion(row: QuestionRow, state: RunState): DailyQuestionView | null {
  const cur = state.current
  if (!cur) return null
  return {
    id: row.id,
    index: cur.index,
    total: state.questionIds.length,
    text: { en: row.textEn, rw: row.textRw },
    options: { en: parseOptions(row.optionsEn), rw: parseOptions(row.optionsRw) },
    ms: QUESTION_MS,
    endsAt: cur.sentAt + QUESTION_MS,
  }
}

/**
 * The daily set: 10 approved questions of one theme, the same for everyone.
 * The theme rotates: the eligible theme that was used longest ago goes next.
 * Returns null when no theme has 10 approved questions yet.
 */
export async function ensureDailySet(
  db: ReturnType<typeof getDb>,
  day: string,
): Promise<{ theme: string; questionIds: string[] } | null> {
  const existing = await db.select().from(dailySets).where(eq(dailySets.day, day)).get()
  if (existing) return { theme: existing.theme, questionIds: JSON.parse(existing.questionIds) as string[] }

  const approved = await db
    .select({ id: questions.id, theme: questions.theme })
    .from(questions)
    .where(eq(questions.status, 'approved'))
    .orderBy(questions.id)
    .all()
  const byTheme = new Map<string, string[]>()
  for (const q of approved) {
    const list = byTheme.get(q.theme) ?? []
    list.push(q.id)
    byTheme.set(q.theme, list)
  }
  const eligible = [...byTheme.entries()]
    .filter(([, ids]) => ids.length >= QUESTIONS_PER_DAY)
    .map(([theme]) => theme)
  if (eligible.length === 0) return null

  const sets = await db.select({ theme: dailySets.theme, day: dailySets.day }).from(dailySets).all()
  const lastUsed = new Map<string, string>()
  for (const s of sets) {
    const prev = lastUsed.get(s.theme) ?? ''
    if (s.day > prev) lastUsed.set(s.theme, s.day)
  }
  eligible.sort((a, b) => {
    const la = lastUsed.get(a) ?? ''
    const lb = lastUsed.get(b) ?? ''
    if (la !== lb) return la < lb ? -1 : 1
    return a < b ? -1 : 1
  })
  const theme = eligible[0] ?? ''
  const pool = byTheme.get(theme) ?? []
  if (pool.length < QUESTIONS_PER_DAY) return null

  // Rotate the window through the pool so later days get different questions.
  const dayNumber = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000)
  const offset = dayNumber % pool.length
  const questionIds = Array.from(
    { length: QUESTIONS_PER_DAY },
    (_, i) => pool[(offset + i) % pool.length] ?? pool[0] ?? '',
  )

  await db
    .insert(dailySets)
    .values({ day, theme, questionIds: JSON.stringify(questionIds), createdAt: new Date() })
    .onConflictDoNothing()
  const row = await db.select().from(dailySets).where(eq(dailySets.day, day)).get()
  if (!row) return null
  return { theme: row.theme, questionIds: JSON.parse(row.questionIds) as string[] }
}

/** The public result of a finished run. */
export function resultOf(state: RunState, score: number, ms: number) {
  return {
    score,
    ms,
    total: state.questionIds.length,
    theme: state.theme,
    marks: state.items.map((i) => i.correct),
  }
}
