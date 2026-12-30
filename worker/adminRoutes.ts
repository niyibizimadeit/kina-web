import { Hono } from 'hono'
import { eq } from 'drizzle-orm'
import { getDb } from './db/client'
import { questions } from './db/schema'
import {
  ADMIN_SESSION_MS,
  adminCookie,
  isAdminRequest,
  isStatus,
  signAdminSession,
  validateQuestionContent,
  verifyAdminKey,
  type QuestionContent,
} from './admin'

type QuestionRow = typeof questions.$inferSelect

function parseOptions(json: string): string[] {
  try {
    const parsed: unknown = JSON.parse(json)
    return Array.isArray(parsed) ? parsed.map((v) => String(v)) : []
  } catch {
    return []
  }
}

function toApi(row: QuestionRow) {
  return {
    id: row.id,
    theme: row.theme,
    difficulty: row.difficulty,
    textEn: row.textEn,
    textRw: row.textRw,
    optionsEn: parseOptions(row.optionsEn),
    optionsRw: parseOptions(row.optionsRw),
    answer: row.answer,
    sourceUrl: row.sourceUrl,
    status: row.status,
    reviewNote: row.reviewNote,
    checkedBy: row.checkedBy,
    checkedAt: row.checkedAt ? row.checkedAt.toISOString() : null,
    updatedAt: row.updatedAt.toISOString(),
  }
}

function contentOf(row: QuestionRow): QuestionContent {
  return {
    theme: row.theme,
    difficulty: row.difficulty,
    textEn: row.textEn,
    textRw: row.textRw,
    optionsEn: parseOptions(row.optionsEn),
    optionsRw: parseOptions(row.optionsRw),
    answer: row.answer,
    sourceUrl: row.sourceUrl,
  }
}

export const adminRoutes = new Hono<{ Bindings: Env }>()

adminRoutes.get('/session', async (c) => c.json({ ok: await isAdminRequest(c.req.raw, c.env) }))

adminRoutes.post('/login', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { key?: unknown } | null
  const key = typeof body?.key === 'string' ? body.key : ''
  const ok = await verifyAdminKey(key, c.env.ADMIN_KEY ?? '')
  if (!ok) return c.json({ error: 'bad_key' }, 401)
  const expiresAt = Date.now() + ADMIN_SESSION_MS
  const token = await signAdminSession(expiresAt, c.env.ADMIN_KEY)
  const res = c.json({ ok: true })
  res.headers.append('set-cookie', adminCookie(token, c.req.url, ADMIN_SESSION_MS / 1000))
  return res
})

adminRoutes.post('/logout', (c) => {
  const res = c.json({ ok: true })
  res.headers.append('set-cookie', adminCookie('', c.req.url, 0))
  return res
})

// Everything below this line needs the admin cookie (interim until Cloudflare Access in Phase 4).
adminRoutes.use('*', async (c, next) => {
  if (!(await isAdminRequest(c.req.raw, c.env))) return c.json({ error: 'unauthorized' }, 401)
  await next()
})

adminRoutes.post('/questions/bulk-status', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { ids?: unknown; status?: unknown; note?: unknown } | null
  const rawIds = body?.ids
  const ids = Array.isArray(rawIds) ? rawIds.filter((v): v is string => typeof v === 'string') : []
  const status = body?.status
  if (ids.length === 0 || ids.length > 200) return c.json({ error: 'bad_ids' }, 400)
  if (!isStatus(status)) return c.json({ error: 'bad_status' }, 400)
  const note = typeof body?.note === 'string' && body.note.trim() ? body.note.trim() : null

  const db = getDb(c.env)
  const now = new Date()
  const skipped: { id: string; problems: string[] }[] = []
  let changed = 0
  for (const id of ids) {
    const row = await db.select().from(questions).where(eq(questions.id, id)).get()
    if (!row) {
      skipped.push({ id, problems: ['not found'] })
      continue
    }
    if (status === 'approved') {
      const problems = validateQuestionContent(contentOf(row))
      if (problems.length > 0) {
        skipped.push({ id, problems })
        continue
      }
    }
    await db
      .update(questions)
      .set(
        status === 'draft'
          ? { status, checkedBy: null, checkedAt: null, reviewNote: null, updatedAt: now }
          : { status, checkedBy: 'owner', checkedAt: now, reviewNote: note, updatedAt: now },
      )
      .where(eq(questions.id, id))
    changed += 1
  }
  return c.json({ changed, skipped })
})

