/* Bảng Xanh – Đề mới mỗi ngày: mỗi lớp, mỗi môn một đề. Cùng một ngày thì cả nước cùng một đề (sinh theo "hạt" là ngày).
   Câu lấy lần lượt cho tới hết kho rồi mới quay lại; khoảng một nửa là câu tự sinh (đổi số liệu, đổi dữ kiện) nên không lặp. Mặc định ra đề tới đâu học tới đó. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon;
  var GOC = Date.UTC(2026, 11, 1);
  function hat(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h || 1; }
  function may(h) { var x = h >>> 0 || 1; return function () { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }
  function xao(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function soNgay(k) { var p = k.split('-').map(Number); return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - GOC) / 86400000); }
  function vn(k) { var p = k.split('-'); return p[2] + '/' + p[1]; }

  /* Khung đề: [nhiều lựa chọn, đúng sai, trả lời ngắn, phút] */
  function khung(g, s) {
    if (g <= 5) return [8, 1, 6, 25];
    if (g <= 9) return s === 'toan' ? [12, 2, 6, 45] : s === 'anh' ? [16, 1, 8, 45] : [14, 2, 6, 40];
    return s === 'toan' ? [12, 4, 6, 90] : s === 'anh' ? [20, 2, 8, 50] : s === 'van' ? [14, 3, 6, 45] : [18, 4, 6, 50];
  }
  /* Phần chương trình đã học tính tới ngày k: năm học 35 tuần từ 5/9, nghỉ hè thì cả năm */
  function tienDo(k) { var p = k.split('-').map(Number), d = Date.UTC(p[0], p[1] - 1, p[2]), nam = p[1] >= 9 ? p[0] : p[0] - 1, t = (d - Date.UTC(nam, 8, 5)) / (37 * 7 * 86400000); return p[1] >= 6 && p[1] <= 8 || t >= 1 ? 1 : Math.max(0.08, t); }

  /* Từ một câu nối cột làm thêm câu chọn vế đúng; từ câu đúng/sai có đúng một ý khác biệt làm câu chọn phát biểu */
  function bienThe(q) {
    var ra = [];
    if (q.t === 'match' && q.o && q.r && q.o.length >= 3) {
      var khac = q.r.filter(function (x, i) { return q.r.indexOf(x) === i; }); if (khac.length < Math.min(4, q.r.length) || khac.length < 3) return ra;
      q.o.forEach(function (o, i) { ra.push({ id: q.id + '~' + i, t: 'mc', q: (/^(Nối|Ghép) (mỗi|các) (ý|vế|mục|nội dung) (ở )?cột|cột (A|trái)/i.test(q.q) ? 'Ý nào dưới đây phù hợp với "' + o + '"?' : q.q.replace(/[:.]?\s*$/, '.') + '\nÝ nào ghép đúng với "' + o + '"?'), o: khac, a: khac.indexOf(q.r[i]), e: q.e || o + ' ghép với ' + q.r[i] + '.', g: q.g, s: q.s, lesson: q.lesson, img: q.img, dao: 1 }); });
    } else if (q.t === 'tf' && q.o.length === 4 && !q.img) {
      var d = q.a.filter(Boolean).length; if (d === 1 || d === 3) { var v = d === 1; ra.push({ id: q.id + '~v', t: 'mc', q: q.q.replace(/[:.]?\s*$/, '.') + '\nPhát biểu nào dưới đây ' + (v ? 'đúng' : 'sai') + '?', o: q.o, a: q.a.indexOf(v), e: q.e, g: q.g, s: q.s, lesson: q.lesson, dao: 1, trung: q.id }); }
    }
    return ra;
  }
  /* Từ vựng Tiếng Anh nằm sẵn trong phần lý thuyết: **library** (thư viện). Mỗi ngày bốc từ khác, phương án khác. */
  function tuVung(data, phan) {
    var ra = [], co = {};
    function them(tu, ng, l, g) { tu = tu.trim(); ng = ng.trim(); if (!/[à-ỹđ]|^(vở|bơ|mưa|xe|nho|sao|voi|cua|ngô|tay|chân|cam|chanh)/i.test(ng) || ng.length > 40 || /[=/→:;]|quá khứ|số nhiều|dạng|danh từ|tính từ|động từ|trạng từ|người nói/i.test(ng) || co[tu.toLowerCase()] || co[ng.toLowerCase()]) return; co[tu.toLowerCase()] = co[ng.toLowerCase()] = 1; ra.push({ tu: tu, ng: ng, bai: l.id, gan: g }); }
    data.books.forEach(function (b) { var L = [].concat.apply([], b.units.map(function (u) { return u.lessons; })), n = Math.max(2, Math.ceil(L.length * phan)); L.slice(0, n).forEach(function (l, i) { (l.theory || []).forEach(function (t) { var tv = /từ vựng|vocabulary|từ và cụm từ/i.test(t.h); t.pts.forEach(function (d) {
      var m = tv && d.match(/^\*\*([A-Za-z][A-Za-z' -]{1,28})\*\*(?:\s*\/[^/]+\/)?\s*(?:\([a-z./ ]{1,8}\))?\s*:\s*([^:;=]{2,60})$/), re = /\*\*([A-Za-z][A-Za-z' -]{1,28})\*\*(?:\s*\/[^/]+\/)?\s*\(([^()]{2,40})\)/g;
      if (m) them(m[1], m[2].replace(/\s*\([^)]*\)/g, '').replace(/[.,]\s*$/, ''), l, i / n); else while ((m = re.exec(d))) them(m[1], m[2], l, i / n);
    }); }); }); });
    return ra;
  }
  function cauTu(V, r, t, g) {
    var x = V.sort(function (a, b) { return b.w - a.w; }).find(function (v) { return !v.dung && (t === 'mc' || /^[a-z]{3,11}$/.test(v.tu)); }); if (!x) return null; x.dung = 1;
    if (t === 'sa') return { id: 'V:' + x.tu, t: 'sa', q: 'Viết từ tiếng Anh có nghĩa là "' + x.ng + '" (' + x.tu.length + ' chữ cái, bắt đầu bằng chữ "' + x.tu[0] + '").', o: [], a: [x.tu], e: '**' + x.tu + '**: ' + x.ng + '.', g: g, s: 'anh', lesson: x.bai };
    var xuoi = r() < 0.5, khac = xao(V.filter(function (v) { return v !== x; }), r).slice(0, 3); if (khac.length < 3) return null; var o = xao([x].concat(khac), r);
    return { id: 'V:' + x.tu + (xuoi ? '1' : '2'), t: 'mc', q: xuoi ? 'Từ **' + x.tu + '** có nghĩa là gì?' : 'Từ hoặc cụm từ nào có nghĩa là "' + x.ng + '"?', o: o.map(function (v) { return xuoi ? v.ng : v.tu; }), a: o.indexOf(x), e: '**' + x.tu + '**: ' + x.ng + '.', g: g, s: 'anh', lesson: x.bai };
  }
  function khoTheo(data, g, s, phan) {
    var ds = [], bai = [];
    data.books.forEach(function (b) { var L = [].concat.apply([], b.units.map(function (u) { return u.lessons; })), n = Math.max(2, Math.ceil(L.length * phan)); L.slice(0, n).forEach(function (l, i) { if (!l.qs || !l.qs.length) return; bai.push({ id: l.id, gan: i / n }); l.qs.forEach(function (q) { ds.push(q); bienThe(q).forEach(function (x) { ds.push(x); }); }); }); });
    return { ds: ds, bai: bai };
  }
  /* Xếp kho thành hàng dài, các bài xen kẽ nhau; mỗi vòng một thứ tự khác */
  function hang(ds, khoa) {
    var r = may(hat(khoa)), theo = {}; xao(ds, r).forEach(function (q) { (theo[q.lesson || ''] = theo[q.lesson || ''] || []).push(q); });
    var ks = xao(Object.keys(theo), r), ra = []; while (ks.length) ks = ks.filter(function (k) { ra.push(theo[k].pop()); return theo[k].length; }); return ra;
  }
  function lay(ds, n, ngay, khoa, bo) {
    if (!n || !ds.length) return []; var L = Math.max(1, Math.floor(ds.length / n)), vong = Math.floor(ngay / L), h = hang(ds, khoa + '|' + vong), i = (ngay % L) * n, ra = [];
    for (var j = 0; j < h.length && ra.length < n; j++) { var q = h[(i + j) % h.length], m = q.trung || q.id.split('~')[0], c = q.q + '|' + (q.t === 'mc' ? q.o.slice().sort().join('|') : ''); if (bo[m] || bo[c]) continue; bo[m] = bo[c] = 1; ra.push(q); }
    return ra;
  }
  function daoPa(q, r) { if (!q.dao) return q; var o = xao(q.o.map(function (x, i) { return [x, i === q.a]; }), r).slice(0), d = o.find(function (x) { return x[1]; }), c = xao([d].concat(o.filter(function (x) { return !x[1]; }).slice(0, 3)), r); return { id: q.id, t: 'mc', q: q.q, o: c.map(function (x) { return x[0]; }), a: c.indexOf(d), e: q.e, g: q.g, s: q.s, lesson: q.lesson, img: q.img }; }
  async function tao(k, g, s, caNam) {
    var data = await App.Lessons.load(g, s), kg = khung(g, s), khoa = g + s + (caNam ? 'n' : 't'), ngay = soNgay(k), kho = khoTheo(data, g, s, caNam ? 1 : tienDo(k)), bo = {}, r = may(hat(k + khoa)), qs = [], sinhTu = { mc: [], sa: [], tf: [] };
    if (s === 'anh') { var V = tuVung(data, caNam ? 1 : tienDo(k)); if (V.length >= 12) { V.forEach(function (v) { v.w = r() * (0.6 + v.gan); }); [['mc', Math.round(kg[0] * 0.35)], ['sa', Math.round(kg[2] * 0.4)]].forEach(function (y) { for (var i = 0; i < y[1]; i++) { var q = cauTu(V, r, y[0], g); if (q) sinhTu[y[0]].push(q); } }); } }
    /* Câu tự sinh (đổi số liệu, đổi dữ kiện) chiếm khoảng một nửa đề, ưu tiên bài học gần đây; mỗi mẫu chỉ dùng một lần */
    var sinh = s === 'anh' ? sinhTu : { mc: [], sa: [], tf: [] }, phanSinh = { toan: 0.65, khtn: 0.5, khxh: 0.4, van: 0.45, anh: 0.75 }[s] || 0.5;
    if (App.Sinh) mauTheo(kho.bai, r).forEach(function (m) { var can = Math.ceil(kg[m.t === 'mc' ? 0 : m.t === 'tf' ? 1 : 2] * phanSinh); if (sinh[m.t].length < can) { var q = App.Sinh.dung(m.m, 1 + Math.floor(r() * 99998), m.b); if (q) sinh[m.t].push(q); } });
    ['mc', 'tf', 'sa'].forEach(function (t, i) { var co = kho.ds.filter(function (q) { return q.t === t; }), a = lay(co, kg[i] - sinh[t].length, ngay, khoa + t, bo); qs = qs.concat(xao(sinh[t].concat(a), r)); });
    var thieu = kg[0] + kg[1] + kg[2] - qs.length; if (thieu > 0) { var them = lay(kho.ds.filter(function (q) { return q.t === 'mc'; }), thieu, ngay + 7, khoa + 'bu', bo); qs = qs.filter(function (q) { return q.t === 'mc'; }).concat(them, qs.filter(function (q) { return q.t !== 'mc'; })); }
    qs = qs.map(function (q) { return daoPa(q, r); });
    return { k: k, g: g, s: s, ten: tenDe(k, g, s, caNam), qs: qs, tg: kg[3] };
  }
  /* Các mẫu câu tự sinh của những bài đã cho, xếp ngẫu nhiên có ưu tiên bài gần đây; mỗi mẫu một lần, kèm bài học đi với nó */
  function mauTheo(bai, r) {
    var co = {}; bai.forEach(function (b) { App.Sinh.mauCua(b.id).forEach(function (m) { var w = r() * (0.6 + (b.gan === undefined ? 0.5 : b.gan)); if (!co[m] || co[m].w < w) co[m] = { m: m, t: App.Sinh.MAU[m].t, w: w, b: b.id }; }); });
    return Object.keys(co).map(function (m) { return co[m]; }).sort(function (a, b) { return b.w - a.w; });
  }
  App.mauTheo = mauTheo;
  /* Vài câu luyện ngay trong lớp: ưu tiên câu tự sinh; tránh các câu vừa làm */
  App.layCauLuyen = async function (g, s, n, bai) {
    var data = await App.Lessons.load(g, s), r = Math.random, phan = tienDo(homNay()), kho = khoTheo(data, g, s, bai ? 1 : phan), bo = {}, ra = [], gan = [];
    if (bai) { kho.ds = kho.ds.filter(function (q) { return bai.indexOf(q.lesson) >= 0; }); kho.bai = kho.bai.filter(function (b) { return bai.indexOf(b.id) >= 0; }); }
    try { gan = JSON.parse(localStorage.getItem('bx_vua_lam') || '[]'); } catch (e) { /* bỏ qua */ }
    if (App.Sinh) mauTheo(kho.bai, r).slice(0, Math.round(n * (s === 'anh' && !bai ? 0.45 : 0.6))).forEach(function (m) { var q = App.Sinh.dung(m.m, 1 + Math.floor(r() * 99998), m.b); if (q) ra.push(q); });
    if (s === 'anh' && !bai) { var V = tuVung(data, phan); if (V.length >= 12) { V.forEach(function (v) { v.w = r() * (0.6 + v.gan); }); for (var i = 0; i < Math.round(n * 0.3); i++) { var x = cauTu(V, r, i % 3 === 2 ? 'sa' : 'mc', g); if (x) ra.push(x); } } }
    var ds = xao(kho.ds.filter(function (q) { return q.t === 'mc' || q.t === 'tf' || q.t === 'sa'; }), r); ds.sort(function (a, b) { return (gan.indexOf(a.id) >= 0) - (gan.indexOf(b.id) >= 0); });
    ds.forEach(function (q) { var m = q.trung || q.id.split('~')[0]; if (ra.length >= n || bo[m] || bo[q.q]) return; bo[m] = bo[q.q] = 1; ra.push(q); });
    try { localStorage.setItem('bx_vua_lam', JSON.stringify(ra.map(function (q) { return q.id; }).concat(gan).slice(0, 400))); } catch (e) { /* bỏ qua */ }
    var T = { mc: 0, tf: 1, sa: 2 }; return xao(ra, r).slice(0, n).map(function (q) { return daoPa(q, r); }).sort(function (a, b) { return T[a.t] - T[b.t]; });
  };
  /* Soạn đề theo bài học đã chọn và số câu từng dạng; tru: các câu đã có, không lấy lại */
  App.demCau = async function (g, s, bai) { var data = await App.Lessons.load(g, s), kho = khoTheo(data, g, s, 1), c = { mc: 0, tf: 0, sa: 0, mau: 0 }, co = bai && bai.length ? function (id) { return bai.indexOf(id) >= 0; } : function () { return true; }; kho.ds.forEach(function (q) { if (c[q.t] !== undefined && co(q.lesson)) c[q.t]++; }); if (App.Sinh) c.mau = mauTheo(kho.bai.filter(function (b) { return co(b.id); }), Math.random).length; return c; };
  App.soanDe = async function (g, s, bai, n, tru) {
    var data = await App.Lessons.load(g, s), r = Math.random, kho = khoTheo(data, g, s, 1), co = bai ? function (id) { return bai.indexOf(id) >= 0; } : function () { return true; }, bo = {}, ra = [];
    (tru || []).forEach(function (q) { bo[q.q] = 1; if (q.id) bo[q.trung || q.id.split('~')[0]] = 1; });
    var mau = { mc: [], tf: [], sa: [] }; if (App.Sinh) mauTheo(kho.bai.filter(function (b) { return co(b.id); }), r).forEach(function (m) { mau[m.t].push(m); });
    ['mc', 'tf', 'sa'].forEach(function (t) {
      var ds = xao(kho.ds.filter(function (q) { return q.t === t && co(q.lesson); }), r), theo = {}, M = xao(mau[t], r), lay1 = [], can = n[t] || 0, k = Math.min(can, Math.round(can * (M.length ? 0.5 : 0)), M.length * 2), thu = 0;
      for (var i = 0; lay1.length < k && thu++ < k * 6; i++) { var x = App.Sinh.dung(M[i % M.length].m, 1 + Math.floor(r() * 99998), M[i % M.length].b); if (x && !bo[x.q]) { bo[x.q] = 1; lay1.push(x); } }
      /* Rải đều các bài đã chọn */
      ds.forEach(function (q) { (theo[q.lesson] = theo[q.lesson] || []).push(q); }); var ks = xao(Object.keys(theo), r); while (lay1.length < can && ks.length) ks = ks.filter(function (b) { while (theo[b].length) { var q = theo[b].pop(), m = q.trung || q.id.split('~')[0]; if (bo[m] || bo[q.q]) continue; bo[m] = bo[q.q] = 1; if (lay1.length < can) lay1.push(q); break; } return theo[b].length; });
      thu = 0; while (lay1.length < can && M.length && thu++ < can * 10) { var y = App.Sinh.dung(M[thu % M.length].m, 1 + Math.floor(r() * 99998), M[thu % M.length].b); if (y && !bo[y.q]) { bo[y.q] = 1; lay1.push(y); } }
      ra = ra.concat(xao(lay1, r).map(function (q) { return daoPa(q, r); }));
    }); return ra;
  };
  function tenDe(k, g, s, caNam) { return 'Đề ngày ' + vn(k) + ', ' + App.subjShort(s, g) + ' ' + g + (caNam ? ' (cả năm)' : ''); }
  function monCua(g) { return App.SUBJ_KEYS.filter(function (s) { return ((App.D.curriculum[String(g)] || {})[s] || []).length; }); }
  function homNay() { return App.ngayKey(Date.now()); }
  App.DeMoi = { tuVung: tuVung, tao: tao, ten: tenDe, monCua: monCua, homNay: homNay, tienDo: tienDo, bienThe: bienThe };
  App.lamDeMoi = async function (k, g, s, caNam) { var d = await tao(k, g, s, caNam); if (!d.qs.length) { U.toast('Môn này chưa đủ câu hỏi để ra đề.', 'warn'); return; } App.startRun({ mode: 'practice', title: d.ten, qs: d.qs, limit: d.tg * 60, g: g, s: s }); };

  /* ---------- Trang #demoi, #demoi/<lớp> ---------- */
  App.views.demoi = async function (main, alive) {
    var g = Math.max(1, Math.min(12, parseInt(App.routeArg, 10) || App.user.grade || 9)), F = App.S.demoi || (App.S.demoi = { nam: false }), res = [], gv = App.laGv();
    try { res = (await App.store.list('results')).filter(function (r) { return r.owner === App.user.id; }); } catch (e) { /* bỏ qua */ } if (!alive()) return;
    var D = {}; res.forEach(function (r) { if (/^Đề ngày /.test(r.title || '')) D[r.title] = Math.max(D[r.title] || 0, r.score || 0); });
    var nay = homNay(), mon = monCua(g), cu = []; for (var i = 1; i <= 14; i++) cu.push(App.ngayKey(Date.now() - i * 86400000));
    document.title = 'Đề mới mỗi ngày lớp ' + g + ' | Bảng Xanh';
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Đề mới mỗi ngày</h1><p class="muted">Đúng 0 giờ có đề mới cho cả ' + mon.length + ' nhóm môn. Các bạn cùng lớp làm chung một đề nên so điểm được với nhau.</p></div></header>' +
      '<nav class="chon-lop" aria-label="Chọn lớp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return '<button class="' + (x === g ? 'on' : '') + '" data-lp="' + x + '"><span>Lớp </span>' + x + '</button>'; }).join('') + '</nav>' +
      '<div class="toolbar"><h2 class="muc">Hôm nay, ' + vn(nay) + '</h2><div class="seg" role="group" aria-label="Phạm vi"><button class="seg-btn ' + (F.nam ? '' : 'on') + '" data-pv="0">Theo tiến độ trên lớp</button><button class="seg-btn ' + (F.nam ? 'on' : '') + '" data-pv="1">Cả năm</button></div></div>' +
      '<div class="dm-luoi">' + mon.map(function (s) { var kg = khung(g, s), t = tenDe(nay, g, s, F.nam), co = D[t] !== undefined; return '<article class="dm" style="--c:' + App.SUBJ_COLOR[s] + '"><h3>' + esc(App.subjShort(s, g)) + '</h3><p class="muted">' + (kg[0] + kg[1] + kg[2]) + ' câu, ' + kg[3] + ' phút</p>' + (co ? '<p>Em được <b class="score ' + U.scoreClass(D[t]) + '">' + U.num(D[t], 1) + '</b></p>' : '') + '<div class="row-btns"><button class="btn ' + (co ? 'ghost' : 'primary') + '" data-lam="' + s + '">' + icon('play') + (co ? 'Làm lại' : 'Làm bài') + '</button>' + (gv ? '<button class="btn ghost" data-giao="' + s + '">' + icon('users') + 'Giao cho lớp</button>' : '') + '<button class="btn ghost" data-mo="' + s + '">' + icon('file') + 'In, tải Word</button></div></article>'; }).join('') + '</div>' +
      '<section class="card"><h2>Đề các ngày trước</h2><div class="table-wrap"><table class="table dm-cu"><thead><tr><th>Ngày</th>' + mon.map(function (s) { return '<th>' + esc(App.subjShort(s, g)) + '</th>'; }).join('') + '</tr></thead><tbody>' + cu.map(function (k) { return '<tr><th scope="row">' + vn(k) + '</th>' + mon.map(function (s) { var t = tenDe(k, g, s, F.nam); return '<td><button class="linkish" data-lam="' + s + '" data-k="' + k + '" aria-label="' + esc(t) + '">' + (D[t] !== undefined ? '<b class="score ' + U.scoreClass(D[t]) + '">' + U.num(D[t], 1) + '</b>' : 'Làm') + '</button></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section></div>';
    $$('[data-lp]', main).forEach(function (b) { b.onclick = function () { App.go('demoi/' + b.getAttribute('data-lp')); }; });
    $$('[data-pv]', main).forEach(function (b) { b.onclick = function () { F.nam = b.getAttribute('data-pv') === '1'; App.rerender(); }; });
    function noi(attr, f) { $$('[' + attr + ']', main).forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await f(b.getAttribute(attr), b.getAttribute('data-k') || nay); } catch (e) { App.fail(e); } b.disabled = false; }; }); }
    noi('data-lam', function (s, k) { return App.lamDeMoi(k, g, s, F.nam); });
    noi('data-giao', async function (s, k) { var d = await tao(k, g, s, F.nam); App.moGiao({ loai: 'de', ten: d.ten, mon: s, grade: g, qs: d.qs, tg: d.tg }); });
    noi('data-mo', async function (s, k) { var d = await tao(k, g, s, F.nam); App.moTrongTaoDe({ ten: 'ĐỀ NGÀY ' + vn(k), mon: App.subjShort(s, g) + ' ' + g, g: g, s: s, tg: d.tg, qs: d.qs }); });
  };
})();
