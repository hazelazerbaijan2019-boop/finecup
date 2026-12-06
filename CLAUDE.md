# FineCup — «Qovurma» saytı

Fine Cup Coffee Roasters (Bakı) üçün statik sayt. Köhnə Next.js versiyası `main` budağındadır; yeni sayt `v2-qovurma` budağında.

## İşə salma
- Qurmaq: `node src/build.mjs` → `site/` (351 səhifə: AZ `/`, EN `/en/`, RU `/ru/`)
- Baxmaq: `node tools/serve.mjs 5820` → http://localhost:5820
- Məhsul datası yeniləmək: `_src/raw/prod-*.json` (WooCommerce Store API) → `node tools/prep.mjs` → `src/data/products.json`
- Şəkillər: `node tools/assets.mjs` (fon kəsimi, sirop rəngləri) — `media/p` silinsə yenidən yaradır
- `node_modules` → `~/semt_az/node_modules` simvolik keçiddir (sharp)

## Yoxlama
- Ekran şəkli: `node tools/plan.mjs 'ad|/yol|en|hündürlük|scroll|gözləmə' … > _shots.json && tools/shot.sh _shots.json` (bir Chrome, port 9333)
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