adminRoutes.get('/questions', async (c) => {
  const db = getDb(c.env)
  const rows = await db.select().from(questions).orderBy(questions.theme, questions.id).all()
  const counts = { draft: 0, approved: 0, rejected: 0 }
  for (const row of rows) {
    if (row.status === 'draft' || row.status === 'approved' || row.status === 'rejected') {
      counts[row.status] += 1
    }
  }
  return c.json({ questions: rows.map(toApi), counts })
})

adminRoutes.patch('/questions/:id', async (c) => {
  const db = getDb(c.env)
  const id = c.req.param('id')
  const row = await db.select().from(questions).where(eq(questions.id, id)).get()
  if (!row) return c.json({ error: 'not_found' }, 404)
  const body = (await c.req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return c.json({ error: 'bad_body' }, 400)

  const current = contentOf(row)
  const next: QuestionContent = {
    theme: typeof body.theme === 'string' ? body.theme.trim() : current.theme,
    difficulty: typeof body.difficulty === 'string' ? body.difficulty : current.difficulty,
    textEn: typeof body.textEn === 'string' ? body.textEn.trim() : current.textEn,
    textRw: typeof body.textRw === 'string' ? body.textRw.trim() : current.textRw,
    optionsEn: Array.isArray(body.optionsEn) ? body.optionsEn.map((v) => String(v).trim()) : current.optionsEn,
    optionsRw: Array.isArray(body.optionsRw) ? body.optionsRw.map((v) => String(v).trim()) : current.optionsRw,
    answer: typeof body.answer === 'number' ? body.answer : current.answer,
    sourceUrl: typeof body.sourceUrl === 'string' ? body.sourceUrl.trim() : current.sourceUrl,
  }
  const problems = validateQuestionContent(next)
  if (problems.length > 0) return c.json({ error: 'invalid', problems }, 400)

  const now = new Date()
  // Editing an approved question sends it back for a fresh check.
  const needsRecheck = row.status === 'approved'
  await db
    .update(questions)
    .set({
      theme: next.theme,
      difficulty: next.difficulty,
      textEn: next.textEn,
      textRw: next.textRw,
      optionsEn: JSON.stringify(next.optionsEn),
      optionsRw: JSON.stringify(next.optionsRw),
      answer: next.answer,
      sourceUrl: next.sourceUrl,
      updatedAt: now,
      ...(needsRecheck ? { status: 'draft', checkedBy: null, checkedAt: null } : {}),
    })
    .where(eq(questions.id, id))
  const updated = await db.select().from(questions).where(eq(questions.id, id)).get()
  return c.json({ question: updated ? toApi(updated) : null })
})

adminRoutes.post('/questions/:id/status', async (c) => {
  const db = getDb(c.env)
  const id = c.req.param('id')
  const row = await db.select().from(questions).where(eq(questions.id, id)).get()
  if (!row) return c.json({ error: 'not_found' }, 404)
  const body = (await c.req.json().catch(() => null)) as { status?: unknown; note?: unknown } | null
  const status = body?.status
  if (!isStatus(status)) return c.json({ error: 'bad_status' }, 400)
  const note = typeof body?.note === 'string' && body.note.trim() ? body.note.trim() : null
  const now = new Date()
  if (status === 'approved') {
    const problems = validateQuestionContent(contentOf(row))
    if (problems.length > 0) return c.json({ error: 'invalid', problems }, 400)
  }
  await db
    .update(questions)
    .set(
      status === 'draft'
        ? { status, checkedBy: null, checkedAt: null, reviewNote: null, updatedAt: now }
        : { status, checkedBy: 'owner', checkedAt: now, reviewNote: note, updatedAt: now },
    )
    .where(eq(questions.id, id))
  const updated = await db.select().from(questions).where(eq(questions.id, id)).get()
  return c.json({ question: updated ? toApi(updated) : null })
})
