'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Gift, X } from '@phosphor-icons/react'
import { useLoyalty, LOY_N, cardCode } from '@/lib/loyalty'
import { useLang } from '@/lib/lang'

const TX = {
  az: {
    club: 'Fine Cup Club', head: 'Möhür toplayın, hədiyyə qazanın', rule: 'Hər sifariş 1 möhür. 6 möhür toplayın, 7-ci sifarişiniz hədiyyəli olsun.',
    name: 'Adınız', tel: 'Telefon nömrəsi', create: 'Kartı yarat', back: 'Əvvəl qoşulmusunuzsa, eyni ad və nömrəni yazın, kartınız geri qayıdacaq.',
    errInvalid: 'Ad və nömrəni düzgün yazın, məs. 50 123 45 67', errExists: 'Bu nömrə başqa adla qeydiyyatdadır', errNet: 'Bağlantı xətası, yenidən yoxlayın',
    stamps: 'möhür', gifts: 'hədiyyə', orders: 'sifariş', left: (n: number) => `Hədiyyəyə ${n} sifariş qalıb`,
    giftReady: (n: number) => `${n} hədiyyəniz hazırdır — növbəti sifarişdə istifadə edin`,
    how: 'Necə işləyir', s1: 'Səbətdən WhatsApp ilə sifariş verin — kart kodunuz mesaja özü əlavə olunur.',
    s2: 'Mağazada alırsınızsa, QR-ı işçiyə göstərin.', s3: 'Sifariş təsdiqlənəndə işçi möhür vurur, kartınız dərhal yenilənir.',
    qrHint: 'Böyütmək üçün QR-a toxunun', forget: 'Bu cihazdan çıx', close: 'Bağla',
  },
  en: {
    club: 'Fine Cup Club', head: 'Collect stamps, earn a gift', rule: 'Every order earns 1 stamp. Collect 6 and your 7th order comes with a gift.',
    name: 'Your name', tel: 'Phone number', create: 'Create my card', back: 'Joined before? Enter the same name and number to get your card back.',
    errInvalid: 'Enter a valid name and number, e.g. 50 123 45 67', errExists: 'This number is registered under another name', errNet: 'Connection error, please try again',
    stamps: 'stamps', gifts: 'gifts', orders: 'orders', left: (n: number) => `${n} more ${n === 1 ? 'order' : 'orders'} to your gift`,
    giftReady: (n: number) => `${n} ${n === 1 ? 'gift is' : 'gifts are'} ready — use it on your next order`,
    how: 'How it works', s1: 'Order on WhatsApp from your cart — your card code is added to the message.',
    s2: 'Buying in store? Show this QR to our staff.', s3: 'When the order is confirmed we stamp your card and it updates right away.',
    qrHint: 'Tap the QR to enlarge', forget: 'Sign out on this device', close: 'Close',
  },
  ru: {
    club: 'Fine Cup Club', head: 'Собирайте штампы — получайте подарок', rule: 'Каждый заказ — 1 штамп. Соберите 6, и 7-й заказ будет с подарком.',
    name: 'Ваше имя', tel: 'Номер телефона', create: 'Создать карту', back: 'Уже участвуете? Введите то же имя и номер — карта вернётся.',
    errInvalid: 'Введите имя и номер, напр. 50 123 45 67', errExists: 'Этот номер зарегистрирован на другое имя', errNet: 'Ошибка соединения, попробуйте снова',
    stamps: 'штампы', gifts: 'подарки', orders: 'заказы', left: (n: number) => `До подарка: ${n} заказ(а)`,
    giftReady: (n: number) => `Подарков готово: ${n} — используйте в следующем заказе`,
    how: 'Как это работает', s1: 'Оформите заказ в WhatsApp из корзины — код карты добавится в сообщение.',
    s2: 'Покупаете в магазине? Покажите QR сотруднику.', s3: 'После подтверждения заказа мы ставим штамп, карта сразу обновится.',
    qrHint: 'Нажмите на QR, чтобы увеличить', forget: 'Выйти на этом устройстве', close: 'Закрыть',
  },
}

