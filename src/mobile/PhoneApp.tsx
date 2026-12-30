import { useState } from 'react'
import { KitPage } from '../pages/KitPage'
import { Logo, TabBar, type TabKey } from '../ui'
import { LanguageButton } from '../ui/Language'

export default function PhoneApp({ path }: { path: string }) {
  const [tab, setTab] = useState<TabKey>('home')
  return (
    <div data-layout="phone" className="bg-bg text-text mx-auto flex min-h-dvh w-full max-w-[560px] flex-col">
      <header className="flex h-[48px] items-center justify-between px-5 pt-[22px] pb-0">
        <Logo tone="onWhite" height={27} />
        <div className="flex items-center gap-2">
          <LanguageButton />
        </div>
      </header>
      <div className="flex-1 px-5 pt-6 pb-10">
        <KitPage variant="phone" />
      </div>
      <div className="sticky bottom-0 z-10 mt-auto">
        <TabBar active={tab} onNavigate={setTab} />
      </div>
      <span hidden>{path}</span>
    </div>
  )
}
