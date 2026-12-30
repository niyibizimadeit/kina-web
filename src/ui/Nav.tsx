import type { ReactNode } from 'react'
import { useT } from '../i18n/Provider'
import { IconBack, IconDeck, IconHome, IconMenu, IconPlay, IconPlayFilled, IconProfile, IconRankings } from './icons'
import { LanguageSwitch } from './Language'
import { Logo } from './Logo'
import { SocialLinks } from './Social'

export type TabKey = 'home' | 'rankings' | 'play' | 'deck' | 'profile'

/** Phone tab bar: Home, Rankings, raised blue Play, Deck, Profile. */
export function TabBar({ active = 'home', onNavigate }: { active?: TabKey; onNavigate?: (tab: TabKey) => void }) {
  const t = useT()
  const item = (tab: TabKey, label: string, icon: ReactNode) => {
    const on = tab === active
    return (
      <button
        type="button"
        onClick={() => onNavigate?.(tab)}
        aria-current={on ? 'page' : undefined}
        className={`flex h-[52px] flex-col items-center justify-center gap-1 text-xs font-bold ${on ? 'text-accent-text' : 'text-muted'}`}
      >
        {icon}
        {label}
      </button>
    )
  }
  return (
    <nav className="bg-bg/86 relative grid h-[88px] grid-cols-5 rounded-t-[30px] px-2.5 pt-2.5 shadow-[0_-1px_0_var(--line),0_-14px_30px_rgba(20,22,60,0.10)] backdrop-blur-md">
      {item('home', t('home'), <IconHome size={24} />)}
      {item('rankings', t('rankings'), <IconRankings size={24} />)}
      <span aria-hidden="true" />
      {item('deck', t('deck'), <IconDeck size={24} />)}
      {item('profile', t('profile'), <IconProfile size={24} />)}
      <button
        type="button"
        onClick={() => onNavigate?.('play')}
        aria-label={t('play')}
        className="from-blue-light to-blue absolute top-[-22px] left-1/2 flex size-16 -translate-x-1/2 items-center justify-center rounded-[24px] bg-linear-to-br text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.45),inset_0_-4px_0_rgba(0,0,0,0.16),0_12px_22px_rgba(42,75,255,0.32)]"
      >
        <IconPlayFilled size={26} />
      </button>
    </nav>
  )
}

/** Computer side bar: 248 px, Home, Play, Rankings, Deck, Profile; language switch and socials at the bottom. */
export function SideBar({ active = 'home', onNavigate }: { active?: TabKey; onNavigate?: (tab: TabKey) => void }) {
  const t = useT()
  const row = (tab: TabKey, label: string, icon: ReactNode) => {
    const on = tab === active
    return (
      <button
        type="button"
        onClick={() => onNavigate?.(tab)}
        aria-current={on ? 'page' : undefined}
        className={`rounded-nav flex h-[54px] items-center gap-3.5 px-4 text-[17px] font-extrabold ${on ? 'bg-tint text-accent-text' : 'text-muted hover:text-text'}`}
      >
        {icon}
        {label}
      </button>
    )
  }
  return (
    <aside className="bg-surface flex h-full w-[248px] flex-col px-5 pt-[34px] pb-[26px] shadow-[1px_0_0_var(--line)]">
      <div className="px-3.5 pb-[34px]">
        <Logo tone="onWhite" height={30} />
      </div>
      <nav className="flex flex-col gap-1.5">
        {row('home', t('home'), <IconHome size={24} strokeWidth={2.3} />)}
        {row('play', t('play'), <IconPlay size={24} strokeWidth={2.3} />)}
        {row('rankings', t('rankings'), <IconRankings size={24} strokeWidth={2.3} />)}
        {row('deck', t('deck'), <IconDeck size={24} strokeWidth={2.3} />)}
        {row('profile', t('profile'), <IconProfile size={24} strokeWidth={2.3} />)}
      </nav>
      <div className="mt-auto flex flex-col gap-2.5 px-3.5 text-sm font-bold text-muted">
        <LanguageSwitch />
        <span className="mt-2">@princeuncoded</span>
        <SocialLinks />
      </div>
    </aside>
  )
}

/** Computer game bar: Back, logo, the game's name, menu. Replaces the side bar during a game. */
export function GameBar({ game, onBack, onMenu }: { game: string; onBack?: () => void; onMenu?: () => void }) {
  const t = useT()
  return (
    <header className="flex h-18 items-center gap-4">
      <button
        type="button"
        onClick={onBack}
        aria-label={t('back_to_the_game')}
        className="bg-surface rounded-nav shadow-[0_0_0_1px_var(--line)] flex size-12 items-center justify-center"
      >
        <IconBack size={22} />
      </button>
      <Logo tone="onWhite" height={24} />
      <span className="type-section">{game}</span>
      <button
        type="button"
        onClick={onMenu}
        aria-label={t('menu')}
        className="bg-surface rounded-nav shadow-[0_0_0_1px_var(--line)] ml-auto flex size-12 items-center justify-center"
      >
        <IconMenu size={22} />
      </button>
    </header>
  )
}
