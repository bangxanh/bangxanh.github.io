/* Bảng Xanh – Nhiệm vụ hằng ngày, hằng tuần, điểm danh và bảng xếp hạng (lớp của em, khối, toàn trang). */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon;
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function vn(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  var NGAY = 2, TUAN = 5;   // phấn thưởng, phải khớp tinhDiem() ở diem.js

  /* [mã, tên, cần, nơi làm, hàm đếm(bài làm trong ngày, bài học trong ngày, mọi bài)] */
  var MOI_NGAY = [
    ['cau', 'Trả lời đúng 15 câu', 15, 'quiz', function (r) { return dung(r); }],
    ['hoc', 'Học xong 1 bài mới', 1, 'learn', function (r, p) { return hocMoi(p); }],
    ['tam', 'Đạt từ 8 điểm một bài', 1, 'quiz', function (r) { return r.filter(function (x) { return x.kind !== 'game' && x.count >= 5 && x.score >= 8; }).length; }],
    ['choi', 'Chơi xong 1 lượt trò chơi', 1, 'trochoi', function (r) { return r.filter(function (x) { return x.kind === 'game'; }).length; }],
    ['de', 'Làm một đề mới hôm nay', 1, 'demoi', function (r) { return r.filter(function (x) { return /^Đề ngày /.test(x.title || ''); }).length; }],
    ['hai', 'Làm bài ở 2 môn khác nhau', 2, 'quiz', function (r) { var m = {}; r.forEach(function (x) { if (x.s && x.kind !== 'game') m[x.s] = 1; }); return Object.keys(m).length; }],
    ['muoi', 'Làm 10 câu hôm nay ở trang chủ', 1, 'home', function (r) { return r.filter(function (x) { return /^10 câu hôm nay/.test(x.title || ''); }).length; }]
  ];
  var MOI_TUAN = [
    ['ngay', 'Vào học đủ 5 ngày', 5, 'home', function (r, p) { var d = {}; r.concat(p).forEach(function (x) { d[App.ngayKey(x.at)] = 1; }); return Object.keys(d).length; }],
    ['cau', 'Trả lời đúng 100 câu', 100, 'quiz', function (r) { return dung(r); }],
    ['hoc', 'Học xong 5 bài mới', 5, 'learn', function (r, p) { return hocMoi(p); }]
  ];
  function dung(r) { return r.reduce(function (a, x) { return a + (x.kind === 'game' ? 0 : x.correct || 0); }, 0); }
  function hocMoi(p) { return p.filter(function (x) { return /^L:/.test(x.key || ''); }).length; }
  function chon(k) { var h = 7; for (var i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 2147483647; var a = MOI_NGAY.slice(), ra = [a.splice(h % 3, 1)[0]]; while (ra.length < 3) { h = (h * 48271) % 2147483647; ra.push(a.splice(h % a.length, 1)[0]); } return ra; }
  function thuc(p) { return p.filter(function (x) { return !/^[ND]:/.test(x.key || ''); }); }

  function ds(x) {
    var nay = App.ngayKey(Date.now()), w0 = App.dauTuan(), tk = App.ngayKey(w0), P = thuc(x.prog);
    var rn = x.res.filter(function (r) { return App.ngayKey(r.at) === nay; }), pn = P.filter(function (p) { return App.ngayKey(p.at) === nay; }), rt = x.res.filter(function (r) { return new Date(r.at) >= w0; }), pt = P.filter(function (p) { return new Date(p.at) >= w0; });
    function tao(m, r, p, khoa, thuong) { var co = Math.min(m[2], m[4](r, p)); return { key: khoa + m[0], ten: m[1], can: m[2], co: co, di: m[3], thuong: thuong, xong: co >= m[2], nhan: !!App.progress[khoa + m[0]] }; }
    return { ngay: chon(nay).map(function (m) { return tao(m, rn, pn, 'N:' + nay + ':', NGAY); }), tuan: MOI_TUAN.map(function (m) { return tao(m, rt, pt, 'N:T' + tk + ':', TUAN); }) };
  }
  /* Xong nhiệm vụ nào thì tự cộng phấn nhiệm vụ đó, mỗi nhiệm vụ một lần */
  var dangNhan = false;
  async function nhan(x) {
    if (dangNhan) return []; dangNhan = true; var N = ds(x), moi = N.ngay.concat(N.tuan).filter(function (n) { return n.xong && !n.nhan && !App.progress[n.key]; });
    try { for (var i = 0; i < moi.length; i++) { App.progress[moi[i].key] = moi[i].key; await App.store.create('progress', { key: moi[i].key, _ma: moi[i].key }); } } finally { dangNhan = false; } return moi;
  }
  App.NhiemVu = { ds: ds, nhan: nhan, ve: function (el, x) { el.innerHTML = khoi(x, true); } };
  function dong(n) { return '<li class="' + (n.xong ? 'xong' : '') + '"><a href="#' + n.di + '"><span class="nv-o">' + (n.xong ? icon('check') : '') + '</span><span class="nv-ten"><b>' + esc(n.ten) + '</b>' + (n.can > 1 && !n.xong ? '<span class="bar"><i style="width:' + Math.round(n.co / n.can * 100) + '%"></i></span>' : '') + '</span><span class="nv-so">' + (n.nhan ? 'Đã cộng' : n.xong ? 'Xong' : n.can > 1 ? n.co + '/' + n.can : '') + '</span><span class="nv-phan">+' + n.thuong + '</span></a></li>'; }
  function khoi(x, ca) { var N = ds(x), d = N.ngay.filter(function (n) { return n.xong; }).length; return '<div class="nv-khoi"><div class="card-head"><h2>Nhiệm vụ hôm nay</h2><span class="muted small">' + (d === 3 ? 'Xong cả 3, mai có nhiệm vụ mới' : 'xong ' + d + '/3') + '</span></div><ul class="nv-ds">' + N.ngay.map(dong).join('') + '</ul>' + (ca ? '<div class="card-head"><h2>Nhiệm vụ tuần</h2></div><ul class="nv-ds">' + N.tuan.map(dong).join('') + '</ul>' : '') + '</div>'; }
  App.oNhiemVu = function (el, x) { if (el && x) el.innerHTML = khoi(x, false); };
  var hen = null;
  document.addEventListener('bx:hoc', function (e) {
    var k = e.detail && e.detail.row && e.detail.row.key; if (/^[ND]:/.test(k || '') || !App.store || App.isAdmin() || (App.user && App.user.gv)) return; clearTimeout(hen);
    /* Điểm danh: việc học đầu tiên trong ngày được thêm 1 phấn */
    var dd = 'D:' + App.ngayKey(Date.now()); if (!App.progress[dd]) { App.progress[dd] = dd; App.store.create('progress', { key: dd, _ma: dd }).catch(function () { delete App.progress[dd]; }); }
    hen = setTimeout(async function () { try { var x = await App.layThanhTich(), moi = await nhan(x); if (moi.length) { U.toast('Xong nhiệm vụ: ' + moi.map(function (n) { return n.ten.toLowerCase(); }).join(', ') + '. Em được thêm ' + moi.reduce(function (a, n) { return a + n.thuong; }, 0) + ' phấn!', 'ok'); App.capNhatPhan(); } } catch (er) { /* bỏ qua */ } }, 700);
  });

  /* ---------- Bảng xếp hạng: tổng hợp và từng mục điểm ---------- */
  function hetTuan() { var d = App.dauTuan(); d.setDate(d.getDate() + 7); var g = Math.floor((d - Date.now()) / 3600000); return g >= 24 ? Math.floor(g / 24) + ' ngày ' + (g % 24 ? g % 24 + ' giờ' : '') : g + ' giờ'; }
  /* [mã, tên thẻ, cột dùng để xếp, đơn vị] */
  var XEP = [['tong', 'Tổng hợp', 'diem', 'điểm học tập'], ['hoc', 'Điểm học tập', 'diem', 'điểm học tập'], ['choi', 'Điểm giải trí', 'gt', 'điểm giải trí'], ['phan', 'Số phấn', 'xp', 'phấn']];
  function kieu(k) { return XEP.find(function (x) { return x[0] === k; }) || XEP[0]; }
  function tiLe(r) { return r.lam ? Math.round(r.dung / r.lam * 100) + '%' : '–'; }
  /* Cột của từng bảng: [tiêu đề, giá trị, lớp css]. ca = thầy cô, thấy thêm số câu đúng */
  function cotCua(k, ca) {
    var V = function (c) { return function (r) { return vn(r[c]); }; }, D = function (c) { return function (r) { return '<b>' + vn(r[c]) + '</b>'; }; };
    if (k === 'hoc') return [['Điểm học tập', D('diem')], ['Từ làm đề', V('dde')], ['Từ bài tập', function (r) { return vn(r.diem - r.dde); }], ['Số đề', V('de'), 'p-an'], ['Số bài tập', V('bt'), 'p-an']].concat(ca ? [['Câu đúng', function (r) { return r.lam ? vn(r.dung) + '/' + vn(r.lam) : '–'; }, 'p-an'], ['Tỉ lệ đúng', tiLe, 'p-an']] : []);
    if (k === 'choi') return [['Điểm giải trí', D('gt')], ['Ván thắng', V('thang')], ['Lượt chơi', V('choi')], ['Điểm mỗi lượt', function (r) { return r.choi ? U.num(r.gt / r.choi, 1) : '–'; }, 'p-an']];
    if (k === 'phan') return [['Số phấn', D('xp')], ['Bài đã học', V('bai')], ['Lượt chơi', V('choi')], ['Lần làm đề, bài tập', function (r) { return vn(r.de + r.bt); }], ['Thưởng', function (r) { return vn(r.xp - r.bai - r.choi - r.de - r.bt); }, 'p-an']];
    return [['Điểm học tập', D('diem')], ['Điểm giải trí', V('gt')], ['Số phấn', V('xp')]].concat([['Bài đã học', V('bai'), 'p-an'], ['Lần làm đề, bài tập', function (r) { return vn(r.de + r.bt); }, 'p-an'], ['Lượt chơi', V('choi'), 'p-an']]);
  }
  function coDiem(r, x) { return x[0] === 'tong' ? r.diem + r.gt + r.xp > 0 : r[x[2]] > 0; }
  function buc(rows, x) {
    var a = rows.filter(function (r) { return r[x[2]] > 0; }).slice(0, 3); if (a.length < 2) return '';
    return '<div class="buc">' + [a[1], a[0], a[2]].map(function (r) { return r ? '<div class="buc-o h' + r.hang + (r.toi ? ' toi' : '') + '"><b>' + esc(r.nick) + '</b><span>' + vn(r[x[2]]) + ' ' + (x[2] === 'xp' ? 'phấn' : 'điểm') + '</span><i>' + r.hang + '</i></div>' : '<div class="buc-o trong"></div>'; }).join('') + '</div>';
  }
  function bang(rows, x, ca) {
    var lop = rows.some(function (r) { return r.grade; }), C = cotCua(x[0], ca);
    return '<div class="table-wrap"><table class="table xh-tb"><thead><tr><th>Hạng</th><th>' + (ca ? 'Học sinh' : 'Biệt danh') + '</th>' + (lop ? '<th class="p-an">Lớp</th>' : '') + C.map(function (c) { return '<th class="num ' + (c[2] || '') + '">' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { var co = coDiem(r, x); return '<tr class="' + (r.toi ? 'me-row' : '') + '"><td><span class="rank r' + (co ? r.hang : 0) + '">' + (co ? r.hang : '–') + '</span></td><td>' + esc(r.nick) + (r.toi ? ' <span class="badge">Em</span>' : '') + (r.an ? ' <span class="muted small">chưa tham gia</span>' : '') + '</td>' + (lop ? '<td class="p-an">' + (r.grade || '') + '</td>' : '') + C.map(function (c) { return '<td class="num ' + (c[2] || '') + '">' + c[1](r) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function xepNut(k) { return '<div class="xh-muc" role="group" aria-label="Xếp hạng theo">' + XEP.map(function (x) { return '<button class="' + (x[0] === k ? 'on' : '') + '" data-xep="' + x[0] + '" aria-pressed="' + (x[0] === k) + '">' + icon({ tong: 'trophy', hoc: 'exam', choi: 'game', phan: 'fire' }[x[0]]) + '<span>' + x[1] + '</span></button>'; }).join('') + '</div>'; }
  function kyNut(ky) { return '<div class="seg" role="group" aria-label="Khoảng thời gian">' + [['', 'Tuần này'], ['truoc', 'Tuần trước'], ['nam', 'Cả năm học']].map(function (k) { return '<button class="seg-btn ' + (ky === k[0] ? 'on' : '') + '" data-ky="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>'; }
  function loiXep(k) { return { tong: 'Xếp theo điểm học tập trước; bằng nhau thì xét điểm giải trí, rồi số phấn.', hoc: 'Điểm học tập gồm điểm làm đề và điểm làm bài tập đúng.', choi: 'Điểm giải trí cộng theo cách tính của từng trò chơi.', phan: 'Số phấn bằng số bài đã học, số lượt chơi, số lần làm đề và làm bài tập, thêm thưởng điểm danh, nhiệm vụ.' }[k] + ' <button class="linkish" data-cach>Xem cách tính điểm</button>.'; }
  function tong(rows, c) { return rows.reduce(function (a, r) { return a + (r[c] || 0); }, 0); }
  function dua(lop, ky, xep) { return goi('GET', '/v1/lop/dua?lop=' + encodeURIComponent(lop) + '&xep=' + xep + (ky ? '&tuan=' + ky : '')); }
  /* Đổi mục xếp hạng ngay trên máy (cùng thứ tự với XEP ở worker/may-chu/index.js) */
  function xepLai(rows, k) { var C = { tong: ['diem', 'gt', 'xp'], hoc: ['diem', 'dung'], choi: ['gt', 'thang', 'choi'], phan: ['xp', 'diem'] }[k]; rows.sort(function (a, b) { for (var i = 0; i < C.length; i++) if (a[C[i]] !== b[C[i]]) return b[C[i]] - a[C[i]]; return String(a.nick).localeCompare(String(b.nick), 'vi'); }); rows.forEach(function (r, i) { r.hang = i + 1; }); return rows; }
  /* Thầy cô: thấy cả lớp; học sinh chỉ thấy các bạn đã tham gia */
  App.bangDuaLop = async function (main, alive, lop) {
    var ky = App.S.duaKy || '', x = kieu(App.S.duaXep), hien = App.S.duaTen !== false, j = await dua(lop, ky, x[0]), l = { id: lop, ten: j.ten }, T = {};
    if (hien) { (await goi('GET', '/v1/gv/tien-do?lop=' + encodeURIComponent(lop))).hs.forEach(function (h) { T[h.id] = h.ten; }); j.rows.forEach(function (r) { if (T[r.id]) r.nick = T[r.id]; }); }
    if (!alive()) return; var hoc = j.rows.filter(function (r) { return r.xp > 0; }).length;
    main.innerHTML = '<div class="page">' + App.dauLop(l, 'dua') + '<div class="toolbar">' + kyNut(ky) + '<div class="row-btns"><label class="check"><input type="checkbox" id="dua-ten"' + (hien ? ' checked' : '') + '><span>Hiện tên trong sổ lớp</span></label>' + (j.rows.length ? '<button class="btn ghost" id="dua-xls">' + icon('download') + 'Xuất Excel</button>' : '') + '</div></div>' + (j.dangTat ? '<div class="callout">Học sinh chưa xem được bảng này. Bật lại ở Sổ lớp, Cài đặt lớp.</div>' : '') + '<p class="muted small" id="dua-tinh" hidden></p>' +
      (j.rows.length ? '<dl class="tt-so xh-lop">' + [['Điểm học tập cả lớp', tong(j.rows, 'diem'), vn(tong(j.rows, 'de')) + ' đề, ' + vn(tong(j.rows, 'bt')) + ' bài tập'], ['Điểm giải trí cả lớp', tong(j.rows, 'gt'), vn(tong(j.rows, 'choi')) + ' lượt chơi'], ['Số phấn cả lớp', tong(j.rows, 'xp'), vn(tong(j.rows, 'bai')) + ' bài đã học'], ['Có hoạt động', hoc, 'trên ' + j.rows.length + ' học sinh']].map(function (o) { return '<div><dt>' + o[0] + '</dt><dd>' + vn(o[1]) + '</dd><small>' + o[2] + '</small></div>'; }).join('') + '</dl><div id="dua-than" class="stack"></div>' : '<div class="empty">Lớp chưa có học sinh.</div>') + '</div>';
    $('#dua-ten').onchange = function () { App.S.duaTen = this.checked; App.rerender(); };
    $$('[data-ky]', main).forEach(function (b) { b.onclick = function () { App.S.duaKy = b.getAttribute('data-ky'); App.rerender(); }; }); 
    function than() {
      var o = $('#dua-than'); if (!o) return; xepLai(j.rows, x[0]);
      o.innerHTML = xepNut(x[0]) + buc(j.rows, x) + bang(j.rows, x, true) + '<p class="muted small">' + loiXep(x[0]) + ' Em ghi "chưa tham gia" chỉ thầy cô thấy, các bạn không thấy.</p>';
      $$('[data-xep]', o).forEach(function (b) { b.onclick = function () { App.S.duaXep = b.getAttribute('data-xep'); x = kieu(App.S.duaXep); than(); $('[data-xep=' + x[0] + ']', o).focus(); }; }); $('[data-cach]', o).onclick = function () { App.cachTinhDiem(); };
    }
    than();
    var xl = $('#dua-xls'); if (xl) xl.onclick = async function () { xl.disabled = true; try { await xuat(l, ky, T); } catch (e) { App.fail(e); } xl.disabled = false; };
    /* Tài khoản chưa đăng nhập lại từ khi đổi cách tính: tính lại một lần */
    var cu = j.rows.filter(function (r) { return r.cu; }), tt = $('#dua-tinh'); if (!cu.length || App.S.duaTinh) return; tt.hidden = false; App.S.duaTinh = 1;
    try { for (var i = 0; i < cu.length; i++) { tt.textContent = 'Đang tính lại điểm theo cách mới (' + (i + 1) + '/' + cu.length + ')…'; var sau = '', r, v = 0; do { r = await goi('POST', '/v1/gv/tinh-lai', { lop: lop, id: cu[i].id, sau: sau }); sau = r.sau; } while (r.con && ++v < 80); if (!alive()) return; } App.rerender(); } catch (e) { tt.textContent = 'Chưa tính lại được điểm cũ. Thầy cô tải lại trang để thử lại.'; } finally { App.S.duaTinh = 0; }
  };
  /* Excel: một trang tổng hợp đủ mọi cột, rồi mỗi mục điểm một trang đã xếp hạng */
  async function xuat(l, ky, T) {
    var tuan = { '': 'tuan-nay', truoc: 'tuan-truoc', nam: 'ca-nam' }[ky], ten = function (r) { return T[r.id] || r.nick; }, trang = [], pt = function (r) { return r.lam ? Math.round(r.dung / r.lam * 100) : ''; };
    var C = { tong: [['Điểm học tập', 'diem'], ['Điểm giải trí', 'gt'], ['Số phấn', 'xp'], ['Bài đã học', 'bai'], ['Lần làm đề', 'de'], ['Lần làm bài tập', 'bt'], ['Câu đúng', 'dung'], ['Câu đã làm', 'lam'], ['Tỉ lệ đúng (%)', pt], ['Lượt chơi', 'choi'], ['Ván thắng', 'thang']], hoc: [['Điểm học tập', 'diem'], ['Từ làm đề', 'dde'], ['Từ bài tập', function (r) { return r.diem - r.dde; }], ['Lần làm đề', 'de'], ['Lần làm bài tập', 'bt'], ['Câu đúng', 'dung'], ['Câu đã làm', 'lam'], ['Tỉ lệ đúng (%)', pt]], choi: [['Điểm giải trí', 'gt'], ['Ván thắng', 'thang'], ['Lượt chơi', 'choi']], phan: [['Số phấn', 'xp'], ['Bài đã học', 'bai'], ['Lượt chơi', 'choi'], ['Lần làm đề, bài tập', function (r) { return r.de + r.bt; }], ['Thưởng', function (r) { return r.xp - r.bai - r.choi - r.de - r.bt; }]] };
    for (var i = 0; i < XEP.length; i++) { var k = XEP[i], j = await dua(l.id, ky, k[0]); trang.push({ ten: k[1], hang: [['Hạng', 'Học sinh'].concat(C[k[0]].map(function (c) { return c[0]; }))].concat(j.rows.map(function (r) { return [r.hang, ten(r)].concat(C[k[0]].map(function (c) { return typeof c[1] === 'function' ? c[1](r) : r[c[1]]; })); })), rong: [7, 26].concat(C[k[0]].map(function () { return 15; })) }); }
    await window.VP.luu('xep-hang-' + App.De.tenTep(l.ten) + '-' + tuan + '.xlsx', await window.VP.xlsx(trang));
  }
  App.views.rank = async function () { location.replace('#thanhtich/hang'); };
  /* Ô xếp hạng cho học sinh: ở trang Thành tích và trong lớp. o = { o: mã lớp, co: cố định ở lớp đó } */
  App.oXepHang = async function (el, alive, o) {
    if (App.user.gv) { var lg = (await goi('GET', '/v1/gv/lop')).lop; if (!alive() || !el.isConnected) return; el.innerHTML = '<section class="card"><h3>Xếp hạng của từng lớp</h3>' + (lg.length ? '<div class="chips">' + lg.map(function (l) { return '<a class="chip" href="#lophoc/' + esc(l.id) + '/dua">' + esc(App.GB.tenLop(l.ten)) + '</a>'; }).join('') + '</div>' : '<p class="muted">Thầy cô chưa mở lớp nào.</p>') + '</section>'; return; }
    var lops = (await App.lopToi()).filter(function (l) { return !l.moi; }); if (!alive() || !el.isConnected) return;
    var g = App.user.grade || 0, F = App.S.xh || (App.S.xh = { o: lops.length ? lops[0].id : g ? 'khoi' : 'tat', ky: '' }); if (o.co) F = { o: o.o, ky: App.S.xhKy || '' }; else if (F.o !== 'khoi' && F.o !== 'tat' && !lops.some(function (l) { return l.id === F.o; })) F.o = g ? 'khoi' : 'tat';
    var laLop = F.o !== 'khoi' && F.o !== 'tat', ky = F.ky || '', x = kieu(App.S.xhXep);
    function lai() { return App.oXepHang(el, alive, o).catch(App.fail); }
    var j = laLop ? await dua(F.o, ky, x[0]) : await App.store.leaderboard(F.o === 'khoi' ? g : 0, ky, x[0]); if (!alive() || !el.isConnected) return;
    var vao = laLop ? j.thamGia : j.showRank, toi = j.rows.find(function (r) { return r.toi; }), luc = { '': 'Tuần này', truoc: 'Tuần trước', nam: 'Cả năm học' }[ky];
    var h = '<div class="toolbar">' + (o.co ? '' : '<div class="chips">' + lops.map(function (l) { return [l.id, App.GB.tenLop(l.ten)]; }).concat(g ? [['khoi', 'Khối ' + g]] : [], [['tat', 'Toàn trang']]).map(function (t) { return '<button class="chip ' + (t[0] === F.o ? 'on' : '') + '" data-o="' + esc(t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>') + kyNut(ky) + '</div>' + xepNut(x[0]) + (ky ? '' : '<p class="muted small">Còn ' + hetTuan() + ' nữa là chốt bảng tuần.</p>');
    if (j.tat) h += '<div class="callout">Thầy cô đang tắt bảng xếp hạng của lớp. Em xem bảng khối hoặc toàn trang ở mục Thành tích, xếp hạng.</div>';
    else {
      if (!vao) h += '<section class="card dua-moi"><h3>Tham gia xếp hạng cùng ' + (laLop ? 'lớp' : 'các bạn') + '</h3><p>Em bấm tham gia thì ' + (laLop ? 'các bạn trong lớp' : 'các bạn có tài khoản') + ' thấy <b>biệt danh</b>, <b>điểm học tập</b>, <b>điểm giải trí</b>, <b>số phấn</b> cùng số bài đã học, số lần làm đề, số lượt chơi của em. Các bạn không thấy điểm từng bài, câu đúng câu sai hay bài làm.</p><div><button class="btn primary" data-vao>Tham gia</button></div></section>';
      else if (toi) {
        var tr = j.rows[toi.hang - 2], c = x[2], cach = tr ? tr[c] - toi[c] : 0, co = coDiem(toi, x);
        h += '<section class="dua-toi"><span class="dua-hang">' + (co ? toi.hang : '–') + '</span><div><b>' + (!co ? luc + ' em chưa có ' + (c === 'xp' ? 'phấn' : 'điểm') + ' ở mục này' : toi.hang === 1 ? 'Em đang dẫn đầu, giữ vững nhé!' : cach > 0 ? 'Còn ' + vn(cach + 1) + ' ' + x[3] + ' nữa là vượt ' + esc(tr.nick) : 'Bằng ' + x[3] + ' với ' + esc(tr.nick) + ', thêm một chút là vượt') + '</b><span>' + vn(toi.diem) + ' điểm học tập, ' + vn(toi.gt) + ' điểm giải trí, ' + vn(toi.xp) + ' phấn</span></div></section>';
      }
      h += j.rows.length ? buc(j.rows, x) + bang(j.rows, x, false) : '<div class="empty">Chưa có bạn nào trên bảng. Em mở đầu nhé.</div>';
      h += '<p class="muted small">' + loiXep(x[0]) + '</p>';
      if (vao) h += '<p class="muted small">Biệt danh của em: <b>' + esc(App.user.fullname) + '</b>. <button class="linkish" data-ten>Đổi biệt danh</button> <button class="linkish" data-roi-dua>Thôi tham gia</button></p>';
    }
    el.innerHTML = h;
    async function dat(bat) { if (laLop) await goi('POST', '/v1/lop', { viec: 'dua', id: F.o, bat: bat }); else App.user = await App.store.updateMe({ showRank: bat }); await lai(); }
    function doiTen(xong) { var m = U.openModal({ title: 'Biệt danh trên bảng xếp hạng', body: '<label class="field"><span>Các bạn sẽ thấy tên này</span><input class="input lg" id="bd" minlength="2" maxlength="30" value="' + esc(App.user.fullname) + '"></label><p class="muted small">Đừng dùng họ tên đầy đủ hay số điện thoại.</p>', actions: [{ label: 'Hủy', kind: 'ghost' }, { label: 'Dùng tên này', kind: 'primary', onClick: async function () { App.user = await App.store.updateMe({ fullname: $('#bd', m.el).value }); await xong(); App.refreshShell(); } }] }); }
    $$('[data-o]', el).forEach(function (b) { b.onclick = function () { F.o = b.getAttribute('data-o'); lai(); }; }); $$('[data-ky]', el).forEach(function (b) { b.onclick = function () { F.ky = b.getAttribute('data-ky'); if (o.co) App.S.xhKy = F.ky; lai(); }; }); $$('[data-xep]', el).forEach(function (b) { b.onclick = function () { App.S.xhXep = b.getAttribute('data-xep'); lai(); }; }); var cach1 = $('[data-cach]', el); if (cach1) cach1.onclick = function () { App.cachTinhDiem(); };
    var v = $('[data-vao]', el); if (v) v.onclick = function () { doiTen(function () { return dat(true); }); }; var t = $('[data-ten]', el); if (t) t.onclick = function () { doiTen(function () { return lai(); }); }; var r = $('[data-roi-dua]', el); if (r) r.onclick = function () { dat(false).catch(App.fail); };
  };
})();
