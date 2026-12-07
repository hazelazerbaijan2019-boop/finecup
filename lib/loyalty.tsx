'use client'

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'

/* Fine Cup Club: kart serverdə saxlanılır (loyalty/worker.js), telefonda yalnız kart kodu qalır.
   Möhürü işçi /kassa səhifəsində vurur, sayt kartı 4 saniyədən bir yeniləyir. */
export const LOY_API = (process.env.NEXT_PUBLIC_LOYALTY_API || 'https://finecup-loyalty.madatovalakbar.workers.dev').replace(/\/$/, '')
export const LOY_N = 6
const KEY = 'fc_club_id'

export type ClubCard = {
  id: string
  name: string
  tel: string
  stamps: number
  rewards: number
  redeemed: number
  total: number
  at: string
}

export type JoinError = 'invalid' | 'exists' | 'net'

type LoyaltyContext = {
  card: ClubCard | null
  isOpen: boolean
  open: () => void
  close: () => void
  join: (name: string, tel: string) => Promise<JoinError | null>
  forget: () => void
}

const Ctx = createContext<LoyaltyContext>({
  card: null, isOpen: false, open: () => {}, close: () => {}, join: async () => 'net', forget: () => {},
})

const readId = () => { try { return localStorage.getItem(KEY) } catch { return null } }

export function LoyaltyProvider({ children }: { children: ReactNode }) {
  const [card, setCard] = useState<ClubCard | null>(null)
  const [isOpen, setOpen] = useState(false)

  const refresh = useCallback(async () => {
    const id = readId()
    if (!id) return
    try {
      const r = await fetch(`${LOY_API}/api/card/${id}`, { cache: 'no-store' })
      if (r.status === 404) { try { localStorage.removeItem(KEY) } catch {} setCard(null); return }
      if (r.ok) setCard(await r.json())
    } catch {}
  }, [])

  useEffect(() => {
    const onHash = () => { if (/^#(klub|club)$/i.test(location.hash)) setOpen(true) }
    const first = setTimeout(() => { refresh(); onHash() }, 0)
    window.addEventListener('hashchange', onHash)
    return () => { clearTimeout(first); window.removeEventListener('hashchange', onHash) }
  }, [refresh])

  // açıq kart işçinin vurduğu möhürü dərhal göstərsin
  useEffect(() => {
    if (!isOpen) return
    const first = setTimeout(refresh, 0)
    const t = setInterval(() => { if (!document.hidden) refresh() }, 4000)
    return () => { clearTimeout(first); clearInterval(t) }
  }, [isOpen, refresh])

  const join = useCallback(async (name: string, tel: string): Promise<JoinError | null> => {
    try {
      const r = await fetch(`${LOY_API}/api/join`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, tel }),
      })
      const d = await r.json()
      if (!r.ok) return d.error === 'exists' ? 'exists' : d.error === 'invalid' ? 'invalid' : 'net'
      try { localStorage.setItem(KEY, d.id) } catch {}
      setCard(d)
      return null
    } catch { return 'net' }
  }, [])

  const forget = useCallback(() => { try { localStorage.removeItem(KEY) } catch {} setCard(null) }, [])

  return (
    <Ctx.Provider value={{ card, isOpen, open: () => setOpen(true), close: () => setOpen(false), join, forget }}>
      {children}
    </Ctx.Provider>
  )
}

export const useLoyalty = () => useContext(Ctx)

export const cardCode = (id: string) => id.replace(/^FC(\d{4})(\d{4})$/, 'FC $1 $2')
