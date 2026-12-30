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
  SocialLinks,
  Spinner,
} from '../ui'
import { useDaily, type DailyResult } from '../daily/useDaily'

function ResultDesktop({ result }: { result: DailyResult }) {
  const { t } = useI18n()
  return (
    <div
      data-layout="computer"
      data-testid="result"
      className="bg-win text-white relative min-h-dvh overflow-hidden"
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] flex-col px-20 pt-11 pb-8">
        <span className="block">
          <Logo tone="onBlue" height={34} />
        </span>
        <div className="mt-14 flex flex-1 flex-col gap-10 desk:flex-row desk:items-start">
          <div className="flex-1">
            <div data-testid="result-score" className="font-display flex items-baseline font-black tracking-display">
              <span className="text-[290px] leading-none">{result.score}</span>
              <span className="text-[124px] leading-none text-white/80">/{result.total}</span>
            </div>
            <div data-testid="result-marks" className="mt-8 flex max-w-[560px] gap-2">
              {result.marks.map((ok, i) => (
                <span
                  key={i}
                  className={`h-[46px] flex-1 rounded-[15px] ${ok ? 'bg-gold' : 'bg-white/15 shadow-[inset_0_0_0_3.5px_rgba(255,255,255,0.35)]'}`}
                />
              ))}
            </div>
          </div>
          <div className="flex w-full max-w-[570px] flex-col gap-3 desk:mt-16">
            <MainButton data-testid="result-done" size="lg" onClick={() => navigate('/')}>
              {t('done')}
            </MainButton>
          </div>
        </div>
        <SocialLine variant="onBlue" className="mt-6 justify-start" />
      </div>
    </div>
  )
}

export function DailyDesktop() {
  const { t, locale } = useI18n()
  const daily = useDaily({ onEscape: () => navigate('/') })
  const { phase, question, remainingMs, selected, pick, submit, next, reveal, result, submitting, retry } = daily

  if (phase === 'result' && result) return <ResultDesktop result={result} />

  const revealed = phase === 'reveal' && reveal !== null
  const seconds = question
    ? Math.min(Math.round(question.ms / 1000), Math.max(0, Math.ceil(remainingMs / 1000)))
    : 0

  return (
    <div data-layout="computer" data-testid="daily" className="bg-bg text-text flex min-h-dvh flex-col">
      <header className="mx-auto grid h-[92px] w-full max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-10">
        <div className="flex items-center gap-6">
          <button
            type="button"
            aria-label={t('back')}
            onClick={() => navigate('/')}
            className="bg-surface shadow-[0_0_0_1px_var(--line)] flex size-12 items-center justify-center rounded-[17px]"
          >
            <IconBack size={22} />
          </button>
          <Logo tone="onWhite" height={26} />
        </div>
        <span data-testid="progress" className="text-lg font-extrabold">
          {question ? t('n_of_n2', { n: question.index + 1, n2: question.total }) : t('trivia')}
        </span>
        <div className="flex items-center justify-end gap-6">
          <SocialLinks className="text-sm font-bold text-muted" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-10 pb-8">
        {phase === 'loading' ? (
          <div className="flex items-center justify-center py-32">
            <Spinner />
          </div>
        ) : phase === 'unavailable' ? (
          <div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
            <p className="type-section text-muted">{t('no_questions_today')}</p>
            <MainButton block={false} className="px-8" onClick={() => navigate('/')}>
              {t('home')}
            </MainButton>
          </div>
        ) : phase === 'error' || !question ? (
          <div className="flex flex-col items-center justify-center gap-4 py-32 text-center">
            <p className="type-section text-muted">{t('trivia')}</p>
            <MainButton block={false} className="px-8" onClick={() => void retry()}>
              {t('try_again')}
            </MainButton>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-[880px]">
            <HeroPanel glow className="relative h-[310px] rounded-[40px]">
              <div className="absolute top-9 right-10 left-10">
                {phase === 'question' ? (
                  <span
                    data-testid="timer"
                    className="bg-gold text-ink inline-flex h-11 items-center gap-2 rounded-[22px] px-5 text-[19px] font-extrabold"
                  >
                    <IconClock size={20} />
                    {seconds}s
                  </span>
                ) : null}
                <h1 className="font-display mt-[26px] text-[40px] leading-[1.2] font-black tracking-display">
                  {question.text[locale]}
                </h1>
              </div>
              <div aria-hidden="true" className="absolute right-10 bottom-[30px] left-10 flex gap-2">
                {Array.from({ length: question.total }, (_, i) => (
                  <span
                    key={i}
                    className={`h-2 flex-1 rounded-[4px] ${i <= question.index ? 'bg-white' : 'bg-white/28'}`}
                  />
                ))}
              </div>
            </HeroPanel>

            <div className="mt-8 grid grid-cols-2 gap-[18px]">
              {question.options[locale].map((opt, i) => {
                const isSelected = !revealed && selected === i
                const isCorrect = revealed && reveal.answer === i
                const isWrongPick = revealed && reveal.choice === i && reveal.answer !== i
                const look = isCorrect || isSelected
                  ? 'bg-tint shadow-[0_0_0_4px_#E9B949]'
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
                    className={`flex h-[104px] w-full items-center gap-5 rounded-[28px] px-7 text-left text-[22px] font-bold ${look}`}
                  >
                    <span
                      className={`font-display grid size-11 shrink-0 place-items-center rounded-[15px] text-[17px] font-black tracking-display ${
                        isCorrect || isSelected ? 'bg-gold text-ink' : 'bg-bg ring-line ring-1'
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="flex-1">{opt}</span>
                    {isCorrect || isSelected ? (
                      <span className="bg-gold text-ink grid size-[34px] shrink-0 place-items-center rounded-full">
                        <IconCheck size={18} />
                      </span>
                    ) : null}
                    {isWrongPick ? (
                      <span className="bg-ink dark:bg-white dark:text-ink grid size-[34px] shrink-0 place-items-center rounded-full text-white">
                        <IconClose size={16} />
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>

            <MainButton
              data-testid="lock-button"
              disabled={phase === 'question' && (selected === null || submitting)}
              loading={submitting}
              className="mt-7 max-w-none"
              onClick={() => (phase === 'question' ? void submit(selected) : void next())}
            >
              {phase === 'question' ? t('lock_it_in') : reveal?.finished ? t('done') : t('next')}
            </MainButton>

            <div className="mt-4 min-h-6 text-center">
              {phase === 'question' ? (
                <p className="text-base font-semibold text-muted">{t('press_1_to_4_to_choose_enter')}</p>
              ) : null}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