/* qrcode-generator yalnız kart açılanda yüklənir */
type QrLib = (t: number, e: string) => { addData: (d: string) => void; make: () => void; createSvgTag: (o: { cellSize: number; margin: number; scalable: boolean }) => string }
let qrLoad: Promise<QrLib | null> | null = null
const loadQr = () => qrLoad ??= new Promise(res => {
  const w = window as unknown as { qrcode?: QrLib }
  if (w.qrcode) return res(w.qrcode)
  const s = document.createElement('script')
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'
  s.onload = () => res(w.qrcode ?? null)
  s.onerror = () => { qrLoad = null; res(null) }
  document.head.appendChild(s)
})

function Qr({ value, className }: { value: string; className?: string }) {
  const [svg, setSvg] = useState('')
  useEffect(() => {
    let live = true
    loadQr().then(q => {
      if (!q || !live) return
      const qr = q(0, 'M'); qr.addData(value); qr.make()
      setSvg(qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }))
    })
    return () => { live = false }
  }, [value])
  return <div className={className} aria-label={value} dangerouslySetInnerHTML={{ __html: svg }} />
}

export default function LoyaltyPanel() {
  const { card, join, forget } = useLoyalty()
  const { lang } = useLang()
  const t = TX[lang]
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [big, setBig] = useState(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const telRef = useRef<HTMLInputElement>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setErr(''); setBusy(true)
    const r = await join(nameRef.current?.value ?? '', telRef.current?.value ?? '')
    setBusy(false)
    if (r) setErr(r === 'invalid' ? t.errInvalid : r === 'exists' ? t.errExists : t.errNet)
  }

  const stamps = card?.stamps ?? 0
  const qrValue = card ? `FINECUP:${card.id}` : ''

  return (
    <div className="space-y-5">
      {/* möhür kartı */}
      <div className="p-5 sm:p-6" style={{ background: 'var(--espresso)', color: 'var(--cream)' }}>
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[0.6rem] tracking-[0.28em] uppercase" style={{ color: 'var(--tan)' }}>{t.club}</p>
            <p className="font-serif text-[1.7rem] leading-tight mt-1 break-words">{card ? card.name : t.head}</p>
            {card && <p className="text-[0.75rem] mt-1 tabular-nums" style={{ color: 'rgba(243,237,216,0.6)' }}>{cardCode(card.id)} · {card.tel}</p>}
          </div>
          <span className="font-serif text-[1.9rem] leading-none flex-shrink-0" style={{ color: 'var(--tan)', fontVariantNumeric: 'lining-nums tabular-nums' }}>{stamps}/{LOY_N}</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mt-5" aria-hidden="true">
          {Array.from({ length: LOY_N }, (_, k) => (
            <span
              key={k}
              className="aspect-square rounded-full grid place-items-center text-[0.7rem] tabular-nums transition-colors duration-500"
              style={k < stamps
                ? { background: 'var(--olive-light)', color: 'var(--espresso)' }
                : { boxShadow: 'inset 0 0 0 1px rgba(243,237,216,0.25)', color: 'rgba(243,237,216,0.35)' }}
            >{k + 1}</span>
          ))}
          <span className="aspect-square rounded-full grid place-items-center" style={{ boxShadow: 'inset 0 0 0 1px var(--tan)', color: 'var(--tan)' }}>
            <Gift size={15} />
          </span>
        </div>
        <p className="text-[0.78rem] leading-relaxed mt-4" style={{ color: 'rgba(243,237,216,0.7)' }}>
          {card ? (card.rewards ? t.giftReady(card.rewards) : t.left(LOY_N - stamps)) : t.rule}
        </p>
      </div>

      {card ? (
        <>
          {card.rewards > 0 && (
            <div className="flex items-center gap-3 px-4 py-3" style={{ background: 'var(--olive)', color: 'var(--cream)' }}>
              <Gift size={20} weight="fill" />
              <span className="text-sm font-medium">{t.giftReady(card.rewards)}</span>
            </div>
          )}
          <button
            onClick={() => setBig(true)}
            className="w-full flex flex-col items-center gap-3 p-5 border"
            style={{ borderColor: 'var(--cream-dark)', background: '#fff' }}
          >
            <Qr value={qrValue} className="w-44 h-44 sm:w-52 sm:h-52 [&_svg]:w-full [&_svg]:h-full" />
            <span className="text-[0.75rem] font-semibold tracking-[0.14em] tabular-nums" style={{ color: 'var(--espresso)' }}>{cardCode(card.id)}</span>
            <span className="text-[0.7rem]" style={{ color: 'var(--stone)' }}>{t.qrHint}</span>
          </button>
          <div className="grid grid-cols-3 text-center border-y py-3" style={{ borderColor: 'var(--cream-dark)' }}>
            {[[card.total, t.orders], [card.rewards, t.gifts], [card.redeemed, '✓ ' + t.gifts]].map(([v, l], i) => (
              <div key={i}>
                <p className="font-serif text-2xl" style={{ color: 'var(--espresso)', fontVariantNumeric: 'lining-nums tabular-nums' }}>{v}</p>
                <p className="text-[0.65rem] tracking-wide uppercase" style={{ color: 'var(--stone)' }}>{l}</p>
              </div>
            ))}
          </div>
          <div>
            <p className="text-[0.65rem] tracking-[0.22em] uppercase font-semibold mb-3" style={{ color: 'var(--olive)' }}>{t.how}</p>
            <ol className="space-y-2.5">
              {[t.s1, t.s2, t.s3].map((s, i) => (
                <li key={i} className="flex gap-3 text-[0.82rem] leading-relaxed" style={{ color: 'var(--espresso)' }}>
                  <span className="font-serif text-lg leading-none mt-0.5" style={{ color: 'var(--olive)', fontVariantNumeric: 'lining-nums' }}>{i + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
          <button onClick={forget} className="text-[0.75rem] underline" style={{ color: 'var(--stone)' }}>{t.forget}</button>
        </>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <label className="block">
            <span className="text-[0.65rem] tracking-[0.2em] uppercase font-semibold" style={{ color: 'var(--stone)' }}>{t.name}</span>
            <input ref={nameRef} maxLength={30} autoComplete="given-name" required
              className="mt-1.5 w-full h-12 px-4 text-base border outline-none focus:border-[var(--olive)]"
              style={{ borderColor: 'var(--cream-dark)', background: '#fff', color: 'var(--espresso)' }} />
          </label>
          <label className="block">
            <span className="text-[0.65rem] tracking-[0.2em] uppercase font-semibold" style={{ color: 'var(--stone)' }}>{t.tel}</span>
            <div className="mt-1.5 flex items-center h-12 border focus-within:border-[var(--olive)]" style={{ borderColor: 'var(--cream-dark)', background: '#fff' }}>
              <span className="pl-4 pr-2 text-base" style={{ color: 'var(--stone)' }}>+994</span>
              <input ref={telRef} type="tel" inputMode="numeric" maxLength={14} autoComplete="tel-national" placeholder="50 123 45 67" required
                className="flex-1 min-w-0 h-full pr-4 text-base outline-none bg-transparent" style={{ color: 'var(--espresso)' }} />
            </div>
          </label>
          {err && <p role="alert" className="text-[0.8rem]" style={{ color: '#a3402b' }}>{err}</p>}
          <button disabled={busy} className="w-full h-12 text-sm font-medium tracking-wide disabled:opacity-60" style={{ background: 'var(--espresso)', color: 'var(--cream)' }}>
            {t.create}
          </button>
          <p className="text-[0.72rem] leading-relaxed" style={{ color: 'var(--stone)' }}>{t.back}</p>
        </form>
      )}

      {big && card && (
        <div className="fixed inset-0 z-[80] flex flex-col items-center justify-center gap-5 p-6" style={{ background: '#fff' }} onClick={() => setBig(false)} role="dialog" aria-label="QR">
          <Qr value={qrValue} className="w-[min(82vw,420px)] aspect-square [&_svg]:w-full [&_svg]:h-full" />
          <p className="text-lg font-semibold tracking-[0.12em] tabular-nums" style={{ color: 'var(--espresso)' }}>{cardCode(card.id)}</p>
          <p className="font-serif text-2xl" style={{ color: 'var(--espresso)', fontVariantNumeric: 'lining-nums' }}>{card.name} · {stamps}/{LOY_N}</p>
          <button className="mt-2 inline-flex items-center gap-2 px-5 h-11 border text-sm" style={{ borderColor: 'var(--cream-dark)', color: 'var(--espresso)' }}>
            <X size={16} /> {t.close}
          </button>
        </div>
      )}
    </div>
  )
}
