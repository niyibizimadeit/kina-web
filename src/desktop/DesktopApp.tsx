import { DailyDesktop } from './DailyDesktop'
import { HomeDesktop } from './HomeDesktop'
import { KitScreen } from './KitScreen'

export default function DesktopApp({ path }: { path: string }) {
  if (path === '/kit') return <KitScreen />
  if (path === '/daily') return <DailyDesktop />
  return <HomeDesktop />
}
