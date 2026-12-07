'use client'

import { useEffect } from 'react'
import { Stamp, X } from '@phosphor-icons/react'
import { useLoyalty } from '@/lib/loyalty'
import LoyaltyPanel from '@/components/LoyaltyPanel'

export default function LoyaltySheet() {
  const { isOpen, close } = useLoyalty()

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <>
      <div className="cart-overlay" onClick={close} aria-hidden="true" />
      <aside
        className="fixed right-0 top-0 h-full w-full max-w-md z-[60] flex flex-col shadow-2xl"
        style={{ background: 'var(--cream)' }}
        aria-label="Fine Cup Club"
      >
        <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'var(--cream-dark)' }}>
          <div className="flex items-center gap-2" style={{ color: 'var(--espresso)' }}>
            <Stamp size={20} weight="regular" />
            <span className="text-[0.75rem] font-semibold tracking-[0.18em] uppercase">Fine Cup Club</span>
          </div>
          <button onClick={close} className="p-1.5 rounded-full" style={{ color: 'var(--espresso)' }} aria-label="Bağla">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <LoyaltyPanel />
        </div>
      </aside>
    </>
  )
}
