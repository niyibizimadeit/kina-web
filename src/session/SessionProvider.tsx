import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

export interface Player {
  id: string
  nickname: string
  nicknameOwned: boolean
  locale: 'rw' | 'en'
}

const PlayerContext = createContext<Player | null | undefined>(undefined)

/** On a first visit the server creates the guest player and puts an HttpOnly session cookie on this device. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [player, setPlayer] = useState<Player | null>(null)
  const askedRef = useRef(false)

  useEffect(() => {
    if (askedRef.current) return
    askedRef.current = true
    fetch('/api/me')
      .then((res) => (res.ok ? (res.json() as Promise<{ player: Player }>) : null))
      .then((data) => setPlayer(data?.player ?? null))
      .catch(() => setPlayer(null))
  }, [])

  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>
}

export function usePlayer(): Player | null {
  const value = useContext(PlayerContext)
  if (value === undefined) throw new Error('usePlayer must be used inside SessionProvider')
  return value
}
