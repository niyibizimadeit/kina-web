import { useI18n } from '../i18n/Provider'
import { navigate } from '../lib/path'
import { usePlayer } from '../session/SessionProvider'
import { Avatar, Glass, HeroPanel, IconClock, MainButton, PlayingCard, SideBar, type TabKey } from '../ui'
import { heroButton, heroSub, heroTitle, hoursLeftToday, useDailySummary } from '../daily/useDailySummary'

export function HomeDesktop() {
  const { t } = useI18n()
  const player = usePlayer()
  const summary = useDailySummary()
  const hours = hoursLeftToday()

  const onTab = (tab: TabKey) => {
    if (tab === 'home') navigate('/')
    else if (tab === 'play') navigate('/daily')
  }

  return (
    <div data-layout="computer" data-testid="home" className="bg-bg text-text flex min-h-dvh">
      <div className="sticky top-0 h-dvh shrink-0">
        <SideBar active="home" onNavigate={onTab} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1120px] px-10 py-8">
          <header className="flex items-center justify-between">
            <h1 data-testid="greeting" className="font-display text-[30px] leading-[1.1] font-black tracking-display">
              {t('hi_player', { name: player?.nickname ?? '' })}
            </h1>
            <Avatar name={player?.nickname ?? '?'} size={48} tone="blue" />
          </header>

          <HeroPanel glow className="relative mt-6 h-[376px] max-w-[752px]">
            <div className="absolute top-9 left-10 max-w-[420px]">
              <Glass className="h-9 rounded-[18px] px-3.5 text-[15px] font-bold">
                <IconClock size={18} />
                {t('nh_left', { n: hours })}
              </Glass>
              <h2 className="font-display mt-4 text-[48px] leading-none font-black tracking-display">
                {heroTitle(summary, t)}
              </h2>
              <p className="mt-4 text-lg font-bold text-white/85">{heroSub(summary, t)}</p>
            </div>
            <PlayingCard
              code="ks"
              className="absolute top-12 right-[162px] w-[196px] -rotate-[11deg] shadow-[0_18px_30px_rgba(8,8,40,0.34)]"
            />
            <PlayingCard
              code="qh"
              className="absolute top-[14px] right-[30px] w-[212px] rotate-[8deg] shadow-[0_18px_30px_rgba(8,8,40,0.34)]"
            />
            <MainButton
              data-testid="home-play"
              block={false}
              className="absolute bottom-8 left-10 w-[300px]"
              onClick={() => navigate('/daily')}
            >
              {heroButton(summary, t)}
            </MainButton>
          </HeroPanel>
        </div>
      </div>
    </div>
  )
}
