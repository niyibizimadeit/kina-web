// Uploads content/questions/*.json into the D1 `questions` table as drafts.
// New ids are inserted as drafts. Existing drafts pick up edits from the JSON
// files; questions a person already approved or rejected are left untouched.
//   npm run db:seed         local (.cloudflare/state, via node:sqlite)
//   npm run db:seed:remote  production (via cf d1 query)
import { execFileSync } from 'node:child_process'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const root = process.cwd()
const config = readFileSync(join(root, 'cloudflare.config.ts'), 'utf8')
const dbId = /bindings\.d1\(\{[^}]*id:\s*'([0-9a-f-]{36})'/.exec(config)?.[1]
if (!dbId) throw new Error('D1 database id not found in cloudflare.config.ts')

const dir = join(root, 'content', 'questions')
const files = readdirSync(dir).filter((f) => f.endsWith('.json')).sort()
const questions = files.flatMap((f) => JSON.parse(readFileSync(join(dir, f), 'utf8')))

const esc = (value) => `'${String(value).replaceAll("'", "''")}'`
const now = Date.now()
const values = questions.map((q) => {
  const cols = [
    esc(q.id),
    esc(q.theme),
    esc(q.difficulty),
    esc(q.text.rw),
    esc(q.text.en),
    esc(JSON.stringify(q.options.rw)),
    esc(JSON.stringify(q.options.en)),
    Number(q.answer),
    esc(q.source),
    "'draft'",
    now,
    now,
  ]
  return `(${cols.join(', ')})`
})

const sql = `INSERT INTO questions (id, theme, difficulty, text_rw, text_en, options_rw, options_en, answer, source_url, status, created_at, updated_at) VALUES\n${values.join(',\n')}\nON CONFLICT(id) DO UPDATE SET
  theme = excluded.theme, difficulty = excluded.difficulty,
  text_rw = excluded.text_rw, text_en = excluded.text_en,
  options_rw = excluded.options_rw, options_en = excluded.options_en,
  answer = excluded.answer, source_url = excluded.source_url,
  updated_at = excluded.updated_at
WHERE questions.status = 'draft';`

function findLocalD1() {
  const base = join(root, '.cloudflare', 'state')
  const found = []
  const walk = (d) => {
    let entries
    try {
      entries = readdirSync(d)
    } catch {
      return
    }
    for (const f of entries) {
      const p = join(d, f)
      let s
      try {
        s = statSync(p)
      } catch {
        continue
      }
      if (s.isDirectory()) walk(p)
      else if (f.endsWith('.sqlite')) found.push(p)
    }
  }
  walk(base)
  for (const file of found) {
    try {
      const db = new DatabaseSync(file, { readOnly: true })
      const row = db.prepare("select name from sqlite_master where type='table' and name='questions'").get()
      db.close()
      if (row) return file
    } catch {
      // not a D1 database file
    }
  }
  return null
}

const local = process.argv.includes('--local')
if (local) {
  const file = findLocalD1()
  if (!file) {
    console.error('Local D1 database not found. Run `npm run db:migrate` first.')
    process.exit(1)
  }
  console.log(`Seeding ${questions.length} questions into local D1 (${file})…`)
  const db = new DatabaseSync(file)
  db.exec(sql)
  const row = db.prepare('select count(*) as n from questions').get()
  db.close()
  console.log(`Done. questions table now has ${row?.n ?? '?'} rows.`)
} else {
  console.log(`Seeding ${questions.length} questions into remote D1…`)
  const out = execFileSync('npx', ['cf', 'd1', 'query', dbId, '--sql', sql], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  console.log(out.trim().slice(0, 500))
}
