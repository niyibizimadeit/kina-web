import { useEffect, useState } from 'react'
import type { Translate } from '../i18n'

export type DailySummary =
  | { kind: 'loading' }
  | { kind: 'idle' }
  | { kind: 'playing'; index: number; total: number }
  | { kind: 'done'; score: number; total: number }

/** Reads today's daily state for the Home hero. */
export function useDailySummary(): DailySummary {
  const [summary, setSummary] = useState<DailySummary>({ kind: 'loading' })
  useEffect(() => {
    let on = true
    fetch('/api/daily')
      .then((r) => r.json() as Promise<{ state?: string; question?: { index: number; total: number }; result?: { score: number; total: number } }>)
      .then((d) => {
        if (!on) return
        if (d.state === 'playing' && d.question) {
          setSummary({ kind: 'playing', index: d.question.index + 1, total: d.question.total })
        } else if (d.state === 'done' && d.result) {
          setSummary({ kind: 'done', score: d.result.score, total: d.result.total })
        } else {
          setSummary({ kind: 'idle' })
        }
      })
      .catch(() => {
        if (on) setSummary({ kind: 'idle' })
      })
    return () => {
      on = false
    }
  }, [])
  return summary
}

/** Hours left until midnight in Kigali (UTC+2). */
export function hoursLeftToday(nowMs: number = Date.now()): number {
  const ms = 86_400_000 - ((nowMs + 2 * 3_600_000) % 86_400_000)
  return Math.max(1, Math.ceil(ms / 3_600_000))
}

export function heroTitle(summary: DailySummary, t: Translate): string {
  if (summary.kind === 'done') return t('n_of_n2', { n: summary.score, n2: summary.total })
  if (summary.kind === 'playing') return t('trivia')
  return t('your_turn')
}

export function heroSub(summary: DailySummary, t: Translate): string {
  if (summary.kind === 'playing') return t('n_of_n2', { n: summary.index, n2: summary.total })
  return t('n_new_questions', { n: 10 })
}

export function heroButton(summary: DailySummary, t: Translate): string {
  return summary.kind === 'done' ? t('open') : t('play')
}
