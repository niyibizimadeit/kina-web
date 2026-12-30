import { useCallback, useEffect, useRef, useState } from 'react'

export interface DailyQuestion {
  id: string
  index: number
  total: number
  text: { en: string; rw: string }
  options: { en: string[]; rw: string[] }
  ms: number
  endsAt: number
}

export interface DailyResult {
  score: number
  ms: number
  total: number
  theme: string
  marks: boolean[]
}

export interface RevealInfo {
  correct: boolean
  answer: number
  choice: number | null
  ms: number
  score: number
  finished: boolean
  result?: DailyResult
}

export type DailyPhase = 'loading' | 'question' | 'reveal' | 'result' | 'unavailable' | 'error'

type StatePayload =
  | { day: string; state: 'playing'; question: DailyQuestion; now: number }
  | { day: string; state: 'done'; result: DailyResult }
  | { day: string; state: 'idle' }
  | { state: 'broken' }

/**
 * The daily trivia state machine: one question at a time, a 15 s clock that
 * runs on the server (endsAt is server time), reveal after lock-in, then
 * the next question or the result screen.
 */
export function useDaily(options?: { onEscape?: () => void }) {
  const [phase, setPhase] = useState<DailyPhase>('loading')
  const [question, setQuestion] = useState<DailyQuestion | null>(null)
  const [remainingMs, setRemainingMs] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [reveal, setReveal] = useState<RevealInfo | null>(null)
  const [result, setResult] = useState<DailyResult | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const deadlineRef = useRef(0)
  const submittingRef = useRef(false)
  const escapeRef = useRef(options?.onEscape)
  escapeRef.current = options?.onEscape

  const applyQuestion = useCallback((q: DailyQuestion, serverNow: number) => {
    const remaining = Math.max(0, q.endsAt - serverNow)
    deadlineRef.current = performance.now() + remaining
    setQuestion(q)
    setSelected(null)
    setReveal(null)
    setRemainingMs(remaining)
    submittingRef.current = false
    setSubmitting(false)
    setPhase('question')
  }, [])

  const boot = useCallback(async () => {
    setPhase('loading')
    try {
      const res = await fetch('/api/daily')
      const data = (await res.json()) as StatePayload
      if (data.state === 'done') {
        setResult(data.result)
        setPhase('result')
        return
      }
      if (data.state === 'playing') {
        applyQuestion(data.question, data.now)
        return
      }
      // Idle: start today's run.
      const start = await fetch('/api/daily/start', { method: 'POST' })
      if (start.status === 503) {
        setPhase('unavailable')
        return
      }
      const started = (await start.json()) as StatePayload
      if (started.state === 'done') {
        setResult(started.result)
        setPhase('result')
      } else if (started.state === 'playing') {
        applyQuestion(started.question, started.now)
      } else {
        setPhase('error')
      }
    } catch {
      setPhase('error')
    }
  }, [applyQuestion])

  useEffect(() => {
    void boot()
  }, [boot])

  const submit = useCallback(
    async (choice: number | null) => {
      if (!question || submittingRef.current) return
      submittingRef.current = true
      setSubmitting(true)
      try {
        const res = await fetch('/api/daily/answer', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ q: question.id, choice }),
        })
        if (res.status === 409) {
          // Stale (e.g. another tab moved on): show the fresh view.
          submittingRef.current = false
          setSubmitting(false)
          await boot()
          return
        }
        if (!res.ok) throw new Error('answer failed')
        const data = (await res.json()) as RevealInfo
        setReveal(data)
        if (data.finished && data.result) setResult(data.result)
        setSubmitting(false) // keep submittingRef true so the same question cannot be locked twice
        setPhase('reveal')
      } catch {
        submittingRef.current = false
        setSubmitting(false)
        setPhase('error')
      }
    },
    [question, boot],
  )

  const next = useCallback(async () => {
    if (!reveal) return
    if (reveal.finished) {
      if (reveal.result) setResult(reveal.result)
      setPhase('result')
      return
    }
    try {
      const res = await fetch('/api/daily/next', { method: 'POST' })
      const data = (await res.json()) as StatePayload
      if (data.state === 'playing') applyQuestion(data.question, data.now)
      else if (data.state === 'done') {
        setResult(data.result)
        setPhase('result')
      }
    } catch {
      // Stay on the reveal; the button can be tapped again.
    }
  }, [reveal, applyQuestion])

  // The 15 s clock. When it runs out, the question is sent as skipped (choice: null).
  useEffect(() => {
    if (phase !== 'question') return
    const tick = () => {
      const left = deadlineRef.current - performance.now()
      if (left <= 0) {
        setRemainingMs(0)
        window.clearInterval(timer)
        void submit(null)
      } else {
        setRemainingMs(left)
      }
    }
    const timer = window.setInterval(tick, 100)
    tick()
    return () => window.clearInterval(timer)
  }, [phase, submit])

  const pick = useCallback(
    (i: number) => {
      if (phase !== 'question' || submittingRef.current) return
      setSelected(i)
    },
    [phase],
  )

  // Keyboard: 1-4 pick, arrows move, Enter locks in / next, Esc leaves.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (phase === 'question' && question) {
        if (e.key >= '1' && e.key <= '4') {
          e.preventDefault()
          pick(Number(e.key) - 1)
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault()
          setSelected((s) => (s === null ? 0 : (s + 1) % 4))
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault()
          setSelected((s) => (s === null ? 3 : (s + 3) % 4))
        } else if (e.key === 'Enter') {
          e.preventDefault()
          if (selected !== null) void submit(selected)
        } else if (e.key === 'Escape') {
          escapeRef.current?.()
        }
      } else if (phase === 'reveal') {
        if (e.key === 'Enter') {
          e.preventDefault()
          void next()
        } else if (e.key === 'Escape') {
          escapeRef.current?.()
        }
      } else if (e.key === 'Escape' && phase !== 'loading') {
        escapeRef.current?.()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, question, selected, pick, submit, next])

  return { phase, question, remainingMs, selected, pick, submit, next, reveal, result, submitting, retry: boot }
}
