import { lazy, Suspense } from 'react'
import { I18nProvider } from './i18n/Provider'
import { SessionProvider } from './session/SessionProvider'
import { useLayout } from './ui/layout'
import { usePathname } from './lib/path'

// Only the design the screen needs is downloaded (instructions.md §16):
// a phone never fetches the desktop chunk, and a computer never fetches the phone one.
const PhoneApp = lazy(() => import('./mobile/PhoneApp'))
const DesktopApp = lazy(() => import('./desktop/DesktopApp'))

export function App() {
  const layout = useLayout()
  const path = usePathname()
  return (
    <SessionProvider>
      <I18nProvider>
      <Suspense fallback={<div className="min-h-dvh bg-bg" />}>
        {layout === 'computer' ? <DesktopApp path={path} /> : <PhoneApp path={path} />}
      </Suspense>
      </I18nProvider>
    </SessionProvider>
  )
}
