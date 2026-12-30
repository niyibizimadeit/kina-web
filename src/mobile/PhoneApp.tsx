import { DailyPhone } from './DailyPhone'
import { HomePhone } from './HomePhone'
import { KitScreen } from './KitScreen'

export default function PhoneApp({ path }: { path: string }) {
  if (path === '/kit') return <KitScreen />
  if (path === '/daily') return <DailyPhone />
  return <HomePhone />
}
