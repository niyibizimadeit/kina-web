import { useState } from 'react'
import { KitPage } from '../pages/KitPage'
import { SideBar, ThemeSwitch, type TabKey } from '../ui'

export default function DesktopApp({ path }: { path: string }) {
  const [tab, setTab] = useState<TabKey>('home')
  return (
    <div data-layout="computer" className="bg-bg text-text flex min-h-dvh">
      <div className="sticky top-0 h-dvh shrink-0">
        <SideBar active={tab} onNavigate={setTab} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1120px] px-10 py-8">
          <div className="mb-6 flex items-center justify-end">
            <ThemeSwitch />
          </div>
          <KitPage variant="computer" />
          <span hidden>{path}</span>
        </div>
      </div>
    </div>
  )
}
