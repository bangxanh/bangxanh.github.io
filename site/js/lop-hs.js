/* Bảng Xanh – Lớp học của học sinh: việc thầy cô giao được làm ngay tại đây, không phải sang mục khác.
   Đường dẫn #lophoc/<lớp>/viec/<bài giao>/<trang> mở trang làm bài, bài học, trò chơi bên trong khung của lớp. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, G = App.GB;
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function tenLop(l) { return G.tenLop(typeof l === 'string' ? l : l.ten); }

  /* ---------- Bài đang làm dở của lớp: giữ lại khi tải lại trang hoặc lỡ thoát ra ---------- */
  function kLuu() { return 'bx_lam_' + (App.user && App.user.id); }
  App.luuBaiDo = function (R) { try { if (!R || R.result) localStorage.removeItem(kLuu()); else localStorage.setItem(kLuu(), JSON.stringify(R)); } catch (e) { /* bộ nhớ đầy: vẫn làm tiếp được */ } };
  App.baiDo = function (goc) { try { var R = JSON.parse(localStorage.getItem(kLuu()) || 'null'); return R && R.goc === goc && Array.isArray(R.qs) && Date.now() - R.t0 < 2 * 86400000 ? R : null; } catch (e) { return null; } };

  /* ---------- Chưa vào lớp nào ---------- */
  function chuaLop(main, moi) {
    main.innerHTML = '<div class="page narrow"><header class="page-head"><div><h1>Lớp học của tôi</h1><p class="muted">Vào lớp để nhận bài, nhiệm vụ của thầy cô và thi đua với các bạn.</p></div></header>' + moi.map(function (x) { return '<div class="callout luu-y"><span><b>' + esc(x.gv) + '</b> mời em vào <b>' + esc(tenLop(x)) + '</b>.</span><span class="row-btns">' + App.nutLoiMoi(x) + '</span></div>'; }).join('') +
      '<section class="card"><h2>Vào lớp bằng mã</h2><form id="lh-ma" class="stack"><label class="field"><span>Mã lớp gồm 6 kí tự thầy cô đưa cho em</span><input class="input mono sl-nhap" id="lh-m" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" required></label><div><button class="btn primary" type="submit">Tìm lớp</button></div></form></section></div>';
    App.noiLoiMoi(main, function () { App.rerender(); }); $('#lh-ma').onsubmit = function (e) { e.preventDefault(); App.go('thamgia/' + $('#lh-m').value.toUpperCase().replace(/[^0-9A-Z]/g, '')); };
  }
  function dau(l, lops, tab, can) {
    return '<header class="lh-dau"><div class="lh-ten"><h1>' + esc(tenLop(l)) + '</h1><p>Lớp của ' + esc(l.gv) + '</p></div>' + (lops.length > 1 ? '<nav class="lh-lop" aria-label="Đổi lớp">' + lops.map(function (x) { return '<a href="#lophoc/' + esc(x.id) + '"' + (x.id === l.id ? ' class="on" aria-current="true"' : '') + '>' + esc(tenLop(x)) + '</a>'; }).join('') + '</nav>' : '') + '</header>' +
      '<div class="tabs" role="tablist">' + [['viec', 'Việc cần làm' + (can ? ' (' + can + ')' : ''), 'note', ''], ['phong', 'Phòng học', 'exam', '/phong'], ['dua', 'Xếp hạng', 'trophy', '/dua']].filter(function (t) { return t[0] !== 'phong' || App.phongHs; }).map(function (t) { return '<a class="tab ' + (t[0] === tab ? 'on' : '') + '" href="#lophoc/' + esc(l.id) + t[3] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + icon(t[2]) + t[1] + '</a>'; }).join('') + '</div>';
  }
  App.dauLopHs = dau;

  App.lopHs = async function (main, alive) {
    if (App.isGuest() || App.store.mode !== 'cloud') { App.S.sauVao = 'lophoc' + (App.routeArg ? '/' + App.routeArg : ''); App.showAuth('login', 'hs'); return; }
    var p = String(App.routeArg || '').split('/'), all = await App.lopToi(!p[1]); if (!alive()) return;
    var lops = all.filter(function (l) { return !l.moi; }), moi = all.filter(function (l) { return l.moi; }); if (!lops.length) return chuaLop(main, moi);
    var l = lops.find(function (x) { return x.id === p[0]; }) || lops.find(function (x) { return x.id === App.S.lopHs; }) || lops[0]; App.S.lopHs = l.id;
    if (p[1] === 'viec' && p[2]) return p[3] ? trongLop(main, alive, l, p[2], p.slice(3)) : motViec(main, alive, l, p[2]);
    if (p[1] === 'phong' && App.phongHs) return App.phongHs(main, alive, l, lops, p.slice(2));
    if (p[1] === 'dua') { main.innerHTML = '<div class="page">' + dau(l, lops, 'dua') + '<div id="lh-xh"></div></div>'; return App.oXepHang($('#lh-xh'), alive, { o: l.id, co: true }); }
    var ds = (await App.demNv(true)).filter(function (b) { return b.lopId === l.id; }); if (!alive()) return;
    var can = ds.filter(function (b) { return !G.xong(b); }).sort(function (a, b) { return (a.han || 9e15) - (b.han || 9e15); }), da = ds.filter(G.xong);
    main.innerHTML = '<div class="page">' + dau(l, lops, 'viec', can.length) + moi.map(function (x) { return '<div class="callout luu-y"><span><b>' + esc(x.gv) + '</b> mời em vào <b>' + esc(tenLop(x)) + '</b>.</span><span class="row-btns">' + App.nutLoiMoi(x) + '</span></div>'; }).join('') + '<div id="lh-phong"></div>' +
      (ds.length ? '<section class="card"><h2>' + (can.length ? 'Cần làm' : 'Em đã làm xong hết') + '</h2>' + (can.length ? '<ul class="gb-ds">' + can.map(G.dongHs).join('') + '</ul>' : '<p class="muted">Giỏi lắm! Khi thầy cô giao thêm, chuông ở góc trên sẽ báo em.</p>') + '</section>' + (da.length ? '<section class="card"><h2>Đã xong (' + da.length + ')</h2><ul class="gb-ds">' + da.map(G.dongHs).join('') + '</ul></section>' : '')
        : '<section class="card"><h2>Chưa có việc nào</h2><p>Khi thầy cô giao bài tập, bài học hoặc nhiệm vụ, việc đó hiện ở đây và chuông ở góc trên sẽ báo em.</p></section>') + '</div>';
    App.noiLoiMoi(main, function () { App.rerender(); }); if (App.oPhongMo) App.oPhongMo($('#lh-phong'), l).catch(function () { /* mất mạng */ });
  };

  function khongThay(main, l) { main.innerHTML = '<div class="page narrow"><section class="card"><h1>Không thấy việc này</h1><p>Thầy cô đã xóa, hoặc việc này không giao cho em.</p><p><a class="btn primary" href="#lophoc/' + esc(l.id) + '">Về lớp</a></p></section></div>'; }
  function bang(b, mon, duoi) { return '<section class="bang"><div class="bang-mat"><p class="bang-ngay">' + esc(tenLop(b.lop)) + (b.han ? ', ' + G.nho(G.conLai(b.han)) : '') + '</p>' + (mon ? '<p class="bang-mon">' + esc(mon) + '</p>' : '') + '<h1 class="bang-bai">' + esc(b.ten) + '</h1><p class="bang-loi">' + duoi + '</p></div><div class="bang-mang" aria-hidden="true"><i class="phan trang"></i><i class="phan vang"></i><i class="phan hong"></i><i class="khan"></i></div></section>'; }

  /* ---------- Một việc: xem lời dặn, bắt đầu làm ---------- */
  async function motViec(main, alive, l, id) {
    var b = (await App.demNv(true)).find(function (x) { return x.id === id; }); if (!alive()) return; if (!b) return khongThay(main, l); U.mon(b.mon);
    var goc = 'lophoc/' + l.id + '/viec/' + id, do_ = b.loai === 'de' ? App.baiDo(goc) : null, xg = G.xong(b), het = G.het(b), ve = '<a class="sl-ve toi" href="#lophoc/' + esc(l.id) + '">' + icon('left') + 'Về ' + esc(tenLop(l)) + '</a>';
    if (b.loai === 'nv') return nhiemVu(main, alive, l, b, ve);
    var con = do_ && do_.limit ? do_.limit - Math.round((Date.now() - do_.t0) / 1000) : 0;
    main.innerHTML = '<div class="page narrow">' + ve + bang(b, G.monLop(b), b.loai === 'bai' ? 'Bài học' : b.so + ' câu' + (b.tg ? ', ' + b.tg + ' phút' : ', không giới hạn thời gian')) +
      '<section class="card">' + (b.ghi ? '<p><b>Thầy cô dặn:</b> ' + esc(b.ghi) + '</p>' : '') + (xg ? '<p>Em đã ' + (b.loai === 'bai' ? 'học xong' : 'nộp ' + b.da + ' lượt') + (b.diem === null ? '.' : ', điểm cao nhất <b class="score ' + U.scoreClass(b.diem) + '">' + U.num(b.diem, 2) + '</b>.') + '</p>' : '') +
      (b.loai === 'bai' ? '<p class="muted">Đọc bài, làm câu luyện tập rồi bấm "Đánh dấu đã học". Thầy cô sẽ thấy em học xong.</p>' : '<p class="muted">' + (b.lan ? 'Được làm ' + b.lan + ' lượt, lấy điểm cao nhất.' : 'Làm lại được nhiều lần, lấy điểm cao nhất.') + (b.xem ? ' Nộp xong xem lời giải ngay.' : ' Lời giải mở sau khi hết hạn.') + ' Bài đạt từ 5 điểm được thêm 10 điểm học tập.</p>') +
      '<div class="row-btns">' + (b.loai === 'bai' ? '<a class="btn primary lg" href="#' + goc + '/bai/' + esc(b.de) + '">' + icon('book') + (xg ? 'Xem lại bài học' : 'Vào bài học') + '</a>' : do_ ? '<a class="btn primary lg" href="#' + goc + '/quiz">' + icon('play') + 'Làm tiếp' + (con > 0 ? ', còn ' + U.dur(con) : '') + '</a>' : '<button class="btn primary lg" id="bg-lam"' + (het ? ' disabled' : '') + '>' + icon('play') + (het ? 'Đã hết lượt làm' : xg ? 'Làm lại' : 'Bắt đầu làm bài') + '</button>') + (b.loai === 'de' && xg && (b.xem || b.han && b.han < Date.now()) ? '<button class="btn ghost lg" id="bg-xem">Xem lại bài làm</button>' : '') + '</div></section><div id="bg-giai"></div></div>';
    var nx = $('#bg-xem'); if (nx) nx.onclick = async function () { nx.disabled = true; try { var x = await goi('GET', '/v1/bai-giao/xem?id=' + encodeURIComponent(b.id)), D = {}; x.qs.forEach(function (q, i) { var c = x.ct[i]; if (c) D[q.id] = { qid: q.id, ok: c.ok, pts: Math.round(c.d * window.Grade.maxPoints(q) * 100) / 100, given: c.g }; }); $('#bg-giai').innerHTML = '<section class="card"><h2>Bài làm điểm cao nhất của em</h2>' + App.reviewList(x.qs, D) + '</section>'; $('#bg-giai').scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) { nx.disabled = false; App.fail(e); } };
    var n = $('#bg-lam'); if (n) n.onclick = async function () { n.disabled = true; try { var d = await goi('GET', '/v1/bai-giao/de?id=' + encodeURIComponent(b.id)); App.startRun({ mode: 'giao', giaoId: b.id, title: d.ten, qs: d.qs, limit: d.tg * 60, g: d.grade, s: d.mon }); } catch (e) { n.disabled = false; App.fail(e); } };
  }

  /* ---------- Nhiệm vụ: làm ngay tại đây, trang tự đếm ---------- */
  async function nhiemVu(main, alive, l, b, ve) {
    var v = b.nv, xg = G.xong(b), co = xg ? v.n : b.dung || 0, g = App.user.grade || b.grade || l.grade || 6, goc = '#lophoc/' + l.id + '/viec/' + b.id, mons = App.DeMoi.monCua(g), F = App.S.nvLam || (App.S.nvLam = { n: 10 }); if (!v.s && mons.indexOf(F.s) < 0) F.s = mons[0];
    var s = v.s || F.s, lam = { cau: 1, tam: 1, phan: 1, ngay: 1 }[v.k];
    main.innerHTML = '<div class="page narrow">' + ve + bang(b, 'Nhiệm vụ', xg ? 'Em đã hoàn thành!' : v.n > 1 ? 'Được ' + co + '/' + v.n + ' ' + G.NV[v.k][1] : 'Làm xong nhớ báo thầy cô nhé') +
      '<section class="card">' + (b.ghi ? '<p><b>Thầy cô dặn:</b> ' + esc(b.ghi) + '</p>' : '') + (v.n > 1 ? '<span class="bar cao"><i style="width:' + Math.round(co / v.n * 100) + '%"></i></span><p class="muted">Trang tự đếm từ lúc thầy cô giao (' + G.luc(b.at) + ') và báo cho thầy cô.</p>' : '') +
      (v.k === 'viet' && !xg ? '<div><button class="btn primary lg" id="nv-xong">' + icon('check') + 'Em đã làm xong</button></div>' : '') + '</section>' +
      (xg ? '' : (lam || v.k === 'hoc') ? '<section class="card"><h2>' + (v.k === 'hoc' ? 'Chọn bài để học' : v.k === 'ngay' ? 'Làm vài câu để tính ngày hôm nay' : 'Làm bài ngay') + '</h2>' + (v.s ? '' : '<div class="chips" role="group" aria-label="Môn">' + mons.map(function (m) { return '<button class="chip ' + (m === s ? 'on' : '') + '" data-m="' + m + '">' + esc(App.subjShort(m, g)) + '</button>'; }).join('') + '</div>') +
        (lam ? '<div class="nv-lam"><div class="seg" role="group" aria-label="Số câu">' + [5, 10, 20].map(function (n) { return '<button class="seg-btn ' + (n === F.n ? 'on' : '') + '" data-n="' + n + '">' + n + ' câu</button>'; }).join('') + '</div><button class="btn primary lg" id="nv-lam">' + icon('play') + 'Làm ' + F.n + ' câu ' + esc(App.subjShort(s, g)) + '</button></div>' : '<div id="nv-hoc"><div class="loading small">Đang tải…</div></div>') + '</section>'
        : v.k === 'choi' ? '<section class="card"><h2>Chọn trò chơi</h2><div class="choi-nhanh">' + ['dua-thuyen', 'leo-nui', 'dung-sai', 'mua-tinh', 'ca-ro', 'o-an-quan', 'lat-the', 'doan-tu'].map(function (id) { var t = App.TRO.find(function (x) { return x.id === id; }); return t ? '<a class="tro" href="' + goc + '/trochoi/' + id + '" style="--c:' + t.mau + '">' + App.tranhTro(id) + '<span><b>' + t.ten + '</b><small>' + t.mo + '</small></span></a>' : ''; }).join('') + '</div></section>' : '') + '</div>';
    $$('[data-m]', main).forEach(function (x) { x.onclick = function () { F.s = x.dataset.m; App.rerender(); }; }); $$('[data-n]', main).forEach(function (x) { x.onclick = function () { F.n = Number(x.dataset.n); App.rerender(); }; });
    var nl = $('#nv-lam'); if (nl) nl.onclick = async function () { nl.disabled = true; try { var qs = await App.layCauLuyen(g, s, F.n); if (!qs.length) throw new Error('Môn này chưa đủ câu hỏi.'); App.startRun({ mode: 'practice', title: 'Luyện tập ' + App.subjShort(s, g) + ' ' + g + ', ' + qs.length + ' câu', qs: qs, limit: 0, g: g, s: s }); } catch (e) { nl.disabled = false; App.fail(e); } };
    var nx = $('#nv-xong'); if (nx) nx.onclick = async function () { nx.disabled = true; try { await goi('POST', '/v1/bai-giao/tien-do', { id: b.id, co: 1 }); App._giao = null; U.toast('Đã báo thầy cô: em làm xong.', 'ok'); App.rerender(); } catch (e) { nx.disabled = false; App.fail(e); } };
    var h = $('#nv-hoc'); if (h) { var data = await App.Lessons.load(g, s); if (!alive()) return; var ds = App.Lessons.flat(data).filter(function (x) { return !App.isLessonDone(x.l.id); }); h.innerHTML = ds.length ? '<ul class="plain-list">' + ds.slice(0, 12).map(function (x) { return '<li><a class="pl-row" href="' + goc + '/bai/' + esc(x.l.id) + '"><span class="dot" style="background:' + App.SUBJ_COLOR[s] + '"></span><span><b>' + esc((x.l.n ? x.l.n + '. ' : '') + x.l.t) + '</b><small>' + esc(x.u.t) + '</small></span></a></li>'; }).join('') + '</ul>' : '<p class="muted">Em đã học hết các bài môn này. Chọn môn khác nhé.</p>'; }
  }

  /* ---------- Khung của lớp quanh trang làm bài, bài học, trò chơi ---------- */
  async function trongLop(main, alive, l, id, sub) {
    var goc = 'lophoc/' + l.id + '/viec/' + id, ds = await App.baiGiao(), b = ds.find(function (x) { return x.id === id; }); if (!alive()) return; if (!b) return khongThay(main, l);
    if (!App.trangTrong(sub[0]) || !App.views[sub[0]]) { location.replace('#' + goc); return; }
    main.innerHTML = '<div class="lop-thanh"><a href="#' + esc(goc) + '" class="lop-ve">' + icon('left') + '<span><b>' + esc(b.ten) + '</b><small>' + esc(tenLop(l)) + (b.han ? ', ' + G.nho(G.conLai(b.han)) : '') + '</small></span></a><span id="lop-td">' + tienDo(b) + '</span></div><div id="lop-trong"><div class="page"><div class="loading">Đang tải…</div></div></div>';
    App.routeArg = decodeURIComponent(sub.slice(1).join('/')); document.body.setAttribute('data-trang', sub[0] === 'quiz' ? 'lophoc' : sub[0]); await App.views[sub[0]]($('#lop-trong'), alive);
  }
  function tienDo(b) { return G.xong(b) ? '<span class="pill green">' + icon('check') + 'Đã xong</span>' : b.loai === 'nv' && b.nv.n > 1 ? '<span class="nv-td"><span class="bar"><i style="width:' + Math.round((b.dung || 0) / b.nv.n * 100) + '%"></i></span><b>' + (b.dung || 0) + '/' + b.nv.n + '</b></span>' : ''; }
  document.addEventListener('bx:hoc', function () { if (!App.vung) return; var id = App.vung.goc.split('/')[3]; setTimeout(async function () { var el = $('#lop-td'); if (!el) return; try { var b = (await App.baiGiao()).find(function (x) { return x.id === id; }); if (b && el.isConnected) el.innerHTML = tienDo(b); } catch (e) { /* mất mạng */ } }, 4200); });
})();
