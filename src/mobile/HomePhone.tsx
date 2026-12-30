import { useI18n } from '../i18n/Provider'
import { navigate } from '../lib/path'
import { usePlayer } from '../session/SessionProvider'
import { Glass, HeroPanel, IconClock, LanguageButton, Logo, MainButton, PlayingCard, SocialLine, TabBar, Avatar, type TabKey } from '../ui'
import { heroButton, heroSub, heroTitle, hoursLeftToday, useDailySummary } from '../daily/useDailySummary'

export function HomePhone() {
  const { t } = useI18n()
  const player = usePlayer()
  const summary = useDailySummary()
  const hours = hoursLeftToday()

  const onTab = (tab: TabKey) => {
    if (tab === 'home') navigate('/')
    else if (tab === 'play') navigate('/daily')
  }

  return (
    <div data-layout="phone" data-testid="home" className="bg-bg text-text mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <div className="px-5 pt-[22px]">
        <header className="flex h-[48px] items-center justify-between">
          <Logo tone="onWhite" height={27} />
          <div className="flex items-center gap-2">
            <LanguageButton />
            <Avatar name={player?.nickname ?? '?'} size={42} tone="blue" />
          </div>
        </header>

        <HeroPanel glow className="relative mt-5 h-[262px]">
          <div className="absolute top-[18px] left-5 max-w-[220px]">
            <Glass className="h-[30px] rounded-[15px] px-3 text-[13px] font-bold">
              <IconClock size={15} />
              {t('nh_left', { n: hours })}
            </Glass>
            <h1 className="font-display mt-2.5 max-w-[150px] text-[28px] leading-[1.02] font-black tracking-display">
              {heroTitle(summary, t)}
            </h1>
            <p className="mt-2 text-[15px] font-bold text-white/85">{heroSub(summary, t)}</p>
          </div>
          <PlayingCard
            code="ks"
            className="absolute top-[6px] right-[92px] w-[96px] -rotate-[13deg] shadow-[0_10px_19px_rgba(8,8,40,0.34)]"
          />
          <PlayingCard
            code="qh"
            className="absolute top-[-12px] right-[14px] w-[108px] rotate-[9deg] shadow-[0_11px_22px_rgba(8,8,40,0.34)]"
          />
          <MainButton
            data-testid="home-play"
            className="absolute right-4 bottom-4 left-4 max-w-none"
            onClick={() => navigate('/daily')}
          >
            {heroButton(summary, t)}
          </MainButton>
        </HeroPanel>
      </div>

      <div className="flex-1" />

      <SocialLine className="px-5 pb-3" />
      <div className="sticky bottom-0 z-10">
        <TabBar active="home" onNavigate={onTab} />
      </div>
    </div>
  )
}
