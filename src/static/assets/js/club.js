/* Fine Cup Club: kart serverdədir (worker/worker.js, eyni domen /api), telefonda yalnız kart kodu qalır.
   Hər sifariş 1 möhür, 6 möhür → 7-ci sifariş hədiyyəli. Möhürü işçi /kassa/ səhifəsində vurur. */
(function () {
  var FC = window.FC, $ = FC.$, d = document, N = 6, KEY = 'fc_club_id';
  var TX = {
    az: { head: 'Möhür toplayın, hədiyyə qazanın', rule: 'Hər sifariş 1 möhür. 6 möhür toplayın, 7-ci sifarişiniz hədiyyəli olsun.',
      name: 'Adınız', tel: 'Telefon nömrəsi', create: 'Kartı yarat', back: 'Əvvəl qoşulmusunuzsa, eyni ad və nömrəni yazın — kartınız geri qayıdacaq.',
      errInvalid: 'Ad və nömrəni düzgün yazın, məs. 50 123 45 67', errExists: 'Bu nömrə başqa adla qeydiyyatdadır', errNet: 'Bağlantı xətası, yenidən yoxlayın',
      orders: 'sifariş', gifts: 'hədiyyə', used: 'alınıb', left: function (n) { return 'Hədiyyəyə ' + n + ' sifariş qalıb' },
      ready: function (n) { return n + ' hədiyyəniz hazırdır — növbəti sifarişdə istifadə edin' },
      how: 'Necə işləyir', s: ['Səbətdən WhatsApp ilə sifariş verin — kart kodunuz mesaja özü əlavə olunur.', 'Mağazada alırsınızsa, QR-ı işçiyə göstərin.', 'Sifariş təsdiqlənəndə işçi möhür vurur, kartınız dərhal yenilənir.'],
      qr: 'Böyütmək üçün QR-a toxunun', forget: 'Bu cihazdan çıx', close: 'Bağla', cartOn: 'Fine Cup Club kartınız sifarişə əlavə olunacaq', cartJoin: 'Fine Cup Club-a qoşulun — hər sifariş 1 möhür, 7-ci sifariş hədiyyəli', msg: 'Fine Cup Club kartı' },
    en: { head: 'Collect stamps, earn a gift', rule: 'Every order earns 1 stamp. Collect 6 and your 7th order comes with a gift.',
      name: 'Your name', tel: 'Phone number', create: 'Create my card', back: 'Joined before? Enter the same name and number to get your card back.',
      errInvalid: 'Enter a valid name and number, e.g. 50 123 45 67', errExists: 'This number is registered under another name', errNet: 'Connection error, please try again',
      orders: 'orders', gifts: 'gifts', used: 'used', left: function (n) { return n + ' more ' + (n === 1 ? 'order' : 'orders') + ' to your gift' },
      ready: function (n) { return n + (n === 1 ? ' gift is' : ' gifts are') + ' ready — use it on your next order' },
      how: 'How it works', s: ['Order on WhatsApp from your cart — your card code is added to the message.', 'Buying in store? Show this QR to our staff.', 'When the order is confirmed we stamp your card and it updates right away.'],
      qr: 'Tap the QR to enlarge', forget: 'Sign out on this device', close: 'Close', cartOn: 'Your Fine Cup Club card will be added to the order', cartJoin: 'Join Fine Cup Club — 1 stamp per order, 7th order with a gift', msg: 'Fine Cup Club card' },
    ru: { head: 'Собирайте штампы — получайте подарок', rule: 'Каждый заказ — 1 штамп. Соберите 6, и 7-й заказ будет с подарком.',
      name: 'Ваше имя', tel: 'Номер телефона', create: 'Создать карту', back: 'Уже участвуете? Введите то же имя и номер — карта вернётся.',
      errInvalid: 'Введите имя и номер, напр. 50 123 45 67', errExists: 'Этот номер зарегистрирован на другое имя', errNet: 'Ошибка соединения, попробуйте снова',
      orders: 'заказы', gifts: 'подарки', used: 'получено', left: function (n) { return 'До подарка: ' + n + ' заказ(а)' },
      ready: function (n) { return 'Подарков готово: ' + n + ' — используйте в следующем заказе' },
      how: 'Как это работает', s: ['Оформите заказ в WhatsApp из корзины — код карты добавится в сообщение.', 'Покупаете в магазине? Покажите QR сотруднику.', 'После подтверждения заказа мы ставим штамп, карта сразу обновится.'],
      qr: 'Нажмите на QR, чтобы увеличить', forget: 'Выйти на этом устройстве', close: 'Закрыть', cartOn: 'Карта Fine Cup Club будет добавлена к заказу', cartJoin: 'Вступите в Fine Cup Club — 1 штамп за заказ, 7-й заказ с подарком', msg: 'Карта Fine Cup Club' }
  };
  var t = TX[FC.lang] || TX.az, card = null;
  var readId = function () { try { return localStorage.getItem(KEY) } catch (e) { return null } };
  var code = FC.clubCode = function (id) { return String(id).replace(/^FC(\d{4})(\d{4})$/, 'FC $1 $2') };
  var el = function (tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e };
  var gift = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';

  /* səbətdəki WhatsApp mesajına kart sətri (shop.js çağırır) */
  FC.clubLine = function () { return card ? t.msg + ': ' + code(card.id) + ' (' + card.name + ')' : '' };

  function badge() { var b = $('#clb'); if (!b) return; b.hidden = !card; if (card) b.textContent = card.rewards ? '★' : card.stamps + '/' + N }
  function refresh() {
    var id = readId(); if (!id) { card = null; return Promise.resolve(render()) }
    return fetch('/api/card/' + encodeURIComponent(id), { cache: 'no-store' }).then(function (r) {
      if (r.status === 404) { try { localStorage.removeItem(KEY) } catch (e) { } card = null; return }
      if (r.ok) return r.json().then(function (c) { card = c });
    }).catch(function () { }).then(render);
  }

  /* QR kitabxanası yalnız kart görünəndə yüklənir */
  var qrP = null;
  function qrSvg(v) {
    qrP = qrP || new Promise(function (res) { if (window.qrcode) return res(window.qrcode); var s = el('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js'; s.onload = function () { res(window.qrcode || null) }; s.onerror = function () { qrP = null; res(null) }; d.head.appendChild(s) });
    return qrP.then(function (q) { if (!q) return ''; var x = q(0, 'M'); x.addData(v); x.make(); return x.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) });
  }

  var root = $('#club'), lastKey = '';
  function render() {
    badge();
    var cn = $('#cclub');
    if (cn) { cn.innerHTML = ''; if (card) cn.appendChild(el('p', 'club-note', t.cartOn + ' · ' + code(card.id) + ' · ' + card.stamps + '/' + N)); else { var a = el('a', 'club-join', t.cartJoin); a.href = FC.base + '/klub/'; cn.appendChild(a) } }
    if (!root) return;
    var key = JSON.stringify(card); if (key === lastKey) return; lastKey = key;
    var st = card ? card.stamps : 0;
    root.innerHTML = '';
    var c = el('div', 'club-card');
    var top = el('div', 'cc-top'), l = el('div');
    l.appendChild(el('p', 'kick', 'Fine Cup Club')); l.appendChild(el('p', 'cc-name', card ? card.name : t.head));
    if (card) l.appendChild(el('p', 'cc-code', code(card.id) + ' · ' + card.tel));
    top.appendChild(l); top.appendChild(el('span', 'cc-n', st + '/' + N)); c.appendChild(top);
    var row = el('div', 'cc-row'); row.setAttribute('aria-label', st + '/' + N);
    for (var k = 0; k < N; k++) row.appendChild(el('span', k < st ? 'on' : '', String(k + 1)));
    var g = el('span', 'gift'); g.innerHTML = gift; row.appendChild(g); c.appendChild(row);
    c.appendChild(el('p', 'cc-rule', card ? (card.rewards ? t.ready(card.rewards) : t.left(N - st)) : t.rule));
    root.appendChild(c);
    if (card) {
      if (card.rewards) { var rb = el('div', 'club-gift'); rb.innerHTML = gift; rb.appendChild(el('span', '', t.ready(card.rewards))); root.appendChild(rb) }
      var qb = el('button', 'club-qr'); qb.type = 'button'; var qi = el('div', 'qr'); qb.appendChild(qi); qb.appendChild(el('b', '', code(card.id))); qb.appendChild(el('span', '', t.qr)); root.appendChild(qb);
      var v = 'FINECUP:' + card.id; qrSvg(v).then(function (s) { qi.innerHTML = s });
      qb.addEventListener('click', function () { big(v) });
      var stats = el('div', 'club-stats');
      [[card.total, t.orders], [card.rewards, t.gifts], [card.redeemed, t.used]].forEach(function (x) { var s = el('div'); s.appendChild(el('b', '', String(x[0]))); s.appendChild(el('span', '', x[1])); stats.appendChild(s) });
      root.appendChild(stats);
      var how = el('div', 'club-how'); how.appendChild(el('p', 'kick', t.how)); var ol = el('ol'); t.s.forEach(function (x) { ol.appendChild(el('li', '', x)) }); how.appendChild(ol); root.appendChild(how);
      var f = el('button', 'club-out', t.forget); f.type = 'button'; f.addEventListener('click', function () { try { localStorage.removeItem(KEY) } catch (e) { } card = null; render() }); root.appendChild(f);
    } else root.appendChild(form());
  }

  function form() {
    var f = el('form', 'club-f');
    f.innerHTML = '<label><span></span><input name="n" maxlength="30" autocomplete="given-name" required></label><label><span></span><div class="tel"><i>+994</i><input name="t" type="tel" inputmode="numeric" maxlength="14" autocomplete="tel-national" placeholder="50 123 45 67" required></div></label><p class="err" role="alert" hidden></p><button class="btn btn-ink" type="submit"></button><p class="fine"></p>';
    var sp = f.querySelectorAll('label > span'); sp[0].textContent = t.name; sp[1].textContent = t.tel;
    $('button', f).textContent = t.create; $('.fine', f).textContent = t.back;
    f.addEventListener('submit', function (e) {
      e.preventDefault(); var b = $('button', f), er = $('.err', f); b.disabled = true; er.hidden = true;
      fetch('/api/join', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: f.n.value, tel: f.t.value }) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j } }) })
        .then(function (x) {
          if (!x.ok) throw x.j.error === 'exists' ? t.errExists : x.j.error === 'invalid' ? t.errInvalid : t.errNet;
          try { localStorage.setItem(KEY, x.j.id) } catch (e) { } card = x.j; render();
        })
        .catch(function (m) { er.textContent = typeof m === 'string' ? m : t.errNet; er.hidden = false; b.disabled = false });
    });
    return f;
  }

  function big(v) {
    var o = el('div', 'club-big'); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'QR');
    var q = el('div', 'qr'); o.appendChild(q); o.appendChild(el('b', '', code(card.id))); o.appendChild(el('p', '', card.name + ' · ' + card.stamps + '/' + N));
    var x = el('button', 'btn btn-line', t.close); x.type = 'button'; o.appendChild(x);
    qrSvg(v).then(function (s) { q.innerHTML = s });
    var shut = function () { o.remove(); d.removeEventListener('keydown', esc) }, esc = function (e) { if (e.key === 'Escape') shut() };
    o.addEventListener('click', shut); d.addEventListener('keydown', esc); d.body.appendChild(o); x.focus();
  }

  refresh();
  /* klub səhifəsi açıqdırsa işçinin vurduğu möhür 4 saniyədə görünsün */
  if (root) setInterval(function () { if (!d.hidden && readId()) refresh() }, 4000);
})();
