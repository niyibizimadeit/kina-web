import type { CSSProperties, ReactNode } from 'react'
import { useI18n } from '../i18n/Provider'
import {
  Avatar,
  CardBack,
  GameBar,
  Glass,
  HeroPanel,
  IconClock,
  IconFlame,
  LanguageButton,
  LanguageSwitch,
  Logo,
  MainButton,
  Mark,
  PlayingCard,
  SecondButton,
  Selected,
  SocialLine,
  TextButton,
  ThemeSwitch,
  Tile,
} from '../ui'

type Variant = 'phone' | 'computer'

const BRAND: { name: string; value: string; style: CSSProperties; dark?: boolean }[] = [
  { name: 'Blue', value: '#2A4BFF', style: { background: '#2A4BFF' } },
  { name: 'Blue light', value: '#5B78FF', style: { background: '#5B78FF' } },
  { name: 'Blue deep', value: '#1226A8', style: { background: '#1226A8' } },
  { name: 'Blue soft', value: '#7C93FF', style: { background: '#7C93FF' } },
  { name: 'Ink', value: '#0A1033', style: { background: '#0A1033' } },
  { name: 'Gold', value: '#E9B949', style: { background: '#E9B949' } },
  { name: 'Gold on white', value: '#E3A62F', style: { background: '#E3A62F' } },
  { name: 'Gold pale', value: '#FFE09A', style: { background: '#FFE09A' } },
]

const THEME_TOKENS: { name: string; style: CSSProperties }[] = [
  { name: 'bg', style: { background: 'var(--bg)' } },
  { name: 'surface', style: { background: 'var(--surface)' } },
  { name: 'tint', style: { background: 'var(--tint)' } },
  { name: 'line', style: { background: 'var(--line)' } },
  { name: 'text', style: { background: 'var(--text)' } },
  { name: 'muted', style: { background: 'var(--muted)' } },
  { name: 'accent-text', style: { background: 'var(--accent-text)' } },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10 first:mt-0">
      <h2 className="type-section mb-4">{title}</h2>
      {children}
    </section>
  )
}

function Swatch({ name, value, style }: { name: string; value?: string; style: CSSProperties }) {
  return (
    <div className="rounded-tile bg-surface border-line overflow-hidden border">
      <div className="h-14" style={style} />
      <div className="flex flex-col px-3 py-2">
        <span className="text-[13px] font-extrabold">{name}</span>
        {value ? <span className="text-[12px] font-semibold text-muted">{value}</span> : null}
      </div>
    </div>
  )
}

