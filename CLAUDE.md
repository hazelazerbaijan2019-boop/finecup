# FineCup — «Qovurma» saytı

Fine Cup Coffee Roasters (Bakı) üçün statik sayt + Fine Cup Club loyallıq API-si, bir Cloudflare Worker-də. Budaq `main`. Köhnə Next.js versiyası yalnız tarixçədədir (commit d5481e4), 2026-12-07-də əvəz olundu.

## İşə salma
- Qurmaq: `node src/build.mjs` → `site/` (351 səhifə: AZ `/`, EN `/en/`, RU `/ru/`)
- Baxmaq: `node tools/serve.mjs 5820` → http://localhost:5820
- Məhsul datası yeniləmək: `_src/raw/prod-*.json` (WooCommerce Store API) → `node tools/prep.mjs` → `src/data/products.json`
- Şəkillər: `node tools/assets.mjs` (fon kəsimi, sirop rəngləri) — `media/p` silinsə yenidən yaradır
- `node_modules` → `~/semt_az/node_modules` simvolik keçiddir (sharp)

## Fine Cup Club (loyallıq)
- Qayda: hər sifariş 1 möhür, 6 möhür → 7-ci sifariş hədiyyəli. Köhnə Next.js saytından köçürülüb (2026-12-07).
- Server: `worker/worker.js` + D1 (`worker/schema.sql`), `wrangler.toml`. Sayt `site/` assets kimi verilir, `/api/*` Worker-ə gedir (eyni domen, CORS lazım deyil).
- Müştəri: `/klub/` səhifəsi (`src/static/assets/js/club.js`, 3 dil), başlıqda möhür nişanı (`#clb`), səbətdə kart qeydi (`#cclub`), WhatsApp mesajına kart kodu (`FC.clubLine`).
- İşçi: `/kassa/` (`src/static/kassa/index.html`): PIN ilə giriş, QR oxuma, möhür, hədiyyə, 15 dəqiqə ərzində geri alma.
- Sirlər: `STAFF_PIN`, `SECRET` (≥32 simvol). Lokalda `.dev.vars`-dadır (commit olunmur).
- Lokal test: `npx wrangler d1 execute finecup-loyalty --local --file worker/schema.sql`, `npx wrangler dev --port 5821 --ip 127.0.0.1`, sonra `node tools/club-test.mjs > _shots.json && tools/shot.sh _shots.json` (6 toxunuş testi).
- İlk deploy-dan əvvəl: `npx wrangler d1 create finecup-loyalty` → id-ni `wrangler.toml`-a yaz, `npx wrangler d1 execute finecup-loyalty --remote --file worker/schema.sql`, iki sirri qoy. Sonra `node src/build.mjs && npx wrangler deploy`.

## Yoxlama
- Ekran şəkli: `node tools/plan.mjs 'ad|/yol|en|hündürlük|scroll|gözləmə' … > _shots.json && tools/shot.sh _shots.json` (bir Chrome, port 9333)
- Mobil: 390×844, 360×740 (RU ən uzun başlıq), 320×640. Üfüqi scroll olmamalıdır, başlıqdakı loqo tək sətirdə qalmalıdır.
- Real klik testləri: `node tools/clicks.mjs > _shots.json && tools/shot.sh _shots.json` (22 test, hamısı keçməlidir)
- Donma ölçüsü: `node tools/perf.mjs > _shots.json && tools/shot.sh _shots.json`

## Dizayn qaydaları
- Konsept: sayt qovurmanı izləyir. Giriş → bərkidilmiş qovurma səhnəsi (5 mərhələ, fon rəngi dənə ilə dəyişir) → 17 qəhvə turşluğa görə → 45 sirop rəfi → yanındakılar → biznes → ünvan.
- Rənglər brendin özündəndir: zeytun `#646C38` (stəkan), qovurma mərhələləri, albalı `#B6262B` yalnız «Səbətə at» düyməsi.
- Şriftlər: Literata (başlıq), Onest (mətn). Düymələr 10px radius.
- Giriş başlığı boş yerə görə ölçülür (`--hl`, konteyner vahidi); paketlər disklə (`--D`) birgə böyüyür — ölçünü dəyişəndə 1900×780, 1440×900, 1366×768 hamısını yoxla.
- GSAP: başlanğıc vəziyyət `gsap.set`, sonra `.to()`; `fromTo(immediateRender:false)` işlətmə.
- Uydurma rəqəm, rəy, bloq yazısı yoxdur. Dad profilləri (`tools/prep.mjs` → `PROF`) orijinal saytın məhsul şəkillərindən oxunub.

## Qərarlar
- Sifariş və biznes forması WhatsApp-a gedir (+994 55 229 55 22), ödəniş/hesab yoxdur.
- Bloq və çay bölməsi qurulmayıb (orijinalda boşdur).
- Stokda olmayan məhsullar «WhatsApp-da soruş» ilə göstərilir.
- Deploy yalnız istifadəçi açıq «deploy et» deyəndə.
