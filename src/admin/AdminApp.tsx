import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { IconCheck, Logo, MainButton, SecondButton, TextButton } from '../ui'

type Status = 'draft' | 'approved' | 'rejected'

interface AdminQuestion {
  id: string
  theme: string
  difficulty: string
  textEn: string
  textRw: string
  optionsEn: string[]
  optionsRw: string[]
  answer: number
  sourceUrl: string
  status: Status
  reviewNote: string | null
  checkedBy: string | null
  checkedAt: string | null
}

interface Counts {
  draft: number
  approved: number
  rejected: number
}

const LETTERS = ['A', 'B', 'C', 'D']

const inputCls =
  'w-full rounded-xl border border-line bg-bg px-3 py-2 text-[15px] font-semibold text-text'

function Field({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  multiline?: boolean
}) {
  return (
    <label className="flex flex-col gap-1 text-[13px] font-bold text-muted">
      {label}
      {multiline ? (
        <textarea className={inputCls} rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={inputCls} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}

function OptionsBlock({ options, answer }: { options: string[]; answer: number }) {
  return (
    <ol className="mt-2 flex flex-col gap-1.5">
      {LETTERS.map((letter, i) => {
        const correct = i === answer
        return (
          <li
            key={letter}
            className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-[15px] font-semibold ${
              correct ? 'bg-tint text-accent-text shadow-[0_0_0_2px_#E9B949]' : 'border border-line'
            }`}
          >
            <span className="w-5 font-extrabold">{letter}.</span>
            <span>{options[i] ?? ''}</span>
            {correct ? (
              <span className="bg-gold text-ink ml-auto grid size-5 shrink-0 place-items-center rounded-full">
                <IconCheck size={12} />
              </span>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}

function StatusBadge({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    draft: 'bg-surface border border-line text-muted',
    approved: 'bg-tint text-accent-text border border-line',
    rejected: 'bg-tint text-accent-text border border-line line-through decoration-2',
  }
  const label = status === 'draft' ? 'To check' : status === 'approved' ? 'Approved' : 'Rejected'
  return <span className={`rounded-full px-2 py-0.5 ${styles[status]}`}>{label}</span>
}

function QuestionCard({
  q,
  onChanged,
  selected,
  onSelect,
}: {
  q: AdminQuestion
  onChanged: () => void
  selected: boolean
  onSelect: (selected: boolean) => void
}) {
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState(q.reviewNote ?? '')
  const [draft, setDraft] = useState({
    textEn: q.textEn,
    textRw: q.textRw,
    optionsEn: [...q.optionsEn],
    optionsRw: [...q.optionsRw],
    answer: q.answer,
    sourceUrl: q.sourceUrl,
    theme: q.theme,
    difficulty: q.difficulty,
  })
  useEffect(() => {
    setDraft({
      textEn: q.textEn,
      textRw: q.textRw,
      optionsEn: [...q.optionsEn],
      optionsRw: [...q.optionsRw],
      answer: q.answer,
      sourceUrl: q.sourceUrl,
      theme: q.theme,
      difficulty: q.difficulty,
    })
    setNote(q.reviewNote ?? '')
  }, [q])

  const fail = (data: { problems?: string[]; error?: string }) => {
    setError(data.problems ? data.problems.join('; ') : (data.error ?? 'Failed'))
  }

  const setStatus = async (status: Status, noteText?: string) => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/questions/${q.id}/status`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ status, note: noteText }),
      })
      const data = (await res.json()) as { problems?: string[]; error?: string }
      if (!res.ok) fail(data)
      else onChanged()
    } catch {
      setError('Network error')
    }
    setBusy(false)
  }

  const save = async () => {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/questions/${q.id}`, {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(draft),
      })
      const data = (await res.json()) as { problems?: string[]; error?: string }
      if (!res.ok) fail(data)
      else {
        setEditing(false)
        onChanged()
      }
    } catch {
      setError('Network error')
    }
    setBusy(false)
  }

  return (
    <article
      data-testid={`question-${q.id}`}
      className={`rounded-tile border p-4 ${selected ? 'border-blue shadow-[0_0_0_2px_var(--color-blue)]' : 'border-line'} bg-surface`}
    >
      <header className="flex flex-wrap items-center gap-2 text-[13px] font-bold">
        <input
          type="checkbox"
          data-testid={`select-${q.id}`}
          aria-label={`Select ${q.id}`}
          checked={selected}
          onChange={(e) => onSelect(e.target.checked)}
          className="accent-blue size-5"
        />
        <span className="text-muted">{q.id}</span>
        <span className="bg-tint text-accent-text rounded-full px-2 py-0.5">{q.theme.replaceAll('_', ' ')}</span>
        <span className="rounded-full border border-line px-2 py-0.5">{q.difficulty}</span>
        <span data-testid="status-badge">
          <StatusBadge status={q.status} />
        </span>
        <a
          href={q.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent-text ml-auto truncate underline"
        >
          source
        </a>
      </header>

      {editing ? (
        <div className="mt-3 flex flex-col gap-3">
          <div className="grid gap-3 desk:grid-cols-2">
            <Field label="English question" value={draft.textEn} multiline onChange={(v) => setDraft({ ...draft, textEn: v })} />
            <Field label="Kinyarwanda question" value={draft.textRw} multiline onChange={(v) => setDraft({ ...draft, textRw: v })} />
          </div>
          <div className="grid gap-3 desk:grid-cols-2">
            {LETTERS.map((letter, i) => (
              <div key={letter} className="flex flex-col gap-2">
                <Field
                  label={`Option ${letter} EN${draft.answer === i ? ' (correct)' : ''}`}
                  value={draft.optionsEn[i] ?? ''}
                  onChange={(v) => {
                    const next = [...draft.optionsEn]
                    next[i] = v
                    setDraft({ ...draft, optionsEn: next })
                  }}
                />
                <Field
                  label={`Option ${letter} RW${draft.answer === i ? ' (correct)' : ''}`}
                  value={draft.optionsRw[i] ?? ''}
                  onChange={(v) => {
                    const next = [...draft.optionsRw]
                    next[i] = v
                    setDraft({ ...draft, optionsRw: next })
                  }}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-[13px] font-bold text-muted">
              Correct answer
              <select
                className={inputCls}
                value={draft.answer}
                onChange={(e) => setDraft({ ...draft, answer: Number(e.target.value) })}
              >
                {LETTERS.map((letter, i) => (
                  <option key={letter} value={i}>
                    {letter}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-[13px] font-bold text-muted">
              Difficulty
              <select
                className={inputCls}
                value={draft.difficulty}
                onChange={(e) => setDraft({ ...draft, difficulty: e.target.value })}
              >
                {['easy', 'medium', 'hard'].map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
            <div className="w-[180px]">
              <Field label="Theme" value={draft.theme} onChange={(v) => setDraft({ ...draft, theme: v })} />
            </div>
            <div className="min-w-[240px] flex-1">
              <Field label="Source URL" value={draft.sourceUrl} onChange={(v) => setDraft({ ...draft, sourceUrl: v })} />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <MainButton block={false} disabled={busy} onClick={() => void save()}>
              Save changes
            </MainButton>
            <SecondButton block={false} disabled={busy} onClick={() => setEditing(false)}>
              Cancel
            </SecondButton>
          </div>
          {error ? <p className="text-accent-text text-[13px] font-bold">{error}</p> : null}
        </div>
      ) : (
        <>
          <div className="mt-3 grid gap-4 desk:grid-cols-2">
            <div>
              <p className="text-base font-extrabold">{q.textEn}</p>
              <OptionsBlock options={q.optionsEn} answer={q.answer} />
            </div>
            <div>
              <p className="text-base font-extrabold">{q.textRw}</p>
              <OptionsBlock options={q.optionsRw} answer={q.answer} />
            </div>
          </div>
          {q.reviewNote ? <p className="mt-2 text-[13px] font-semibold text-muted">Note: {q.reviewNote}</p> : null}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {q.status !== 'approved' ? (
              <MainButton data-testid={`approve-${q.id}`} block={false} disabled={busy} onClick={() => void setStatus('approved')}>
                Approve
              </MainButton>
            ) : null}
            {q.status !== 'rejected' ? (
              <SecondButton data-testid={`reject-${q.id}`} block={false} disabled={busy} onClick={() => void setStatus('rejected', note)}>
                Reject
              </SecondButton>
            ) : null}
            {q.status !== 'draft' ? (
              <TextButton data-testid={`draft-${q.id}`} disabled={busy} onClick={() => void setStatus('draft')}>
                Send back to draft
              </TextButton>
            ) : null}
            <TextButton disabled={busy} onClick={() => setEditing(true)}>
              Edit
            </TextButton>
            {q.checkedBy && q.checkedAt ? (
              <span className="ml-auto text-[13px] font-semibold text-muted">
                checked by {q.checkedBy} · {new Date(q.checkedAt).toLocaleDateString()}
              </span>
            ) : null}
          </div>
          <label className="mt-3 flex items-center gap-2 text-[13px] font-bold text-muted">
            Reject note (optional)
            <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {error ? <p className="text-accent-text mt-2 text-[13px] font-bold">{error}</p> : null}
        </>
      )}
    </article>
  )
}

function Login({ onDone }: { onDone: () => void }) {
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(false)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ key }),
      })
      if (res.ok) onDone()
      else setError(true)
    } catch {
      setError(true)
    }
    setBusy(false)
  }
  return (
    <form onSubmit={(e) => void submit(e)} className="mx-auto mt-16 flex w-full max-w-[420px] flex-col gap-3">
      <Logo tone="onWhite" height={30} />
      <h2 className="type-title">Admin sign in</h2>
      <p className="text-sm font-semibold text-muted">
        Interim admin key login. Phase 4 replaces this with Cloudflare Access.
      </p>
      <input
        type="password"
        autoFocus
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder="Admin key"
        aria-label="Admin key"
        className={inputCls}
      />
      {error ? <p className="text-accent-text text-[13px] font-bold">Wrong key</p> : null}
      <MainButton type="submit" disabled={busy || key.length === 0} loading={busy}>
        Sign in
      </MainButton>
    </form>
  )
}

const FILTERS = ['draft', 'approved', 'rejected', 'all'] as const
type Filter = (typeof FILTERS)[number]

const FILTER_LABEL: Record<Filter, string> = {
  draft: 'To check',
  approved: 'Approved',
  rejected: 'Rejected',
  all: 'All',
}

export default function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  const [questions, setQuestions] = useState<AdminQuestion[]>([])
  const [counts, setCounts] = useState<Counts>({ draft: 0, approved: 0, rejected: 0 })
  const [filter, setFilter] = useState<Filter>('draft')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkBusy, setBulkBusy] = useState(false)
  const [bulkMsg, setBulkMsg] = useState<string | null>(null)

  const load = useCallback(async () => {
    const res = await fetch('/api/admin/questions')
    if (res.status === 401) {
      setAuthed(false)
      return
    }
    const data = (await res.json()) as { questions: AdminQuestion[]; counts: Counts }
    setQuestions(data.questions)
    setCounts(data.counts)
    setSelected((prev) => new Set([...prev].filter((id) => data.questions.some((q) => q.id === id))))
    setAuthed(true)
  }, [])

  useEffect(() => {
    fetch('/api/admin/session')
      .then((r) => r.json() as Promise<{ ok: boolean }>)
      .then((d) => {
        if (d.ok) void load()
        else setAuthed(false)
      })
      .catch(() => setAuthed(false))
  }, [load])

  const visible = useMemo(
    () => questions.filter((q) => filter === 'all' || q.status === filter),
    [questions, filter],
  )

  const toggleSelect = useCallback((id: string, on: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (on) next.add(id)
      else next.delete(id)
      return next
    })
  }, [])

  const selectAllShown = () => setSelected(new Set(visible.map((q) => q.id)))
  const allShownSelected = visible.length > 0 && visible.every((q) => selected.has(q.id))

  const bulk = async (status: 'approved' | 'draft') => {
    setBulkBusy(true)
    setBulkMsg(null)
    try {
      const res = await fetch('/api/admin/questions/bulk-status', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ids: [...selected], status }),
      })
      const data = (await res.json()) as {
        changed?: number
        skipped?: { id: string; problems: string[] }[]
        error?: string
      }
      if (!res.ok) {
        setBulkMsg(data.error ?? 'Failed')
      } else {
        const skipped = data.skipped ?? []
        setBulkMsg(
          `${status === 'approved' ? 'Approved' : 'Sent to draft'}: ${data.changed ?? 0}` +
            (skipped.length > 0 ? ` · skipped ${skipped.length} (${skipped.map((s) => s.id).join(', ')})` : ''),
        )
        setSelected(new Set())
        await load()
      }
    } catch {
      setBulkMsg('Network error')
    }
    setBulkBusy(false)
  }

  const signOut = async () => {
    await fetch('/api/admin/logout', { method: 'POST' })
    setAuthed(false)
    setQuestions([])
    setSelected(new Set())
  }

  return (
    <div className="bg-bg text-text min-h-dvh">
      <div className="mx-auto max-w-[1120px] px-5 py-6">
        <header className="flex flex-wrap items-center gap-3">
          <Logo tone="onWhite" height={26} />
          <h1 className="type-section">Content review</h1>
          {authed ? (
            <div className="ml-auto flex flex-wrap items-center gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setFilter(f)
                    setSelected(new Set())
                    setBulkMsg(null)
                  }}
                  aria-pressed={filter === f}
                  className={`min-h-11 rounded-full px-3 text-sm font-extrabold ${
                    filter === f ? 'bg-blue text-white' : 'bg-surface border border-line text-muted'
                  }`}
                >
                  {FILTER_LABEL[f]} {f === 'all' ? questions.length : counts[f]}
                </button>
              ))}
              <TextButton onClick={() => void signOut()}>Sign out</TextButton>
            </div>
          ) : null}
        </header>

        {authed === null ? (
          <p className="mt-10 text-sm font-semibold text-muted">Loading…</p>
        ) : authed === false ? (
          <Login onDone={() => void load()} />
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-3" data-testid="bulk-bar">
              <label className="flex items-center gap-2 text-sm font-bold">
                <input
                  type="checkbox"
                  data-testid="select-all"
                  className="accent-blue size-5"
                  checked={allShownSelected}
                  disabled={visible.length === 0}
                  onChange={(e) => (e.target.checked ? selectAllShown() : setSelected(new Set()))}
                />
                Select all {visible.length} shown
              </label>
              {selected.size > 0 ? (
                <>
                  <MainButton block={false} disabled={bulkBusy} onClick={() => void bulk('approved')}>
                    Approve selected ({selected.size})
                  </MainButton>
                  <SecondButton block={false} disabled={bulkBusy} onClick={() => void bulk('draft')}>
                    Send to draft selected ({selected.size})
                  </SecondButton>
                  <TextButton disabled={bulkBusy} onClick={() => setSelected(new Set())}>
                    Clear
                  </TextButton>
                </>
              ) : null}
              {bulkMsg ? <span className="text-sm font-bold text-muted">{bulkMsg}</span> : null}
            </div>

            <main className="mt-4 flex flex-col gap-3">
              {visible.length === 0 ? (
                <p className="mt-10 text-sm font-semibold text-muted">Nothing here.</p>
              ) : (
                visible.map((q) => (
                  <QuestionCard
                    key={q.id}
                    q={q}
                    onChanged={() => void load()}
                    selected={selected.has(q.id)}
                    onSelect={(on) => toggleSelect(q.id, on)}
                  />
                ))
              )}
            </main>
          </>
        )}
      </div>
    </div>
  )
}
