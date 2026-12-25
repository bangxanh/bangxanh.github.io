/* Bảng Xanh – trò chơi chơi được online: Đua thuyền rồng (2–45 bạn), Cờ ca-rô, Ô ăn quan (2 bạn). Trò nào cũng chơi được với máy.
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
  function Phong(ma, ten, xem, nhan) {
    var me = this, lan = 0, dong = false, w = null, nhip = null, hen = null; this.ma = ma;
    function mo() {
      w = new WebSocket(goc().replace(/^http/, 'ws') + '/v1/choi/vao?ma=' + ma + '&id=' + maMay() + '&ten=' + encodeURIComponent(ten) + (xem ? '&xem=1' : ''));
      w.onopen = function () { lan = 0; clearInterval(nhip); nhip = setInterval(function () { try { w.send('ping'); } catch (e) { /* đã đóng */ } }, 25000); };
      w.onmessage = function (e) { if (e.data === 'pong') return; var d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d.k === 'loi') { dong = true; nhan({ k: 'dong', m: d.m }); return; } nhan(d); };
      w.onclose = function (e) { clearInterval(nhip); if (dong) return; if (e.code >= 4001 && e.code <= 4004) { dong = true; nhan({ k: 'dong', m: { 4002: 'Phòng này đang mở ở một thẻ khác.', 4004: 'Phòng đã đóng vì lâu không ai chơi.' }[e.code] || 'Phòng đã đóng.' }); return; } if (++lan > 6) { dong = true; nhan({ k: 'dong', m: 'Mất kết nối tới phòng. Em kiểm tra mạng rồi vào lại bằng mã ' + ma + '.' }); return; } nhan({ k: 'mat' }); hen = setTimeout(mo, Math.min(8000, 500 * Math.pow(2, lan - 1))); };
    }
    this.gui = function (o) { if (w && w.readyState === 1) { w.send(JSON.stringify(o)); return true; } return false; };
    this.dong = function () { dong = true; clearInterval(nhip); clearTimeout(hen); try { w.close(1000); } catch (e) { /* đã đóng */ } };
    mo();
  }
  /* Phòng giả trên máy, để chơi thuyền rồng một mình với ba thuyền máy */
  function PhongMay(ds, giay, nhan) {
    var T = [['Thuyền Hà Nội', 0.55, 0.62], ['Thuyền Huế', 0.7, 0.5], ['Thuyền Cần Thơ', 0.84, 0.36]], ng = [{ so: 0, ten: tenMinh() || 'Em', diem: 0, dung: 0, noi: 1, chu: 1 }].concat(T.map(function (t, i) { return { so: i + 1, ten: t[0], diem: 0, dung: 0, noi: 1 }; })), cau = -1, han = 0, tl = {}, hen = null, tt = 'cho', me = this; this.ma = '';
    function cg() { var q = ds[cau]; return { k: 'cau', i: cau, n: ds.length, q: q.q, o: q.o, img: q.img, s: q.s, giay: giay, con: han - Date.now() }; }
    function sau() { clearTimeout(hen); cau++; if (cau >= ds.length) { tt = 'het'; nhan({ k: 'het', ds: ng }); return; } tt = 'choi'; tl = {}; han = Date.now() + giay * 1000 + 300; nhan(cg()); hen = setTimeout(xong, giay * 1000 + 400); T.forEach(function (t, i) { var c = cau, tre = giay * 1000 * (0.12 + Math.random() * t[2]); setTimeout(function () { if (tt !== 'choi' || c !== cau) return; var q = ds[cau], dung = Math.random() < t[1], a = q.a; if (!dung) { do { a = Math.floor(Math.random() * q.o.length); } while (a === q.a); } tl[i + 1] = { a: a, con: han - Date.now() }; dem(); }, tre); }); }
    function dem() { var da = Object.keys(tl).length; nhan({ k: 'dem', da: da, can: 4 }); if (da >= 4) xong(); }
    function xong() { if (tt !== 'choi') return; clearTimeout(hen); tt = 'kq'; var q = ds[cau], them = {}; ng.forEach(function (n) { var t = tl[n.so], ok = t && t.a === q.a, d = ok ? 100 + Math.round(100 * Math.max(0, t.con) / (giay * 1000 + 300)) : 0; n.diem += d; if (ok) n.dung++; them[n.so] = [t ? t.a : -1, d]; }); nhan({ k: 'kq', i: cau, a: q.a, e: q.e, them: them, ds: ng, cuoi: cau >= ds.length - 1 }); hen = setTimeout(sau, 4500); }
    this.gui = function (o) { if (o.k === 'bat-dau') sau(); else if (o.k === 'tiep' && tt === 'kq') sau(); else if (o.k === 'tl' && tt === 'choi' && o.c === cau && !tl[0]) { tl[0] = { a: o.a, con: han - Date.now() }; dem(); } return true; };
    this.dong = function () { tt = 'dong'; clearTimeout(hen); };
    setTimeout(function () { nhan({ k: 'phong', ma: '', tro: 'thuyen', tt: 'cho', toi: 0, chu: true, ds: ng, soCau: ds.length, giay: giay, may: 1 }); me.gui({ k: 'bat-dau' }); }, 0);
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

  /* ===== Đua thuyền rồng ===== */
  var MAU = ['#c0392b', '#2563b0', '#c98a12', '#2f8f5b', '#7a4fb0', '#c4622d', '#0b879a', '#b8486b'];
  function thuyen(m) { return '<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M8 25c26 11 72 11 94 0l7-13c4-6 9-5 9 0-1 9-10 24-22 27-20 5-56 5-76 0C11 36 7 31 8 25z" fill="' + m + '"/><path d="M104 14c1-8 8-12 13-8l-4 4 6 3c-2 5-9 6-15 1z" fill="#f2cf63"/><circle cx="110" cy="10" r="1.300" fill="#1f2a24"/><path d="M8 26C2 20 1 11 7 7c-1 6 3 10 8 14z" fill="#f2cf63"/><path d="M18 31h78" stroke="#f2cf63" stroke-width="2.200" stroke-dasharray="5 5"/><g fill="#33261c">' + [28, 44, 60, 76].map(function (x) { return '<circle cx="' + x + '" cy="15" r="4.500"/><path d="M' + (x - 5) + ' 27c0-6 2-8 5-8s5 2 5 8z"/>'; }).join('') + '</g><g class="cheo" stroke="#8a5a34" stroke-width="2.200" stroke-linecap="round"><path d="M34 21l-9 19M50 21l-9 19M66 21l-9 19M82 21l-9 19"/></g></svg>'; }
  K.CHOI['dua-thuyen'] = async function (san, c, alive) {
    var P = null, F = App.S.dt || (App.S.dt = { n: 10, giay: 20, xem: false }), t0 = 0; K.don(function () { if (P) P.dong(); }); if (App.S.vaoPhong) { var v = App.S.vaoPhong; App.S.vaoPhong = null; return hoiTen(v); } menu();
    function rung() { if (P) { P.dong(); P = null; } }
    function menu() {
      rung(); if (!alive()) return;
      san.innerHTML = '<section class="ol-chon"><p class="kt-to">Trả lời đúng và nhanh, thuyền em lướt lên trước</p><p class="muted">Câu hỏi: ' + esc(App.subjShort(c.s, c.g)) + ' lớp ' + c.g + '. <a href="#trochoi">Đổi lớp, đổi môn</a></p><div class="row2 ol-dat"><label class="field"><span>Số câu</span><select class="input" id="dt-n">' + [5, 10, 15, 20].map(function (n) { return '<option' + (n === F.n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label><label class="field"><span>Giây mỗi câu</span><select class="input" id="dt-g">' + [10, 15, 20, 30, 45, 60].map(function (n) { return '<option' + (n === F.giay ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="ol-hai"><article><h2>Chơi với máy</h2><p class="muted">Đua với ba thuyền máy, bắt đầu được ngay.</p><button class="btn primary lg" id="dt-may">' + icon('play') + 'Đua với máy</button></article>' +
        (coMang() ? '<article><h2>Đua online</h2><p class="muted">Tối đa 45 thuyền, hợp để cả lớp cùng đua.</p>' + oTen() + '<label class="check"><input type="checkbox" id="dt-x"' + (F.xem || App.laGv() ? ' checked' : '') + '><span>Tôi chỉ chiếu màn hình, không đua</span></label><button class="btn primary lg" id="dt-mo">' + icon('users') + 'Mở phòng mời bạn</button></article>' : '') + '</div></section>';
      function dat() { F.n = Number($('#dt-n').value); F.giay = Number($('#dt-g').value); }
      async function de() { var ds = (await K.layCau(c.g, c.s)).filter(function (q) { return q.o.length >= 2; }).slice(0, F.n); if (ds.length < 3) { U.toast('Môn này chưa đủ câu hỏi để đua. Em chọn môn khác nhé.', 'warn'); return null; } return ds; }
      $('#dt-may').onclick = async function () { dat(); this.disabled = true; var ds = await de(); if (!ds || !alive()) { this.disabled = false; return; } chay(new PhongMay(ds, F.giay, nhan)); };
      var m = $('#dt-mo'); if (m) m.onclick = async function () { dat(); F.xem = $('#dt-x').checked; var ten = layTen(); m.disabled = true; try { var ds = await de(); if (!ds) { m.disabled = false; return; } var j = await hoi('POST', '/v1/choi/tao', { tro: 'thuyen', s: c.s, giay: F.giay, ten: App.subjShort(c.s, c.g) + ' ' + c.g, ds: ds.map(function (q) { return { t: 'mc', q: q.q, o: q.o, a: q.a, e: q.e, img: q.img }; }) }); if (!alive()) return; chay(new Phong(j.ma, ten, F.xem, nhan)); } catch (e) { m.disabled = false; App.fail(e); } };
    }
    function hoiTen(ma) { san.innerHTML = '<section class="kt-tro"><p class="kt-to">Vào phòng ' + esc(ma) + '</p>' + oTen() + '<button class="btn primary lg" id="dt-vao">Lên thuyền</button></section>'; $('#dt-vao').onclick = function () { chay(new Phong(ma, layTen(), false, nhan)); }; $('#ol-ten').onkeydown = function (e) { if (e.key === 'Enter') $('#dt-vao').click(); }; }
    var R = null, dong = null;
    function chay(p) { P = p; R = { ds: [], tt: 'cho', toi: -1, chon: null }; t0 = Date.now(); san.innerHTML = '<div class="loading">Đang vào phòng…</div>'; }
    function nhan(d) {
      if (!alive() || !R) return;
      if (d.k === 'dong') { rung(); clearInterval(dong); dongPhong(san, d.m, menu); return; }
      if (d.k === 'mat') { var x = $('#dt-tt', san); if (x) x.textContent = 'Mất mạng, đang nối lại…'; return; }
      if (d.ds) R.ds = d.ds;
      if (d.k === 'phong') { R.toi = d.toi; R.chu = d.chu; R.tt = d.tt; R.ma = d.ma; R.soCau = d.soCau; R.may = d.may; R.xem = (d.ds.find(function (n) { return n.so === d.toi; }) || {}).xem; R.ten = d.ten; if (d.tt === 'cho') { if (!d.may) sanh(); } else if (d.cau) { cau(d.cau); } else if (d.kq) { cau({ i: d.kq.i, n: d.soCau, q: '', o: [], giay: d.giay, con: 0 }); kq(d.kq); } else het(); return; }
      if (d.k === 'nguoi') { var toi = d.ds.find(function (n) { return n.so === R.toi; }); if (toi) R.chu = !!toi.chu; if (R.tt === 'cho') sanh(); else veSong(); return; }
      if (d.k === 'cau') { R.tt = 'choi'; cau(d); } else if (d.k === 'dem') { var o = $('#dt-dem', san); if (o) o.textContent = d.da + '/' + d.can + ' thuyền đã trả lời'; }
      else if (d.k === 'kq') { R.tt = 'kq'; kq(d); } else if (d.k === 'het') { R.tt = 'het'; het(); } else if (d.k === 'moi') { R.tt = 'cho'; t0 = Date.now(); sanh(); } else if (d.k === 'bc') bay(san, d.so, d.e);
    }
    function sanh() {
      var ds = R.ds.filter(function (n) { return !n.xem; });
      san.innerHTML = '<section class="ol-sanh">' + oMoi(R.ma) + '<div class="ol-ben"><h2>Bến thuyền (' + ds.length + ')</h2>' + (ds.length ? '<ul class="ol-ds">' + ds.map(function (n) { return '<li data-so="' + n.so + '" class="' + (n.so === R.toi ? 'toi' : '') + (n.noi ? '' : ' mat') + '">' + thuyen(MAU[n.so % 8]) + '<b>' + esc(n.ten) + '</b>' + (R.chu && n.so !== R.toi ? '<button class="icon-btn" data-duoi="' + n.so + '" aria-label="Mời ' + esc(n.ten) + ' ra khỏi phòng">' + icon('x') + '</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="muted">Chưa có thuyền nào. Đọc mã phòng cho các bạn nhé.</p>') + '</div><div class="ol-day">' + (R.chu ? '<button class="btn primary lg" id="dt-bd"' + (ds.length ? '' : ' disabled') + '>' + icon('play') + 'Nổi trống, xuất phát</button>' : '<p class="ol-cho">Chờ chủ phòng nổi trống xuất phát…</p>') + nutBc() + '<p class="muted small" id="dt-tt">' + R.soCau + ' câu' + (R.ten ? ', ' + esc(R.ten) : '') + '</p></div></section>';
      noiMoi(san, R.ma, 'Đua thuyền rồng'); noiBc(san, P); var b = $('#dt-bd', san); if (b) b.onclick = function () { b.disabled = true; P.gui({ k: 'bat-dau' }); };
      $$('[data-duoi]', san).forEach(function (x) { x.onclick = function () { P.gui({ k: 'duoi', so: Number(x.dataset.duoi) }); }; });
    }
    function lan() { var ds = R.ds.filter(function (n) { return !n.xem; }).sort(function (a, b) { return b.diem - a.diem || a.so - b.so; }), k = innerWidth <= 640 || innerHeight < 700 ? 3 : 7, a = ds.slice(0, k); var toi = ds.find(function (n) { return n.so === R.toi; }); if (toi && a.indexOf(toi) < 0) a[k - 1] = toi; R.hang = ds; return a.sort(function (x, y) { return x.so - y.so; }); }
    function veSong() {
      var s = $('.song', san); if (!s) return; var a = lan(), max = (R.n || 10) * 175, co = {};
      a.forEach(function (n) { co[n.so] = 1; var e = $('[data-so="' + n.so + '"]', s), tl = Math.min(1, n.diem / max); if (!e) { e = document.createElement('div'); e.className = 'lan' + (n.so === R.toi ? ' toi' : ''); e.setAttribute('data-so', n.so); e.innerHTML = '<div class="tau">' + thuyen(MAU[n.so % 8]) + '<span></span></div><b class="lan-hang"></b>'; s.insertBefore(e, $('.song-dich', s)); } e.classList.toggle('mat', !n.noi); $('.tau', e).style.setProperty('--x', tl.toFixed(4)); $('.tau span', e).textContent = n.ten; $('.lan-hang', e).textContent = (R.hang.indexOf(n) + 1) + '. ' + n.diem; });
      $$('.lan', s).forEach(function (e) { if (!co[e.getAttribute('data-so')]) e.remove(); }); var k = $('#dt-con', san); if (k) k.textContent = R.hang.length > a.length ? 'và ' + (R.hang.length - a.length) + ' thuyền khác' : '';
    }
    function cau(d) {
      R.n = d.n; R.i = d.i; R.chon = null; U.mon(d.s || c.s); clearInterval(dong);
      if (!$('.song', san)) san.innerHTML = '<div class="song"><div class="song-dich" aria-hidden="true"></div></div><p class="muted small" id="dt-con"></p><section class="dt-hoi" aria-live="polite"></section>';
      veSong(); var h = $('.dt-hoi', san), han = Date.now() + d.con; if (innerWidth <= 640 && $('.song', san).getBoundingClientRect().top < 0) $('.song', san).scrollIntoView({ block: 'start' });
      h.innerHTML = '<div class="dt-dau"><b>Câu ' + (d.i + 1) + '/' + d.n + '</b><span class="dh"><i id="dt-dh"></i></span><span id="dt-dem" class="muted"></span></div>' + (d.q ? '<div class="q-text">' + fmt(d.q) + '</div>' + (d.img ? App.figs([d.img]) : '') : '') + '<div class="dt-pa' + (d.o.every(function (o) { return o.length <= 16; }) ? ' hai-cot' : '') + '">' + d.o.map(function (o, i) { return '<button class="dt-o m' + i + '" data-a="' + i + '"' + (R.xem ? ' disabled' : '') + '><b>' + CHU[i] + '</b><span>' + fmt(o) + '</span></button>'; }).join('') + '</div><p class="dt-tb" id="dt-tt"></p>';
      $$('.dt-o', h).forEach(function (b) { b.onclick = function () { if (R.chon !== null || R.tt !== 'choi') return; R.chon = Number(b.dataset.a); if (!P.gui({ k: 'tl', c: d.i, a: R.chon })) { R.chon = null; $('#dt-tt', san).textContent = 'Đang nối lại, em bấm lại sau một giây nhé.'; return; } b.classList.add('chon'); $$('.dt-o', h).forEach(function (x) { x.disabled = true; }); $('#dt-tt', san).textContent = 'Đã trả lời, chờ các thuyền khác…'; K.am('lat'); }; });
      var th = $('#dt-dh', h), tong = d.giay * 1000; dong = setInterval(function () { if (!alive() || !th.isConnected) { clearInterval(dong); return; } var con = Math.max(0, han - Date.now()); th.style.width = Math.min(100, con / tong * 100) + '%'; th.parentNode.classList.toggle('gap', con < 4000); if (!con) clearInterval(dong); }, 100);
    }
    function kq(d) {
      clearInterval(dong); var t = (d.them || {})[R.toi], dung = t && t[1] > 0; $$('.dt-o', san).forEach(function (b, i) { b.disabled = true; b.classList.toggle('dung', i === d.a); if (t && t[0] === i && i !== d.a) b.classList.add('sai'); else if (i !== d.a) b.classList.add('mo'); });
      var o = $('#dt-tt', san); if (o) o.innerHTML = (R.xem ? '' : dung ? '<b class="ok">Đúng! +' + t[1] + ' điểm.</b> ' : t && t[0] >= 0 ? '<b class="no">Chưa đúng.</b> ' : '<b class="no">Hết giờ.</b> ') + (d.e ? '<span class="dt-e">' + fmt(d.e) + '</span>' : '') + (R.chu ? ' <button class="btn sm ghost" id="dt-tiep">' + (d.cuoi ? 'Xem kết quả' : 'Câu tiếp') + '</button>' : '');
      if (o && innerWidth <= 640) o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (!R.xem) K.am(dung ? 'dung' : 'sai'); veSong(); $$('.tau', san).forEach(function (x) { x.classList.add('cheo-on'); setTimeout(function () { x.classList.remove('cheo-on'); }, 1500); }); var n = $('#dt-tiep', san); if (n) n.onclick = function () { n.disabled = true; P.gui({ k: 'tiep' }); };
    }
    function het() {
      clearInterval(dong); var ds = R.ds.filter(function (n) { return !n.xem; }).sort(function (a, b) { return b.diem - a.diem || a.so - b.so; }), toi = ds.findIndex(function (n) { return n.so === R.toi; }), m = ds[toi], a = [ds[1], ds[0], ds[2]];
      if (m) K.luuKq('Đua thuyền rồng', m.dung, R.n || 10, t0, R.may ? { thang: toi === 0 ? 10 : 0 } : { hang: toi + 1, nguoi: ds.length });
      san.innerHTML = '<section class="kt-tro"><p class="kt-to">' + (toi === 0 ? 'Thuyền em về nhất!' : toi > 0 ? 'Em về thứ ' + (toi + 1) + ' trên ' + ds.length + ' thuyền' : ds[0] ? esc(ds[0].ten) + ' về nhất!' : 'Hết cuộc đua') + '</p><div class="buc">' + a.map(function (n, i) { var h = [2, 1, 3][i]; return n ? '<div class="buc-o h' + h + (n.so === R.toi ? ' toi' : '') + '"><b>' + esc(n.ten) + '</b><span>' + n.diem + ' điểm<br>đúng ' + n.dung + ' câu</span><i>' + h + '</i></div>' : '<div class="buc-o"></div>'; }).join('') + '</div>' + (ds.length > 3 ? '<ol class="dt-bang" start="4">' + ds.slice(3).map(function (n) { return '<li class="' + (n.so === R.toi ? 'toi' : '') + '">' + esc(n.ten) + ' <span>' + n.diem + ' điểm, đúng ' + n.dung + '</span></li>'; }).join('') + '</ol>' : '') +
        '<div class="row-gap">' + (R.may ? '<button class="btn primary lg" id="dt-lai">' + icon('reset') + 'Đua lại</button>' : R.chu ? '<button class="btn primary lg" id="dt-van">' + icon('reset') + 'Đua ván nữa cùng phòng</button>' : '<p class="ol-cho">Chờ chủ phòng mở ván mới…</p>') + '<button class="btn ghost lg" id="dt-ve">Về màn hình đầu</button></div></section>';
      if (toi === 0) { K.phaoGiay(san); K.am('thang'); } var l = $('#dt-lai', san) || $('#dt-ve', san); if (l) l.onclick = menu; $('#dt-ve', san).onclick = menu; var v = $('#dt-van', san); if (v) v.onclick = function () { P.gui({ k: 'van-moi', xao: true }); };
    }
  };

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
      var t = S.het === V.toi, h = S.het === 3; K.luuKq(O.ten, 0, 1, t0, V.kieu === 'may' ? { thang: t ? 5 * V.muc : 0 } : { hang: t ? 1 : 2, nguoi: 2 }); if (t) { K.phaoGiay(san); K.am('thang'); } else K.am(h ? 'dung' : 'sai'); if (t && V.kieu === 'may') K.kyLuc('co_' + O.tro + '_' + V.muc, S.nuoc, true);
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

  /* ===== Đúng hay sai, 60 giây ===== */
  K.CHOI['dung-sai'] = async function (san, c, alive) {
    var data = await App.Lessons.load(c.g, c.s), ds = []; App.Lessons.allQuestions(data).forEach(function (q) { if (q.t !== 'tf' || q.img || /(xét tính|đúng hay sai|đúng, sai|mệnh đề nào|phát biểu nào)/i.test(q.q) === false && q.q.length > 90) return; var chung = /^(đúng hay sai|xét tính đúng,? ?sai|các (câu|phát biểu) sau đúng hay sai)[^,]{0,25}[?:.]?$/i.test(q.q.trim()); q.o.forEach(function (o, i) { if (o.length <= 130 && typeof q.a[i] === 'boolean') ds.push({ de: chung ? '' : q.q, q: o, a: q.a[i], e: q.e }); }); });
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
  var DUONG = { thuyen: 'dua-thuyen', caro: 'ca-ro', anquan: 'o-an-quan' };
  App.vaoPhong = async function (ma) { ma = String(ma || '').replace(/\D/g, ''); if (ma.length !== 6) throw loiND('Mã phòng gồm 6 chữ số.'); var j = await hoi('GET', '/v1/choi/phong?ma=' + ma); App.S.vaoPhong = ma; var toi = 'trochoi/' + DUONG[j.tro]; if (location.hash === '#' + toi) App.rerender(); else App.go(toi); };
  App.coPhong = coMang;
  App.views.phong = async function (main, alive) {
    main.innerHTML = '<div class="page narrow"><div class="loading">Đang tìm phòng…</div></div>';
    try { await App.vaoPhong(App.routeArg); } catch (e) { if (alive()) main.innerHTML = '<div class="page narrow"><section class="card"><h1>Chưa vào được phòng</h1><p>' + esc(e.userMessage || e.message) + '</p><div class="row-btns"><a class="btn primary" href="#trochoi">Mở khu Trò chơi</a></div></section></div>'; }
  };
})();
