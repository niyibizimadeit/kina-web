import { Hono } from 'hono'
import { and, eq } from 'drizzle-orm'
import { getDb } from './db/client'
import { dailyRuns, questions } from './db/schema'
import { ensureGuestSession } from './session'
import {
  ensureDailySet,
  judgeAnswer,
  kigaliDay,
  parseRunState,
  resultOf,
  viewQuestion,
  type RunState,
} from './daily'

type Ctx = { Bindings: Env; Variables: { playerId: string } }
type Db = ReturnType<typeof getDb>
type RunRow = typeof dailyRuns.$inferSelect

export const dailyRoutes = new Hono<Ctx>()

// Every daily request belongs to a player (a guest player is created on a first visit).
dailyRoutes.use('*', async (c, next) => {
  const session = await ensureGuestSession(c.env, c.req.raw)
  c.set('playerId', session.player.id)
  await next()
  if (session.setCookie) c.res.headers.append('set-cookie', session.setCookie)
})

async function getRun(db: Db, playerId: string, day: string): Promise<RunRow | undefined> {
  return db
    .select()
    .from(dailyRuns)
    .where(and(eq(dailyRuns.playerId, playerId), eq(dailyRuns.day, day)))
    .get()
}

async function describeRun(db: Db, day: string, playerId: string, row: RunRow) {
  const state = parseRunState(row.answers)
  if (state.finishedAt) {
    return { day, state: 'done' as const, result: resultOf(state, row.score, row.ms) }
  }
  // Between questions (reveal still on screen) or resuming: the next question starts now.
  if (!state.current) {
    state.current = { index: state.items.length, sentAt: Date.now() }
    await db
      .update(dailyRuns)
      .set({ answers: JSON.stringify(state) })
      .where(and(eq(dailyRuns.playerId, playerId), eq(dailyRuns.day, day)))
  }
  const currentQid = state.questionIds[state.current.index]
  const qRow = currentQid
    ? await db.select().from(questions).where(eq(questions.id, currentQid)).get()
    : undefined
  if (!qRow) return { day, state: 'broken' as const }
  return { day, state: 'playing' as const, question: viewQuestion(qRow, state), now: Date.now() }
}

dailyRoutes.get('/', async (c) => {
  const db = getDb(c.env)
  const day = kigaliDay(Date.now())
  const row = await getRun(db, c.get('playerId'), day)
  if (!row) return c.json({ day, state: 'idle' })
  return c.json(await describeRun(db, day, c.get('playerId'), row))
})

dailyRoutes.post('/start', async (c) => {
  const db = getDb(c.env)
  const day = kigaliDay(Date.now())
  const playerId = c.get('playerId')

  let row = await getRun(db, playerId, day)
  if (row) return c.json(await describeRun(db, day, playerId, row))

  const set = await ensureDailySet(db, day)
  if (!set) return c.json({ error: 'no_questions' }, 503)

  const now = Date.now()
  const state: RunState = {
    startedAt: now,
    theme: set.theme,
    questionIds: set.questionIds,
    items: [],
    current: { index: 0, sentAt: now },
  }
  await db
    .insert(dailyRuns)
    .values({ playerId, day, answers: JSON.stringify(state), score: 0, ms: 0 })
    .onConflictDoNothing()
  row = await getRun(db, playerId, day)
  if (!row) return c.json({ error: 'could_not_start' }, 500)
  return c.json(await describeRun(db, day, playerId, row))
})

dailyRoutes.post('/answer', async (c) => {
  const db = getDb(c.env)
  const day = kigaliDay(Date.now())
  const playerId = c.get('playerId')

  const body = (await c.req.json().catch(() => null)) as { q?: unknown; choice?: unknown } | null
  const qid = typeof body?.q === 'string' ? body.q : null
  const raw = body?.choice
  const choice =
    raw === null || raw === undefined
      ? null
      : typeof raw === 'number' && Number.isInteger(raw) && raw >= 0 && raw <= 3
        ? raw
        : undefined
  if (!qid || choice === undefined) return c.json({ error: 'bad_request' }, 400)

  const row = await getRun(db, playerId, day)
  if (!row) return c.json({ error: 'not_started' }, 409)
  const state = parseRunState(row.answers)
  if (state.finishedAt || !state.current) return c.json({ error: 'done' }, 409)

  const currentQid = state.questionIds[state.current.index]
  const qRow = currentQid
    ? await db.select().from(questions).where(eq(questions.id, currentQid)).get()
    : undefined
  if (!qRow) return c.json({ error: 'broken_run' }, 500)

  // A move for a different question is refused and the phone gets a fresh view.
  if (qid !== currentQid) {
    return c.json({ error: 'stale', question: viewQuestion(qRow, state) }, 409)
  }

  const now = Date.now()
  const judged = judgeAnswer(qRow.answer, state.current.sentAt, now, choice)
  state.items.push({ q: currentQid, choice: judged.choice, ms: judged.ms, correct: judged.correct })
  const score = row.score + (judged.correct ? 1 : 0)
  const totalMs = row.ms + judged.ms
  const isLast = state.current.index >= state.questionIds.length - 1

  if (isLast) {
    state.finishedAt = now
    state.current = null
    await db
      .update(dailyRuns)
      .set({ answers: JSON.stringify(state), score, ms: totalMs })
      .where(and(eq(dailyRuns.playerId, playerId), eq(dailyRuns.day, day)))
    return c.json({
      correct: judged.correct,
      answer: qRow.answer,
      choice: judged.choice,
      ms: judged.ms,
      score,
      finished: true,
      result: resultOf(state, score, totalMs),
    })
  }

  // Between questions: the reveal shows on the phone; the next 15 s start on /next.
  state.current = null
  await db
    .update(dailyRuns)
    .set({ answers: JSON.stringify(state), score, ms: totalMs })
    .where(and(eq(dailyRuns.playerId, playerId), eq(dailyRuns.day, day)))
  return c.json({
    correct: judged.correct,
    answer: qRow.answer,
    choice: judged.choice,
    ms: judged.ms,
    score,
    finished: false,
  })
})

dailyRoutes.post('/next', async (c) => {
  const db = getDb(c.env)
  const day = kigaliDay(Date.now())
  const playerId = c.get('playerId')
  const row = await getRun(db, playerId, day)
  if (!row) return c.json({ error: 'not_started' }, 409)
  return c.json(await describeRun(db, day, playerId, row))
})
