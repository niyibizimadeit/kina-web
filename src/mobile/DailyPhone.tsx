import { useI18n } from '../i18n/Provider'
import { navigate } from '../lib/path'
import {
  HeroPanel,
  IconBack,
  IconCheck,
  IconClock,
  IconClose,
  Logo,
  MainButton,
  SocialLine,
  Spinner,
} from '../ui'
import { useDaily, type DailyResult } from '../daily/useDaily'

function ResultPhone({ result }: { result: DailyResult }) {
  const { t } = useI18n()
  return (
    <div
      data-layout="phone"
      data-testid="result"
      className="bg-win text-white mx-auto flex min-h-dvh w-full max-w-[560px] flex-col px-5 pt-[34px] pb-7"
    >
      <div className="flex flex-col items-center">
        <Logo tone="onBlue" height={24} />
        <div data-testid="result-score" className="font-display mt-6 flex items-baseline font-black tracking-display">
          <span className="text-[158px] leading-none">{result.score}</span>
          <span className="text-[70px] leading-none text-white/80">/{result.total}</span>
        </div>
        <div data-testid="result-marks" className="mt-4 flex w-full max-w-[320px] gap-2">
          {result.marks.map((ok, i) => (
            <span
              key={i}
              className={`h-[26px] flex-1 rounded-[9px] ${ok ? 'bg-gold' : 'bg-white/15 shadow-[inset_0_0_0_2.5px_rgba(255,255,255,0.35)]'}`}
            />
          ))}
        </div>
      </div>
      <div className="mt-auto pt-8">
        <MainButton data-testid="result-done" onClick={() => navigate('/')}>
          {t('done')}
        </MainButton>
      </div>
      <SocialLine variant="onBlue" className="mt-3" />
    </div>
  )
}

export function DailyPhone() {
  const { t, locale } = useI18n()
  const daily = useDaily({ onEscape: () => navigate('/') })
  const { phase, question, remainingMs, selected, pick, submit, next, reveal, result, submitting, retry } = daily

  if (phase === 'result' && result) return <ResultPhone result={result} />

  const revealed = phase === 'reveal' && reveal !== null
  const seconds = question
    ? Math.min(Math.round(question.ms / 1000), Math.max(0, Math.ceil(remainingMs / 1000)))
    : 0

  return (
    <div data-layout="phone" data-testid="daily" className="bg-bg text-text mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <div className="px-5 pt-6">
        <header className="grid h-11 grid-cols-[44px_1fr_44px] items-center">
          <button
            type="button"
            aria-label={t('back')}
            onClick={() => navigate('/')}
            className="bg-surface shadow-[0_0_0_1px_var(--line)] flex size-11 items-center justify-center rounded-[16px]"
          >
            <IconBack size={22} />
          </button>
          <span data-testid="progress" className="text-center text-base font-extrabold">
            {question ? t('n_of_n2', { n: question.index + 1, n2: question.total }) : t('trivia')}
          </span>
          <span aria-hidden="true" />
        </header>

        <main className="flex flex-1 flex-col pt-7 pb-4">
          {phase === 'loading' ? (
            <div className="flex flex-1 items-center justify-center py-20">
              <Spinner />
            </div>
          ) : phase === 'unavailable' ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <p className="type-section text-muted">{t('no_questions_today')}</p>
              <MainButton block={false} className="px-8" onClick={() => navigate('/')}>
                {t('home')}
              </MainButton>
            </div>
          ) : phase === 'error' || !question ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
              <p className="type-section text-muted">{t('trivia')}</p>
              <MainButton block={false} className="px-8" onClick={() => void retry()}>
                {t('try_again')}
              </MainButton>
            </div>
          ) : (
            <>
              <HeroPanel glow className="relative h-[216px]">
                <div className="absolute top-5 right-5 left-5">
                  {phase === 'question' ? (
                    <span
                      data-testid="timer"
                      className="bg-gold text-ink inline-flex h-[34px] items-center gap-1.5 rounded-[17px] px-3.5 text-[15px] font-extrabold"
                    >
                      <IconClock size={16} />
                      {seconds}s
                    </span>
                  ) : null}
                  <h1 className="font-display mt-3.5 text-[22px] leading-[1.2] font-black tracking-display">
                    {question.text[locale]}
                  </h1>
                </div>
                <div aria-hidden="true" className="absolute right-6 bottom-[18px] left-6 flex gap-[5px]">
                  {Array.from({ length: question.total }, (_, i) => (
                    <span
                      key={i}
                      className={`h-[6px] flex-1 rounded-[3px] ${i <= question.index ? 'bg-white' : 'bg-white/28'}`}
                    />
                  ))}
                </div>
              </HeroPanel>

              <div className="mt-7 flex flex-col gap-[11px]">
                {question.options[locale].map((opt, i) => {
                  const isSelected = !revealed && selected === i
                  const isCorrect = revealed && reveal.answer === i
                  const isWrongPick = revealed && reveal.choice === i && reveal.answer !== i
                  const look = isCorrect || isSelected
                    ? 'bg-tint shadow-[0_0_0_3px_#E9B949]'
                    : isWrongPick
                      ? 'bg-surface opacity-70 shadow-[0_0_0_1px_var(--line)]'
                      : revealed
                        ? 'bg-surface opacity-50 shadow-[0_0_0_1px_var(--line)]'
                        : 'bg-surface shadow-[0_0_0_1px_var(--line)]'
                  return (
                    <button
                      key={i}
                      type="button"
                      data-testid={`option-${i}`}
                      data-state={isCorrect ? 'correct' : isWrongPick ? 'wrong' : isSelected ? 'selected' : 'idle'}
                      disabled={revealed || submitting}
                      onClick={() => pick(i)}
                      className={`flex h-[66px] w-full items-center justify-between gap-3 rounded-[22px] px-5 text-left text-[17px] font-bold ${look}`}
                    >
                      <span>{opt}</span>
                      {isCorrect || isSelected ? (
                        <span className="bg-gold text-ink grid size-[26px] shrink-0 place-items-center rounded-full">
                          <IconCheck size={14} />
                        </span>
                      ) : null}
                      {isWrongPick ? (
                        <span className="bg-ink dark:bg-white dark:text-ink grid size-[26px] shrink-0 place-items-center rounded-full text-white">
                          <IconClose size={13} />
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>

              <div className="mt-auto pt-6">
                <MainButton
                  data-testid="lock-button"
                  disabled={phase === 'question' && (selected === null || submitting)}
                  loading={submitting}
                  onClick={() => (phase === 'question' ? void submit(selected) : void next())}
                >
                  {phase === 'question' ? t('lock_it_in') : reveal?.finished ? t('done') : t('next')}
                </MainButton>
              </div>
            </>
          )}
        </main>
      </div>
      <SocialLine className="px-5 pb-4" />
    </div>
  )
}
