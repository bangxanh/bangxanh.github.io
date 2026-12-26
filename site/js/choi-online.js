/* Bảng Xanh – nối tới phòng online; Cờ ca-rô, Ô ăn quan (2 bạn hoặc với máy); Đúng hay sai 60 giây. Các trò theo câu hỏi ở tran-dau.js.
   Phòng nằm trên máy chủ (worker/may-chu/phong.js), vào bằng mã 6 số. Không có ô nhắn tin, chỉ gửi biểu cảm có sẵn. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, fmt = U.fmt, K = App.KhuTro, L = window.LuatCo;
  var BC = ['👏', '😄', '🤔', '😮', '💪', '🎉'], CHU = ['A', 'B', 'C', 'D'];

  /* ---------- Nối tới phòng ---------- */
  function goc() { return String(((window.BX_CONFIG || {}).taiKhoan || {}).endpoint || '').replace(/\/+$/, ''); }
  function coMang() { return /^https?:\/\//.test(goc()) && 'WebSocket' in window; }
  async function hoi(m, p, b) { var r; try { r = await fetch(goc() + p, { method: m, headers: b ? { 'Content-Type': 'application/json' } : {}, body: b ? JSON.stringify(b) : undefined }); } catch (e) { throw loiND('Không nối được tới máy chủ. Em kiểm tra mạng rồi thử lại.'); } var j = await r.json().catch(function () { return {}; }); if (!r.ok) throw loiND(j.error || 'Máy chủ đang bận. Em thử lại sau ít phút.'); return j; }
  function loiND(m) { var e = new Error(m); e.userMessage = m; return e; }
  function maMay() { var k = null; try { k = sessionStorage.getItem('bx_pid'); } catch (e) { /* bỏ qua */ } if (!k) { var a = new Uint8Array(18); crypto.getRandomValues(a); k = Array.prototype.map.call(a, function (x) { return 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefgh23456789'[x % 40]; }).join(''); try { sessionStorage.setItem('bx_pid', k); } catch (e) { /* bỏ qua */ } } return k; }
  function tenMinh() { var t = ''; try { t = localStorage.getItem('bx_ten_choi') || ''; } catch (e) { /* bỏ qua */ } return t || (!App.isGuest() && App.user.fullname ? App.user.fullname.slice(0, 18) : ''); }
  function nhoTen(t) { try { localStorage.setItem('bx_ten_choi', t); } catch (e) { /* bỏ qua */ } }
  /* ma: mã 6 số, hoặc hàm trả về đường dẫn vào phòng của lớp (mỗi lần nối xin một vé mới) */
  function Phong(ma, ten, xem, nhan) {
    var me = this, lan = 0, dong = false, w = null, nhip = null, hen = null; this.ma = typeof ma === 'string' ? ma : '';
    async function mo() {
      var url; try { url = typeof ma === 'function' ? await ma() : '/v1/choi/vao?ma=' + ma + '&id=' + maMay() + '&ten=' + encodeURIComponent(ten); } catch (e) { if (dong) return; if (e.status === 403 || e.status === 404 || ++lan > 6) { dong = true; nhan({ k: 'dong', m: e.userMessage || 'Không vào được phòng.' }); } else hen = setTimeout(mo, 2000 * lan); return; }
      if (dong) return; w = new WebSocket(goc().replace(/^http/, 'ws') + url + (xem ? '&xem=1' : ''));
      w.onopen = function () { lan = 0; clearInterval(nhip); nhip = setInterval(function () { try { w.send('ping'); } catch (e) { /* đã đóng */ } }, 25000); };
      w.onmessage = function (e) { if (e.data === 'pong') return; var d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d.k === 'loi') { dong = true; nhan({ k: 'dong', m: d.m }); return; } nhan(d); };
      w.onclose = function (e) { clearInterval(nhip); if (dong) return; if (e.code >= 4001 && e.code <= 4004) { dong = true; nhan({ k: 'dong', m: { 4002: 'Phòng này đang mở ở một thẻ khác.', 4004: 'Phòng đã đóng vì lâu không ai chơi.' }[e.code] || 'Phòng đã đóng.' }); return; } if (++lan > 6) { dong = true; nhan({ k: 'dong', m: 'Mất kết nối tới phòng. Em kiểm tra mạng rồi vào lại' + (me.ma ? ' bằng mã ' + me.ma : '') + '.' }); return; } nhan({ k: 'mat' }); hen = setTimeout(mo, Math.min(8000, 500 * Math.pow(2, lan - 1))); };
    }
    this.gui = function (o) { if (w && w.readyState === 1) { w.send(JSON.stringify(o)); return true; } return false; };
    this.dong = function () { dong = true; clearInterval(nhip); clearTimeout(hen); try { w.close(1000); } catch (e) { /* đã đóng */ } };
    mo();
  }
  /* ---------- Khung chung: chọn cách chơi, sảnh chờ ---------- */
  function oTen() { return '<label class="field ol-ten"><span>Tên của em trong phòng</span><input class="input lg" id="ol-ten" maxlength="18" autocomplete="off" value="' + esc(tenMinh()) + '" placeholder="ví dụ: Mèo Xanh"></label>'; }
  function layTen() { var o = $('#ol-ten'), t = o ? o.value.trim() : tenMinh(); if (o) nhoTen(t); return t; }
  function oMoi(ma) {
    return '<div class="ol-moi"><div><span class="muted">Mã phòng</span><b class="ol-ma">' + ma.replace(/(\d{3})/, '$1 ') + '</b><p class="muted">Bạn vào mục Trò chơi, gõ mã này. Hoặc gửi đường dẫn, quét mã.</p><div class="row-gap"><button class="btn ghost sm" data-chep>' + icon('copy') + 'Chép đường dẫn</button><button class="btn ghost sm" data-gui>' + icon('share') + 'Gửi</button></div></div><div class="ol-qr" data-qr></div></div>';
  }
  function noiMoi(san, ma, ten) {
    var url = App.diaChiTrang() + '#phong/' + ma, c = $('[data-chep]', san), g = $('[data-gui]', san), q = $('[data-qr]', san);
    if (c) c.onclick = function () { U.copyText(url); }; if (g) g.onclick = function () { App.chiaSe({ title: ten, text: 'Vào chơi ' + ten + ' với mình, mã phòng ' + ma, url: url }); };
    if (q) App.maQR(url).then(function (s) { if (q.isConnected) q.innerHTML = s; }).catch(function () { q.remove(); });
  }
  function dongPhong(san, m, lai) { san.innerHTML = '<section class="kt-tro"><p class="kt-to">Đã rời phòng</p><p class="muted">' + esc(m) + '</p><div class="row-gap"><button class="btn primary lg" id="kt-lai">Chơi tiếp</button><a class="btn ghost lg" href="#trochoi">Chọn trò khác</a></div></section>'; $('#kt-lai', san).onclick = lai; }
  function bay(san, so, e) { var c = $('[data-so="' + so + '"]', san) || $('.ol-bay', san); if (!c) return; var b = document.createElement('i'); b.className = 'bay-bc'; b.textContent = BC[e] || ''; c.appendChild(b); setTimeout(function () { b.remove(); }, 1700); }
  function nutBc() { return '<div class="ol-bc" role="group" aria-label="Gửi biểu cảm">' + BC.map(function (b, i) { return '<button data-bc="' + i + '" aria-label="Biểu cảm ' + (i + 1) + '">' + b + '</button>'; }).join('') + '</div>'; }
  function noiBc(san, P) { $$('[data-bc]', san).forEach(function (b) { b.onclick = function () { P.gui({ k: 'bc', e: Number(b.dataset.bc) }); }; }); }

  var MAU = ['#c0392b', '#2563b0', '#c98a12', '#2f8f5b', '#7a4fb0', '#c4622d', '#0b879a', '#b8486b'];
  function thuyen(m) { return '<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M8 25c26 11 72 11 94 0l7-13c4-6 9-5 9 0-1 9-10 24-22 27-20 5-56 5-76 0C11 36 7 31 8 25z" fill="' + m + '"/><path d="M104 14c1-8 8-12 13-8l-4 4 6 3c-2 5-9 6-15 1z" fill="#f2cf63"/><circle cx="110" cy="10" r="1.300" fill="#1f2a24"/><path d="M8 26C2 20 1 11 7 7c-1 6 3 10 8 14z" fill="#f2cf63"/><path d="M18 31h78" stroke="#f2cf63" stroke-width="2.200" stroke-dasharray="5 5"/><g fill="#33261c">' + [28, 44, 60, 76].map(function (x) { return '<circle cx="' + x + '" cy="15" r="4.500"/><path d="M' + (x - 5) + ' 27c0-6 2-8 5-8s5 2 5 8z"/>'; }).join('') + '</g><g class="cheo" stroke="#8a5a34" stroke-width="2.200" stroke-linecap="round"><path d="M34 21l-9 19M50 21l-9 19M66 21l-9 19M82 21l-9 19"/></g></svg>'; }
  /* Dùng chung cho tran-dau.js, phong-hoc.js */
  App.Online = { Phong: Phong, hoi: hoi, coMang: coMang, tenMinh: tenMinh, oTen: oTen, layTen: layTen, oMoi: oMoi, noiMoi: noiMoi, dongPhong: dongPhong, bay: bay, nutBc: nutBc, noiBc: noiBc, thuyen: thuyen, MAU: MAU };

  /* ===== Khung cờ hai người: với máy, hai người một máy, online ===== */
  function khungCo(san, alive, O) {
    /* O: { tro, ten, luat, kho, mo(), ve(el, S, ctx), chay(el, S, n, T, ctx) → Promise, luatChoi } */
    var P = null, S = null, V = null, t0 = 0, hen = null, ban = 0; K.don(function () { clearTimeout(hen); if (P) P.dong(); });
    if (App.S.vaoPhong) { var v = App.S.vaoPhong; App.S.vaoPhong = null; san.innerHTML = '<section class="kt-tro"><p class="kt-to">Vào phòng ' + esc(v) + '</p>' + oTen() + '<button class="btn primary lg" id="co-vao">Vào chơi</button></section>'; $('#co-vao').onclick = function () { online(new Phong(v, layTen(), false, nhan)); }; } else menu();
    function menu() {
      clearTimeout(hen); if (P) { P.dong(); P = null; } if (!alive()) return;
      san.innerHTML = '<section class="ol-chon"><div class="ol-hai"><article><h2>Chơi với máy</h2><p class="muted">Ba mức, máy đi rất nhanh.</p><div class="row-gap">' + ['Dễ', 'Vừa', 'Khó'].map(function (t, i) { return '<button class="btn ' + (i === 1 ? 'primary' : 'ghost') + ' lg" data-muc="' + (i + 1) + '">' + t + '</button>'; }).join('') + '</div></article><article><h2>Hai bạn một máy</h2><p class="muted">Thay nhau bấm trên cùng màn hình.</p><button class="btn primary lg" id="co-hai">' + icon('users') + 'Chơi hai người</button></article>' +
        (coMang() ? '<article><h2>Chơi online</h2><p class="muted">Mở phòng rồi gửi mã cho bạn.</p>' + oTen() + '<button class="btn primary lg" id="co-mo">' + icon('globe') + 'Mở phòng mời bạn</button></article>' : '') + '</div><details class="co-luat"><summary>Luật chơi</summary>' + O.luatChoi + '</details></section>';
      $$('[data-muc]', san).forEach(function (b) { b.onclick = function () { van({ kieu: 'may', muc: Number(b.dataset.muc), toi: 1, dau: 1 }); }; });
      $('#co-hai').onclick = function () { van({ kieu: 'hai', toi: 0, dau: 1 }); };
      var m = $('#co-mo'); if (m) m.onclick = async function () { var ten = layTen(); m.disabled = true; try { var j = await hoi('POST', '/v1/choi/tao', { tro: O.tro }); if (alive()) online(new Phong(j.ma, ten, false, nhan)); } catch (e) { m.disabled = false; App.fail(e); } };
    }
    /* toi: 1 hoặc 2 là bên của mình theo luật cờ (người 1 đi trước), 0 là cả hai */
    function van(o) { clearTimeout(hen); V = o; S = O.luat.moi(1); t0 = Date.now(); ban++; V.ds = V.ds || []; V.luu = false; khung(); luotMay(); }
    function ten(b) { if (V.kieu === 'may') return b === V.toi ? 'Em' : 'Máy (' + ['dễ', 'vừa', 'khó'][V.muc - 1] + ')'; if (V.kieu === 'hai') return 'Bạn ' + b; var g = (b === 1) === (V.dau === 0) ? 0 : 1, n = V.ds.find(function (x) { return x.ghe === g; }); return n ? n.ten + (V.ghe === g ? ' (em)' : '') : '…'; }
    function soVan(b) { if (V.kieu !== 'online') return ''; var g = (b === 1) === (V.dau === 0) ? 0 : 1; return V.thang && (V.thang[0] || V.thang[1]) ? V.thang[g] + ' ván' : ''; }
    function dangNoi(b) { if (V.kieu !== 'online') return true; var g = (b === 1) === (V.dau === 0) ? 0 : 1, n = V.ds.find(function (x) { return x.ghe === g; }); return !n || n.noi; }
    function khung() {
      san.innerHTML = '<div class="co co-' + O.tro + '"><div class="co-ng" id="co-tren"></div><div class="co-ban" id="co-ban"></div><div class="co-ng" id="co-duoi"></div><p class="co-tb" id="co-tb" role="status"></p><div class="co-nut">' + (V.kieu === 'online' ? nutBc() : '') + '<span class="row-gap"><button class="btn ghost" id="co-lai">' + icon('reset') + 'Ván mới</button><button class="btn ghost" id="co-ve">Đổi cách chơi</button></span></div></div>';
      noiBc(san, P); $('#co-ve').onclick = async function () { if (S.nuoc && !S.het && !(await U.confirmBox('Bỏ ván đang chơi?', 'Bỏ ván', true))) return; menu(); };
      $('#co-lai').onclick = async function () { if (V.kieu === 'online') { if (V.ghe < 0) return; if (S.nuoc && !S.het && !(await U.confirmBox('Ván này chưa xong. Bắt đầu ván mới?', 'Ván mới'))) return; P.gui({ k: 'van-moi' }); return; } if (S.nuoc && !S.het && !(await U.confirmBox('Ván này chưa xong. Bắt đầu ván mới?', 'Ván mới'))) return; van(Object.assign({}, V, V.kieu === 'may' ? { toi: 3 - V.toi } : {})); };
      ve();
    }
    function duocDi() { return !S.het && !V.ban && (V.kieu === 'hai' || S.luot === V.toi) && (V.kieu !== 'online' || V.tt === 'choi'); }
    function ve() {
      var duoi = V.toi === 2 ? 2 : 1, tren = 3 - duoi;
      [['#co-tren', tren], ['#co-duoi', duoi]].forEach(function (x) { var e = $(x[0], san), b = x[1]; e.className = 'co-ng b' + b + (!S.het && S.luot === b ? ' luot' : '') + (dangNoi(b) ? '' : ' mat'); e.setAttribute('data-so', V.kieu === 'online' ? (V.ds.find(function (n) { return n.ghe === ((b === 1) === (V.dau === 0) ? 0 : 1); }) || {}).so : ''); e.innerHTML = O.dau(b) + '<b>' + esc(ten(b)) + '</b><span>' + [O.diem ? O.diem(S, b) : '', soVan(b), dangNoi(b) ? '' : 'mất kết nối'].filter(Boolean).join(', ') + '</span>'; });
      O.ve($('#co-ban', san), S, { duoi: duoi, duoc: duocDi(), di: di, luot: S.luot });
      $('#co-tb', san).textContent = V.kieu === 'online' && V.tt === 'cho' ? 'Chờ bạn vào phòng…' : S.het ? ketqua() : V.ban ? '' : V.kieu === 'online' && V.ghe < 0 ? 'Em đang xem, lượt của ' + ten(S.luot) : V.kieu === 'hai' ? 'Lượt của ' + ten(S.luot) : S.luot === V.toi ? 'Tới lượt em' : V.kieu === 'may' ? 'Máy đang nghĩ…' : 'Chờ ' + ten(S.luot).replace(' (em)', '') + ' đi…';
    }
    function ketqua() { return S.het === 3 ? 'Hòa nhau!' : V.kieu === 'hai' || (V.kieu === 'online' && V.ghe < 0) ? ten(S.het).replace(' (em)', '') + ' thắng!' : S.het === V.toi ? 'Em thắng rồi, giỏi quá!' : 'Ván này em thua, thử lại nhé!'; }
    async function di(n, tuMang) {
      if (!tuMang && !duocDi()) return; if (!O.luat.hop(S, n)) { if (tuMang) U.toast('Nước đi của bạn không hợp lệ, em mở ván mới nhé.', 'warn'); return; }
      var b0 = ban, T0 = S, T = O.luat.di(S, n); if (V.kieu === 'online' && !tuMang) { if (!P.gui({ k: 'nuoc', n: n, i: S.nuoc, het: T.het })) { U.toast('Đang nối lại, em đi lại sau một giây nhé.', 'warn'); return; } V.cho = n; }
      V.ban = true; ve(); await O.chay($('#co-ban', san), T0, n, T, { duoi: V.toi === 2 ? 2 : 1 }); if (b0 !== ban || !alive()) return; V.ban = false; S = T; K.am('lat'); ve();
      if (S.het) xong(); else { luotMay(); if (V.xep && V.xep.length) { var k = V.xep.shift(); di(k, true); } }
    }
    function luotMay() { if (V.kieu !== 'may' || S.het || S.luot === V.toi) return; var b0 = ban; hen = setTimeout(function () { if (b0 !== ban || !alive() || S.het) return; var n = O.luat.may(S, V.muc); V.ban = false; di(n, true); }, 420); }
    function xong() {
      if (V.luu) return; V.luu = true; if (V.kieu === 'hai' || (V.kieu === 'online' && V.ghe < 0)) { K.am('thang'); K.phaoGiay(san); return; }
      var t = S.het === V.toi, h = S.het === 3; K.luuKq(O.ten, 0, 1, t0, V.kieu === 'may' ? { thang: t ? 5 * V.muc : 0 } : h ? { hoa: 1, nguoi: 2 } : { hang: t ? 1 : 2, nguoi: 2 }); if (t) { K.phaoGiay(san); K.am('thang'); } else K.am(h ? 'dung' : 'sai'); if (t && V.kieu === 'may') K.kyLuc('co_' + O.tro + '_' + V.muc, S.nuoc, true);
    }
    /* online */
    function online(p) { P = p; V = { kieu: 'online', ds: [], tt: 'cho', ghe: -1, dau: 0, toi: 0 }; S = O.luat.moi(1); san.innerHTML = '<div class="loading">Đang vào phòng…</div>'; }
    function phatLai(ds) { var X = O.luat.moi(1); for (var i = 0; i < ds.length; i++) { var Y = O.luat.di(X, ds[i]); if (!Y) break; X = Y; } return X; }
    function sanh(ma) { san.innerHTML = '<section class="ol-sanh">' + oMoi(ma) + '<div class="ol-day"><p class="ol-cho">Chờ bạn vào phòng, ván cờ sẽ tự bắt đầu…</p><button class="btn ghost" id="co-huy">Hủy phòng</button></div></section>'; noiMoi(san, ma, O.ten); $('#co-huy').onclick = menu; }
    function nhan(d) {
      if (!alive() || !V || V.kieu !== 'online') return; if (d.k === 'dong') { P = null; dongPhong(san, d.m, menu); return; } if (d.k === 'mat') { var x = $('#co-tb', san); if (x) x.textContent = 'Mất mạng, đang nối lại…'; return; }
      if (d.ds) V.ds = d.ds; if (d.tt) V.tt = d.tt; if (d.thang) V.thang = d.thang;
      if (d.k === 'phong') { V.so = d.toi; V.ma = d.ma; V.dau = d.dau; vaiToi(); ban++; V.ban = false; V.xep = []; V.cho = null; S = phatLai(d.nuoc); t0 = Date.now(); V.luu = !!S.het; if (d.tt === 'cho' && !d.nuoc.length) sanh(d.ma); else khung(); return; }
      if (d.k === 'nguoi') { vaiToi(); if (d.tt === 'choi' && !$('.co', san)) { t0 = Date.now(); khung(); K.am('dung'); } else if (d.tt === 'cho' && $('.co', san)) sanh(V.ma); else if ($('.co', san) && !V.ban) ve(); return; }
      if (d.k === 'nuoc') { if (V.cho === d.n && d.i === S.nuoc) { V.cho = null; return; } if (V.cho === d.n && d.i < S.nuoc) { V.cho = null; return; } if (V.cho === d.n && V.ban) { V.cho = null; return; } if (V.ban) (V.xep = V.xep || []).push(d.n); else di(d.n, true); return; }
      if (d.k === 'moi') { V.dau = d.dau; vaiToi(); ban++; V.ban = false; V.xep = []; V.cho = null; V.luu = false; S = O.luat.moi(1); t0 = Date.now(); if (d.tt === 'cho') sanh(V.ma); else khung(); return; }
      if (d.k === 'bc') bay(san, d.so, d.e);
    }
    function vaiToi() { var n = V.ds.find(function (x) { return x.so === V.so; }) || {}; V.ghe = n.ghe === 0 || n.ghe === 1 ? n.ghe : -1; V.toi = V.ghe < 0 ? 0 : V.ghe === V.dau ? 1 : 2; }
  }

  App.KhungCo = khungCo;

  /* ===== Cờ ca-rô ===== */
  var N = L.Caro.N;
  K.CHOI['ca-ro'] = function (san, c, alive) {
    khungCo(san, alive, {
      tro: 'caro', ten: 'Cờ ca-rô', luat: L.Caro, luatChoi: '<ul><li>Hai người thay nhau đánh X và O lên bàn 13 × 13. X đi trước, ván sau đổi lượt.</li><li>Ai có 5 quân liền nhau theo hàng ngang, dọc hoặc chéo thì thắng.</li><li>Mẹo: khi bạn có 3 quân liền mà hai đầu còn trống, chặn ngay một đầu.</li></ul>',
      dau: function (b) { return '<i class="co-x x' + b + '">' + (b === 1 ? 'X' : 'O') + '</i>'; },
      ve: function (el, S, x) {
        if (!el.firstChild) { el.innerHTML = '<div class="cr" role="grid" aria-label="Bàn cờ ca-rô">' + S.b.map(function (_, i) { return '<button data-n="' + i + '" aria-label="Hàng ' + (Math.floor(i / N) + 1) + ', cột ' + (i % N + 1) + '"></button>'; }).join('') + '</div>'; }
        $('.cr', el).onclick = function (e) { var b = e.target.closest('[data-n]'); if (b) x.di(Number(b.dataset.n)); }; $('.cr', el).classList.toggle('khoa', !x.duoc);
        $$('[data-n]', el).forEach(function (b, i) { var v = S.b[i]; if (b._v !== v) { b._v = v; b.textContent = v === 1 ? 'X' : v === 2 ? 'O' : ''; b.className = v ? 'x' + v : ''; } b.classList.toggle('cuoi', i === el._cuoi && !!v); b.classList.toggle('thang', !!(S.hang && S.hang.indexOf(i) >= 0)); }); if (!S.nuoc) el._cuoi = -1;
      },
      chay: function (el, S, n) { el._cuoi = n; return Promise.resolve(); }
    });
  };

  /* ===== Ô ăn quan ===== */
  function soi(n, ong) { var h = ''; for (var i = 0; i < Math.min(n, 18); i++) { var a = i * 2.4, r = Math.sqrt(i + 0.6) / Math.sqrt(18) * 38; h += '<i style="left:' + (50 + Math.cos(a) * r).toFixed(1) + '%;top:' + (50 + Math.sin(a) * r * (ong ? 1.15 : 1)).toFixed(1) + '%;--s:' + (i % 4) + '"></i>'; } return h; }
  K.CHOI['o-an-quan'] = function (san, c, alive) {
    var A = L.An, it = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, nhip = it ? 30 : 190;
    function veO(el, D) { $$('[data-o]', el).forEach(function (o) { var i = Number(o.dataset.o), n = D.d[i], q = D.q[i]; o.classList.toggle('trong', !n && !q); $('.oq-soi', o).innerHTML = (q ? '<b class="oq-quan"></b>' : '') + soi(n, i === 5 || i === 11); $('.oq-n', o).textContent = q ? n + 10 : n; }); }
    khungCo(san, alive, {
      tro: 'anquan', ten: 'Ô ăn quan', luat: A, dau: function (b) { return '<i class="co-x x' + b + '">' + b + '</i>'; }, diem: function (S, b) { return 'ăn được ' + S.an[b] + ' dân'; },
      luatChoi: '<ul><li>Mỗi người có 5 ô dân ở hàng của mình, mỗi ô 5 viên sỏi. Hai đầu là ô quan, mỗi quan tính bằng 10 dân.</li><li>Tới lượt, em chọn một ô có dân bên mình và chọn chiều, rồi rải mỗi ô một viên. Hết sỏi mà ô kế tiếp còn dân thì bốc lên rải tiếp.</li><li>Hết sỏi mà ô kế tiếp trống, ô sau nữa có quân thì được ăn hết ô đó. Cứ cách một ô trống lại có quân thì ăn tiếp. Gặp hai ô trống liền nhau hoặc gặp ô quan thì mất lượt.</li><li>Ô quan chưa đủ 5 dân là quan non, chưa được ăn.</li><li>Hàng của mình hết dân thì lấy 5 dân đã ăn rải lại. Hết cả hai quan thì tàn cuộc, ai nhiều dân hơn thì thắng.</li></ul>',
      ve: function (el, S, x) {
        /* người xem ngồi dưới: hàng của mình ở dưới, chiều tăng là sang phải */
        var d = x.duoi === 1 ? 0 : 6, ph = x.duoi === 1 ? 5 : 11, tr = x.duoi === 1 ? 11 : 5, o = function (i, lop) { return '<div class="oq-o ' + lop + '" data-o="' + i + '"><span class="oq-soi"></span><span class="oq-n"></span></div>'; };
        if (el._duoi !== x.duoi || !el.firstChild) { el._duoi = x.duoi; var tren = '', duoi = '', k; for (k = 4; k >= 0; k--) tren += o((d + 6 + k) % 12, 'dan'); for (k = 0; k < 5; k++) duoi += o(d + k, 'dan cua-toi'); el.innerHTML = '<div class="oq">' + o(tr, 'quan trai') + '<div class="oq-giua">' + tren + duoi + '</div>' + o(ph, 'quan phai') + '</div>'; }
        veO(el, S); var luotDuoi = S.luot === x.duoi;
        $$('.oq-o', el).forEach(function (e) {
          var i = Number(e.dataset.o), cua = i < 5 ? 1 : i > 5 && i < 11 ? 2 : 0, bam = x.duoc && cua === S.luot && S.d[i] > 0; e.classList.toggle('bam', bam); e.classList.remove('mo', 'an', 'rai'); var m = $('.oq-ch', e); if (m) m.remove(); e.tabIndex = bam ? 0 : -1;
          e.onclick = !bam ? null : function (ev) { var ch = ev.target.closest('[data-ch]'); if (ch) { x.di(i * 2 + Number(ch.dataset.ch)); return; } $$('.oq-ch', el).forEach(function (y) { y.parentNode.classList.remove('mo'); y.remove(); }); e.classList.add('mo'); var tr2 = luotDuoi; e.insertAdjacentHTML('beforeend', '<span class="oq-ch"><button data-ch="' + (tr2 ? 1 : 0) + '" aria-label="Rải sang trái">◀</button><button data-ch="' + (tr2 ? 0 : 1) + '" aria-label="Rải sang phải">▶</button></span>'); };
          e.onkeydown = function (ev) { if (ev.key === 'Enter' && ev.target === e) e.click(); };
        });
      },
      chay: function (el, S, n, T) {
        var b = [], D = { d: S.d.slice(), q: { 5: S.q[5], 11: S.q[11] } }; A.di(S, n, b);
        return new Promise(function (xong) {
          var i = 0; (function tiep() {
            if (!el.isConnected || i >= b.length) { xong(); return; } var y = b[i++], o = y.o !== undefined ? $('[data-o="' + y.o + '"]', el) : null; $$('.rai,.an', el).forEach(function (z) { z.classList.remove('rai', 'an'); });
            if (y.k === 'boc') D.d[y.o] = 0; else if (y.k === 'rai') { D.d[y.o]++; if (o) o.classList.add('rai'); } else if (y.k === 'an') { D.d[y.o] = 0; if (y.quan) D.q[y.o] = 0; if (o) o.classList.add('an'); K.am('dung'); } else if (y.k === 'len' || y.k === 'thu') { D.d = T.d.slice(); }
            veO(el, D); setTimeout(tiep, y.k === 'an' ? nhip * 3 : y.k === 'boc' ? nhip * 1.4 : nhip);
          })();
        });
      }
    });
  };

  /* Thêm câu đúng sai tự sinh của các bài trong lớp */
  function cauSinh(data) { var ra = []; if (App.Sinh) App.mauTheo(App.Lessons.flat(data).map(function (x) { return { id: x.l.id }; }), Math.random).forEach(function (m) { if (m.t !== 'tf') return; for (var i = 0; i < 3; i++) { var q = App.Sinh.dung(m.m, 1 + Math.floor(Math.random() * 99998), m.b); if (q) ra.push(q); } }); return ra; }
  /* ===== Đúng hay sai, 60 giây ===== */
  K.CHOI['dung-sai'] = async function (san, c, alive) {
    var data = await App.Lessons.load(c.g, c.s), ds = []; App.Lessons.allQuestions(data).concat(cauSinh(data)).forEach(function (q) { if (q.t !== 'tf' || q.img || /(xét tính|đúng hay sai|đúng, sai|mệnh đề nào|phát biểu nào)/i.test(q.q) === false && q.q.length > 90) return; var chung = /^(đúng hay sai|xét tính đúng,? ?sai|các (câu|phát biểu) sau đúng hay sai)[^,]{0,25}[?:.]?$/i.test(q.q.trim()); q.o.forEach(function (o, i) { if (o.length <= 130 && typeof q.a[i] === 'boolean') ds.push({ de: chung ? '' : q.q, q: o, a: q.a[i], e: q.e }); }); });
    if (!alive()) return; if (K.thieuCau(san, ds.length, 20, 'Môn này chưa đủ câu đúng sai.')) return; U.mon(c.s);
    function mo() { var kl = K.kyLuc('ds_' + c.g + c.s); san.innerHTML = '<section class="kt-tro"><p class="kt-to">60 giây, bao nhiêu câu đúng?</p><p class="muted">Đọc nhanh rồi bấm Đúng hoặc Sai (phím ← và →). Đúng liền 5 câu được thêm 3 giây. Sai thì mất 3 giây.' + (kl.v ? ' Kỉ lục của em: ' + kl.v + ' câu.' : '') + '</p><button class="btn primary lg" id="ds-bd">' + icon('play') + 'Bắt đầu</button></section>'; $('#ds-bd', san).onclick = choi; }
    function choi() {
      var lay = K.nguon(U.shuffle(ds)), han = Date.now() + 60000, dung = 0, sai = 0, chuoi = 0, q = null, khoa = false, t0 = Date.now(), loi = [];
      san.innerHTML = '<div class="ds"><div class="dt-dau"><b id="ds-d">0</b><span class="dh"><i id="ds-h"></i></span><span id="ds-c" class="muted"></span></div><div class="ds-the" id="ds-q"></div><div class="ds-nut"><button class="dt-o m1" data-v="1"><span>Đúng</span></button><button class="dt-o m0" data-v="0"><span>Sai</span></button></div></div>';
      function cau() { q = lay(); khoa = false; var e = $('#ds-q', san); e.className = 'ds-the'; e.innerHTML = (q.de ? '<p class="muted">' + fmt(q.de) + '</p>' : '') + '<div class="q-text">' + fmt(q.q) + '</div>'; }
      function bam(v) { if (khoa || !q) return; khoa = true; var ok = v === q.a; if (ok) { dung++; chuoi++; if (chuoi % 5 === 0) han += 3000; } else { sai++; chuoi = 0; han -= 3000; loi.push(q); } K.am(ok ? 'dung' : 'sai'); $('#ds-q', san).classList.add(ok ? 'ok' : 'no'); $('#ds-d', san).textContent = dung; $('#ds-c', san).textContent = chuoi >= 3 ? 'đúng liền ' + chuoi : ''; setTimeout(function () { if (alive() && Date.now() < han) cau(); }, ok ? 260 : 620); }
      $$('[data-v]', san).forEach(function (b) { b.onclick = function () { bam(b.dataset.v === '1'); }; }); function phim(e) { if (e.key === 'ArrowLeft') bam(true); else if (e.key === 'ArrowRight') bam(false); } document.addEventListener('keydown', phim);
      var dh = setInterval(function () { if (!alive() || !$('#ds-h', san)) { clearInterval(dh); document.removeEventListener('keydown', phim); return; } var con = han - Date.now(); $('#ds-h', san).style.width = Math.max(0, Math.min(100, con / 600)) + '%'; $('#ds-h', san).parentNode.classList.toggle('gap', con < 10000); if (con <= 0) { clearInterval(dh); document.removeEventListener('keydown', phim); het(); } }, 100); K.don(function () { clearInterval(dh); document.removeEventListener('keydown', phim); }); cau();
      function het() { var kl = K.kyLuc('ds_' + c.g + c.s, dung); K.luuKq('Đúng hay sai 60 giây', dung, dung + sai, t0); K.ketThuc(san, { tieude: dung >= 20 ? 'Nhanh như chớp!' : dung >= 10 ? 'Giỏi lắm!' : 'Hết giờ rồi', so: dung + ' câu đúng', loi: 'Sai ' + sai + ' câu.' + (kl.moi ? ' Kỉ lục mới của em!' : kl.v ? ' Kỉ lục: ' + kl.v + ' câu.' : ''), vui: dung >= 10, lai: choi, them: loi.length ? '<div class="ds-loi"><b>Xem lại câu sai</b><ul>' + loi.slice(0, 6).map(function (x) { return '<li>' + (x.de ? '<span class="muted">' + fmt(x.de) + '</span><br>' : '') + fmt(x.q) + ' <b>' + (x.a ? 'Đúng' : 'Sai') + '</b></li>'; }).join('') + '</ul></div>' : '' }); }
    }
    mo();
  };

  /* ---------- Vào phòng bằng mã: #phong/123456 ---------- */
  function duong(tro) { return { caro: 'ca-ro', anquan: 'o-an-quan', colat: 'co-lat', bonquan: 'bon-quan', covua: 'co-vua' }[tro] || (App.troCuaMa || {})[tro] || 'dua-thuyen'; }
  App.vaoPhong = async function (ma) { ma = String(ma || '').replace(/\D/g, ''); if (ma.length !== 6) throw loiND('Mã phòng gồm 6 chữ số.'); var j = await hoi('GET', '/v1/choi/phong?ma=' + ma); App.S.vaoPhong = ma; var toi = 'trochoi/' + duong(j.tro); if (location.hash === '#' + toi) App.rerender(); else App.go(toi); };
  App.coPhong = coMang;
  App.views.phong = async function (main, alive) {
    main.innerHTML = '<div class="page narrow"><div class="loading">Đang tìm phòng…</div></div>';
    try { await App.vaoPhong(App.routeArg); } catch (e) { if (alive()) main.innerHTML = '<div class="page narrow"><section class="card"><h1>Chưa vào được phòng</h1><p>' + esc(e.userMessage || e.message) + '</p><div class="row-btns"><a class="btn primary" href="#trochoi">Mở khu Trò chơi</a></div></section></div>'; }
  };
})();
