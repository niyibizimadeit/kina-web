import { lazy, Suspense } from 'react'
import { I18nProvider } from './i18n/Provider'
import { SessionProvider } from './session/SessionProvider'
import { useLayout } from './ui/layout'
import { usePathname } from './lib/path'

// Only what the screen needs is downloaded (instructions.md §16):
// a phone never fetches the desktop chunk, a computer never fetches the phone one.
const PhoneApp = lazy(() => import('./mobile/PhoneApp'))
const DesktopApp = lazy(() => import('./desktop/DesktopApp'))
const AdminApp = lazy(() => import('./admin/AdminApp'))

export function App() {
  const layout = useLayout()
  const path = usePathname()
  const isAdmin = path === '/admin' || path.startsWith('/admin/')
  return (
    <SessionProvider>
      <I18nProvider>
        <Suspense fallback={<div className="bg-bg min-h-dvh" />}>
          {isAdmin ? <AdminApp /> : layout === 'computer' ? <DesktopApp path={path} /> : <PhoneApp path={path} />}
        </Suspense>
      </I18nProvider>
    </SessionProvider>
  )
}
