import type { Metadata } from 'next'
import LoyaltyPanel from '@/components/LoyaltyPanel'

export const metadata: Metadata = {
  title: 'Fine Cup Club',
  description: 'Hər sifariş 1 möhür. 6 möhür toplayın, 7-ci sifarişiniz hədiyyəli olsun.',
}

export default function ClubPage() {
  return (
    <main className="max-w-md mx-auto px-5 sm:px-8 pt-8 pb-20">
      <p className="text-[0.62rem] tracking-[0.28em] uppercase mb-2" style={{ color: 'var(--olive)' }}>Loyallıq</p>
      <h1 className="font-serif text-4xl sm:text-5xl leading-none mb-6" style={{ color: 'var(--espresso)' }}>Fine Cup Club</h1>
      <LoyaltyPanel />
    </main>
  )
}
