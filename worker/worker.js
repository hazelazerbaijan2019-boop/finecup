/* Fine Cup Club loyallıq API-si (Cloudflare Worker + D1).
   Sayt eyni Worker-dədir (wrangler.toml); müştəri saytda kart yaradır və öz kartını oxuyur. İşçi /kassa səhifəsində PIN ilə girir,
   QR-ı oxudub və ya WhatsApp sifarişindəki kart kodu ilə tapıb möhür vurur.
   Qayda: hər sifariş 1 möhür, 6 möhür → 7-ci sifarişdə hədiyyə. */
const LOY_N = 6;
/* sayt başqa domendədir (finecup.az, Vercel önizləmələri, lokal): müştəri sorğularına CORS icazəsi */
const ORIGIN_OK = o => /^https:\/\/(www\.)?finecup\.az$|^https:\/\/[\w-]+\.vercel\.app$|^https:\/\/[\w-]+\.madatovalakbar\.workers\.dev$|^https:\/\/finecup\.mehsul-agent\.workers\.dev$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o || '');
let CORS = {};
const json = (d, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...CORS } });
const now = () => new Date().toISOString();
const pub = c => c && { id: c.id, name: c.name, tel: '•••' + String(c.tel).slice(-4), stamps: c.stamps, rewards: c.rewards, redeemed: c.redeemed, total: c.total, at: c.updated_at };
const staffView = c => c && { ...pub(c), tel: '+994 ' + c.tel.replace(/(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4'), created: c.created_at };
const enc = new TextEncoder();
async function hmac(secret, msg) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, enc.encode(msg)))].map(b => b.toString(16).padStart(2, '0')).join('');
}
async function token(env, exp) { return exp + '.' + await hmac(env.SECRET, 'staff:' + exp); }
async function staffOk(env, req) {
  const t = (req.headers.get('authorization') || '').replace(/^Bearer /, ''), [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return sig === await hmac(env.SECRET, 'staff:' + exp);
}
const newId = () => { const a = new Uint32Array(2); crypto.getRandomValues(a); return 'FC' + String(a[0] % 1e8).padStart(8, '0'); };
const card = (env, id) => env.DB.prepare('select * from cards where id = ?').bind(id).first();
const normTel = v => { let d = String(v || '').replace(/\D/g, ''); if (d.length > 9 && d.startsWith('994')) d = d.slice(3); if (d.length === 10 && d.startsWith('0')) d = d.slice(1); return d; };
const normName = v => String(v || '').trim().replace(/\s+/g, ' ').slice(0, 30);

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname;
    if (!p.startsWith('/api/')) return env.ASSETS.fetch(req);
    const o = req.headers.get('origin');
    CORS = ORIGIN_OK(o) && !p.startsWith('/api/staff/') ? { 'access-control-allow-origin': o, 'access-control-allow-methods': 'GET, POST', 'access-control-allow-headers': 'content-type', vary: 'origin' } : {};
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    try {
      const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};

      /* müştəri: kart yarat (eyni nömrə + eyni ad → mövcud kart qaytarılır) */
      if (p === '/api/join' && req.method === 'POST') {
        const name = normName(body.name), tel = normTel(body.tel);
        if (name.length < 2 || !/^\d{9}$/.test(tel)) return json({ error: 'invalid' }, 400);
        const ex = await env.DB.prepare('select * from cards where tel = ?').bind(tel).first();
        if (ex) return ex.name.toLocaleLowerCase('az') === name.toLocaleLowerCase('az') ? json(pub(ex)) : json({ error: 'exists' }, 409);
        let id; for (let i = 0; i < 5; i++) { id = newId(); if (!(await card(env, id))) break; }
        const t = now();
        await env.DB.batch([
          env.DB.prepare('insert into cards (id, name, tel, created_at, updated_at) values (?, ?, ?, ?, ?)').bind(id, name, tel, t, t),
          env.DB.prepare('insert into events (card_id, kind, n, at) values (?, ?, 0, ?)').bind(id, 'join', t)]);
        return json(pub(await card(env, id)));
      }
      /* müştəri: öz kartını oxuyur (ID QR-dakı uzun koddur) */
      const m = p.match(/^\/api\/card\/(FC\d{8})$/);
      if (m && req.method === 'GET') { const c = await card(env, m[1]); return c ? json(pub(c)) : json({ error: 'notfound' }, 404); }

      /* kassir: PIN ilə giriş, 12 saatlıq açar; 5 səhv cəhddən sonra 10 dəqiqə blok */
      if (p === '/api/staff/login' && req.method === 'POST') {
        const ip = req.headers.get('cf-connecting-ip') || 'x', f = await env.DB.prepare('select * from pin_fail where ip = ?').bind(ip).first();
        if (f && f.until > Date.now()) return json({ error: 'locked', wait: Math.ceil((f.until - Date.now()) / 60000) }, 429);
        if (String(body.pin || '') !== env.STAFF_PIN) {
          const n = f && f.until <= Date.now() && f.n >= 5 ? 1 : ((f && f.n) || 0) + 1;
          await env.DB.prepare('insert into pin_fail (ip, n, until) values (?, ?, ?) on conflict(ip) do update set n = excluded.n, until = excluded.until').bind(ip, n, n >= 5 ? Date.now() + 600000 : 0).run();
          return json({ error: 'pin' }, 401);
        }
        if (f) await env.DB.prepare('delete from pin_fail where ip = ?').bind(ip).run();
        return json({ token: await token(env, Date.now() + 12 * 3600e3) });
      }
      if (p.startsWith('/api/staff/') && !(await staffOk(env, req))) return json({ error: 'auth' }, 401);

      if (p === '/api/staff/card' && req.method === 'GET') {
        const q = String(url.searchParams.get('q') || '').trim(); let c = null;
        const code = q.replace(/^FINECUP:/i, '').replace(/\s/g, '').toUpperCase();
        if (/^FC\d{8}$/.test(code)) c = await card(env, code);
        else if (/^\d{8}$/.test(code)) c = await card(env, 'FC' + code);
        else { const t = normTel(q); if (/^\d{9}$/.test(t)) c = await env.DB.prepare('select * from cards where tel = ?').bind(t).first(); }
        if (!c) return json({ error: 'notfound' }, 404);
        const ev = (await env.DB.prepare('select kind, n, at from events where card_id = ? order by id desc limit 8').bind(c.id).all()).results;
        return json({ ...staffView(c), events: ev });
      }
      /* möhür: n sifariş (adətən 1, ən çox 5); hər 6 möhür avtomatik 1 hədiyyəyə çevrilir */
      if (p === '/api/staff/stamp' && req.method === 'POST') {
        const n = Math.max(1, Math.min(5, parseInt(body.n, 10) || 1)), c = await card(env, String(body.id || ''));
        if (!c) return json({ error: 'notfound' }, 404);
        const s = c.stamps + n, t = now();
        await env.DB.batch([
          env.DB.prepare('update cards set stamps = ?, rewards = rewards + ?, total = total + ?, updated_at = ? where id = ?').bind(s % LOY_N, Math.floor(s / LOY_N), n, t, c.id),
          env.DB.prepare('insert into events (card_id, kind, n, at) values (?, ?, ?, ?)').bind(c.id, 'stamp', n, t)]);
        return json({ ...staffView(await card(env, c.id)), earned: Math.floor(s / LOY_N) });
      }
      if (p === '/api/staff/redeem' && req.method === 'POST') {
        const c = await card(env, String(body.id || ''));
        if (!c) return json({ error: 'notfound' }, 404);
        if (c.rewards < 1) return json({ error: 'nogift' }, 409);
        const t = now();
        await env.DB.batch([
          env.DB.prepare('update cards set rewards = rewards - 1, redeemed = redeemed + 1, updated_at = ? where id = ? and rewards > 0').bind(t, c.id),
          env.DB.prepare('insert into events (card_id, kind, n, at) values (?, ?, 1, ?)').bind(c.id, 'redeem', t)]);
        return json(staffView(await card(env, c.id)));
      }
      /* son möhürü geri al (səhvən vurulubsa) */
      if (p === '/api/staff/undo' && req.method === 'POST') {
        const c = await card(env, String(body.id || ''));
        if (!c) return json({ error: 'notfound' }, 404);
        const last = await env.DB.prepare("select * from events where card_id = ? and kind = 'stamp' order by id desc limit 1").bind(c.id).first();
        if (!last || Date.now() - Date.parse(last.at) > 15 * 60e3) return json({ error: 'toolate' }, 409);
        const tot = c.stamps + c.rewards * LOY_N - last.n;
        if (tot < 0) return json({ error: 'used' }, 409);
        const t = now();
        await env.DB.batch([
          env.DB.prepare('update cards set stamps = ?, rewards = ?, total = total - ?, updated_at = ? where id = ?').bind(tot % LOY_N, Math.floor(tot / LOY_N), last.n, t, c.id),
          env.DB.prepare('delete from events where id = ?').bind(last.id),
          env.DB.prepare('insert into events (card_id, kind, n, at) values (?, ?, ?, ?)').bind(c.id, 'undo', last.n, t)]);
        return json(staffView(await card(env, c.id)));
      }
      if (p === '/api/staff/today' && req.method === 'GET') {
        const since = new Date(Date.now() - 24 * 3600e3).toISOString();
        const r = (await env.DB.prepare("select e.kind, e.n, e.at, c.name, c.id from events e join cards c on c.id = e.card_id where e.at > ? and e.kind in ('stamp','redeem','undo') order by e.id desc limit 40").bind(since).all()).results;
        const cnt = await env.DB.prepare('select count(*) as n from cards').first();
        return json({ events: r, cards: cnt.n });
      }
      return json({ error: 'notfound' }, 404);
    } catch (e) { return json({ error: 'server' }, 500); }
  }
};