/** The component test page: every shared component, in both layouts. */
export function KitPage({ variant }: { variant: Variant }) {
  const { t } = useI18n()
  const desk = variant === 'computer'
  const btnSize = desk ? 'lg' : 'md'

  return (
    <main data-testid="kit" className="text-text">
      <Section title="Logo">
        <div className="grid gap-3 desk:grid-cols-2">
          <div className="bg-hero flex items-center justify-around rounded-panel px-5 py-6">
            <Logo tone="onBlue" height={27} />
            <Mark tone="onBlue" width={28} />
          </div>
          <div className="bg-surface border-line flex items-center justify-around rounded-panel border px-5 py-6">
            <Logo tone="onWhite" height={27} />
            <Mark tone="onWhite" width={28} />
          </div>
        </div>
      </Section>

      <Section title="Colours">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BRAND.map((c) => (
            <Swatch key={c.name} name={c.name} value={c.value} style={c.style} />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEME_TOKENS.map((c) => (
            <Swatch key={c.name} name={c.name} style={c.style} />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-2">
          <div className="bg-hero flex h-16 items-center justify-center rounded-tile text-[12px] font-bold text-white">
            --hero
          </div>
          <div className="bg-gold-button text-ink flex h-16 items-center justify-center rounded-tile text-[12px] font-bold">
            --gold-button
          </div>
          <div className="bg-win flex h-16 items-center justify-center rounded-tile text-[12px] font-bold text-white">
            --win
          </div>
        </div>
      </Section>

      <Section title="Type">
        <div className="flex flex-col gap-5">
          <p className="type-big">{t('you_won')}</p>
          <p className="type-title">{t('pick_a_game')}</p>
          <p className="type-section">{t('play_with_friends')}</p>
          <p className="type-button">{t('lock_it_in')}</p>
          <p className="type-body">{t('save_your_name_cards_and_records_and')}</p>
          <p className="type-small text-muted">{t('friends_on_their_phones_scan_the_code')}</p>
        </div>
      </Section>

      <Section title="Buttons">
        <div className="flex flex-col gap-3">
          <MainButton data-testid="kit-main-button" size={btnSize}>
            {t('beat_player', { name: 'Kevin' })}
          </MainButton>
          <div className="flex flex-wrap gap-3">
            <MainButton data-testid="kit-disabled-button" block={false} size={btnSize} disabled>
              {t('lock_it_in')}
            </MainButton>
            <MainButton data-testid="kit-loading-button" block={false} size={btnSize} loading>
              {t('lock_it_in')}
            </MainButton>
          </div>
          <SecondButton size={btnSize}>{t('share_the_link')}</SecondButton>
          <div className="flex flex-wrap items-center gap-2">
            <TextButton>{t('not_now')}</TextButton>
            <TextButton disabled>{t('see_all')}</TextButton>
          </div>
        </div>
      </Section>

      <Section title="Hero panel">
        <HeroPanel glow className="relative h-[250px] p-5">
          <Glass className="h-[30px] rounded-[15px] px-3 text-[13px] font-bold">
            <IconClock size={15} />
            {t('nh_left', { n: 4 })}
          </Glass>
          <h3 className="type-title mt-3">{t('your_turn')}</h3>
          <div className="mt-4 flex items-center gap-2.5">
            <Avatar name="Kevin" size={38} tone="white" />
            <Avatar name="Aline" size={38} tone="gold" turn />
            <IconFlame size={28} className="text-gold" />
          </div>
          <PlayingCard
            code="qh"
            className="absolute top-3 right-5 w-[84px] rotate-[9deg] shadow-[0_11px_22px_rgba(8,8,40,0.34)]"
          />
          <MainButton
            size={desk ? 'lg' : 'md'}
            className="absolute right-4 bottom-4 left-4 max-w-none"
          >
            {t('beat_player', { name: 'Kevin' })}
          </MainButton>
        </HeroPanel>
      </Section>

      <Section title="Cards">
        <div className="flex items-center gap-1.5 overflow-hidden py-2 desk:gap-3">
          <PlayingCard code="ks" className="w-14 -rotate-6 desk:w-20" />
          <PlayingCard code="qh" className="w-16 desk:w-24" />
          <PlayingCard code="7c" className="w-14 rotate-3 desk:w-20" />
          <PlayingCard code="joker" className="w-14 rotate-6 desk:w-20" />
          <CardBack className="w-14 desk:w-20" />
        </div>
      </Section>

      <Section title="Tiles">
        <div className="grid grid-cols-2 gap-3 desk:max-w-[640px]">
          <Tile
            title="Amagande"
            meta={t('n_friends_playing', { n: 3 })}
            media={
              <div className="flex items-center gap-1">
                <PlayingCard code="jc" className="w-11 -rotate-12" />
                <PlayingCard code="joker" className="w-11 rotate-12" />
              </div>
            }
          />
          <Tile
            title="Igisoro"
            tone="deep"
            meta={t('player_is_waiting', { name: 'Aline' })}
            media={<Mark tone="onBlue" width={40} />}
          />
        </div>
      </Section>

      <Section title="Selected">
        <div role="radiogroup" aria-label={t('pick_a_game')}>
          <Selected>{t('play_with_friends')}</Selected>
        </div>
      </Section>

      <Section title="Avatars">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name="Prince" size={58} tone="blue" />
          <Avatar name="Aline" size={58} tone="white" turn />
          <Avatar name="Kevin" size={58} tone="gold" />
          <Avatar name="Eric" size={58} tone="tint" />
          <Avatar name="Aline" size={58} card="qh" turn />
          <Avatar name="Prince" size={38} tone="blue" />
          <Avatar name="Prince" size={28} tone="white" />
          <Avatar name="Prince" size={78} tone="gold" />
        </div>
      </Section>

      <Section title="Language">
        <div className="flex flex-wrap items-center gap-3">
          <LanguageButton />
          <LanguageSwitch />
        </div>
      </Section>

      <Section title="Social">
        <SocialLine />
      </Section>

      {desk ? (
        <Section title="Game bar">
          <div className="bg-surface border-line rounded-tile border px-5 py-2">
            <GameBar game="Amagande" />
          </div>
        </Section>
      ) : null}

      <div className="mt-10 flex justify-end">
        <ThemeSwitch />
      </div>
    </main>
  )
}
