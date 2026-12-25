/* Bảng Xanh – Nhiệm vụ hằng ngày, hằng tuần, điểm danh và bảng xếp hạng (lớp của em, khối, toàn trang). */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon;
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function vn(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  var NGAY = 10, TUAN = 30;   // phấn thưởng, phải khớp phan() ở worker/may-chu/index.js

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
    /* Điểm danh: việc học đầu tiên trong ngày được 10 phấn */
    var dd = 'D:' + App.ngayKey(Date.now()); if (!App.progress[dd]) { App.progress[dd] = dd; App.store.create('progress', { key: dd, _ma: dd }).catch(function () { delete App.progress[dd]; }); }
    hen = setTimeout(async function () { try { var x = await App.layThanhTich(), moi = await nhan(x); if (moi.length) { U.toast('Xong nhiệm vụ: ' + moi.map(function (n) { return n.ten.toLowerCase(); }).join(', ') + '. Em được thêm ' + moi.reduce(function (a, n) { return a + n.thuong; }, 0) + ' phấn!', 'ok'); App.capNhatPhan(); } } catch (er) { /* bỏ qua */ } }, 700);
  });

  /* ---------- Bảng xếp hạng: theo điểm học tập, bằng nhau thì theo phấn ---------- */
  function hetTuan() { var d = App.dauTuan(); d.setDate(d.getDate() + 7); var g = Math.floor((d - Date.now()) / 3600000); return g >= 24 ? Math.floor(g / 24) + ' ngày ' + (g % 24 ? g % 24 + ' giờ' : '') : g + ' giờ'; }
  function buc(rows) {
    var a = rows.filter(function (r) { return r.diem > 0; }).slice(0, 3); if (a.length < 2) return '';
    return '<div class="buc">' + [a[1], a[0], a[2]].map(function (r) { return r ? '<div class="buc-o h' + r.hang + (r.toi ? ' toi' : '') + '"><b>' + esc(r.nick) + '</b><span>' + vn(r.diem) + ' điểm</span><i>' + r.hang + '</i></div>' : '<div class="buc-o trong"></div>'; }).join('') + '</div>';
  }
  function bang(rows) { var lop = rows.some(function (r) { return r.grade; }); return '<div class="table-wrap"><table class="table xh-tb"><thead><tr><th>Hạng</th><th>Biệt danh</th>' + (lop ? '<th class="p-an">Lớp</th>' : '') + '<th class="num">Điểm học tập</th><th class="num">Phấn</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr class="' + (r.toi ? 'me-row' : '') + '"><td><span class="rank r' + (r.diem > 0 ? r.hang : 0) + '">' + (r.diem > 0 || r.xp > 0 ? r.hang : '–') + '</span></td><td>' + esc(r.nick) + (r.toi ? ' <span class="badge">Em</span>' : '') + (r.an ? ' <span class="muted small">chưa tham gia</span>' : '') + '</td>' + (lop ? '<td class="p-an">' + (r.grade || '') + '</td>' : '') + '<td class="num"><b>' + vn(r.diem) + '</b></td><td class="num">' + vn(r.xp) + '</td></tr>'; }).join('') + '</tbody></table></div>'; }
  function kyNut(ky, nam) { return '<div class="seg" role="group" aria-label="Khoảng thời gian">' + [['', 'Tuần này'], ['truoc', 'Tuần trước']].concat(nam ? [['nam', 'Cả năm']] : []).map(function (k) { return '<button class="seg-btn ' + (ky === k[0] ? 'on' : '') + '" data-ky="' + k[0] + '">' + k[1] + '</button>'; }).join('') + '</div>'; }
  /* Thầy cô: thấy cả lớp; học sinh chỉ thấy các bạn đã tham gia */
  App.bangDuaLop = async function (main, alive, lop) {
    var ky = App.S.duaKy || '', hien = App.S.duaTen !== false, j = await goi('GET', '/v1/lop/dua?lop=' + encodeURIComponent(lop) + (ky ? '&tuan=' + ky : '')), l = { id: lop, ten: j.ten };
    if (hien) { var T = {}; (await goi('GET', '/v1/gv/tien-do?lop=' + encodeURIComponent(lop))).hs.forEach(function (h) { T[h.id] = h.ten; }); j.rows.forEach(function (r) { if (T[r.id]) r.nick = T[r.id]; }); }
    if (!alive()) return;
    main.innerHTML = '<div class="page">' + App.dauLop(l, 'dua') + '<div class="toolbar">' + kyNut(ky, true) + '<label class="check"><input type="checkbox" id="dua-ten"' + (hien ? ' checked' : '') + '><span>Hiện tên trong sổ lớp</span></label></div>' + (j.dangTat ? '<div class="callout">Học sinh chưa xem được bảng này. Bật lại ở Sổ lớp, Cài đặt lớp.</div>' : '') +
      (j.rows.length ? buc(j.rows) + bang(j.rows) + '<p class="muted small">Xếp theo điểm học tập (học bài, làm bài, thắng trò chơi), bằng điểm thì theo phấn chuyên cần. Em ghi "chưa tham gia" chỉ thầy cô thấy, các bạn không thấy.</p>' : '<div class="empty">Lớp chưa có học sinh.</div>') + '</div>';
    $('#dua-ten').onchange = function () { App.S.duaTen = this.checked; App.rerender(); };
    $$('[data-ky]', main).forEach(function (b) { b.onclick = function () { App.S.duaKy = b.getAttribute('data-ky'); App.rerender(); }; });
  };
  App.views.rank = async function () { location.replace('#thanhtich/hang'); };
  /* Ô xếp hạng cho học sinh: ở trang Thành tích và trong lớp. o = { o: mã lớp, co: cố định ở lớp đó } */
  App.oXepHang = async function (el, alive, o) {
    if (App.user.gv) { var lg = (await goi('GET', '/v1/gv/lop')).lop; if (!alive() || !el.isConnected) return; el.innerHTML = '<section class="card"><h3>Xếp hạng của từng lớp</h3>' + (lg.length ? '<div class="chips">' + lg.map(function (l) { return '<a class="chip" href="#lophoc/' + esc(l.id) + '/dua">' + esc(App.GB.tenLop(l.ten)) + '</a>'; }).join('') + '</div>' : '<p class="muted">Thầy cô chưa mở lớp nào.</p>') + '</section>'; return; }
    var lops = (await App.lopToi()).filter(function (l) { return !l.moi; }); if (!alive() || !el.isConnected) return;
    var g = App.user.grade || 0, F = App.S.xh || (App.S.xh = { o: lops.length ? lops[0].id : g ? 'khoi' : 'tat', ky: '' }); if (o.co) F = { o: o.o, ky: App.S.xhKy || '' }; else if (F.o !== 'khoi' && F.o !== 'tat' && !lops.some(function (l) { return l.id === F.o; })) F.o = g ? 'khoi' : 'tat';
    var laLop = F.o !== 'khoi' && F.o !== 'tat', ky = F.ky === 'nam' && !laLop ? '' : F.ky;
    function lai() { return App.oXepHang(el, alive, o).catch(App.fail); }
    var j = laLop ? await goi('GET', '/v1/lop/dua?lop=' + encodeURIComponent(F.o) + (ky ? '&tuan=' + ky : '')) : await App.store.leaderboard(F.o === 'khoi' ? g : 0, ky === 'truoc'); if (!alive() || !el.isConnected) return;
    var vao = laLop ? j.thamGia : j.showRank, toi = j.rows.find(function (r) { return r.toi; }), h = '<div class="toolbar">' + (o.co ? '' : '<div class="chips">' + lops.map(function (l) { return [l.id, App.GB.tenLop(l.ten)]; }).concat(g ? [['khoi', 'Khối ' + g]] : [], [['tat', 'Toàn trang']]).map(function (t) { return '<button class="chip ' + (t[0] === F.o ? 'on' : '') + '" data-o="' + esc(t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>') + kyNut(ky, laLop) + '</div>' + (ky ? '' : '<p class="muted small">Còn ' + hetTuan() + ' nữa là chốt bảng tuần.</p>');
    if (j.tat) h += '<div class="callout">Thầy cô đang tắt bảng xếp hạng của lớp. Em xem bảng khối hoặc toàn trang ở mục Thành tích, xếp hạng.</div>';
    else {
      if (!vao) h += '<section class="card dua-moi"><h3>Tham gia xếp hạng cùng ' + (laLop ? 'lớp' : 'các bạn') + '</h3><p>Em bấm tham gia thì ' + (laLop ? 'các bạn trong lớp' : 'các bạn có tài khoản') + ' thấy <b>biệt danh</b>, <b>điểm học tập</b> tích lũy và <b>số phấn</b> của em, không thấy điểm từng bài hay bài làm. ' + (ky ? '' : 'Tuần này em có <b>' + vn(j.toi.diem) + ' điểm</b>.') + '</p><div><button class="btn primary" data-vao>Tham gia</button></div></section>';
      else if (toi && !ky) { var tr = j.rows[toi.hang - 2], cach = tr ? tr.diem - toi.diem + 1 : 0; h += '<section class="dua-toi"><span class="dua-hang">' + (toi.diem ? toi.hang : '–') + '</span><div><b>' + (!toi.diem ? 'Tuần này em chưa có điểm nào' : toi.hang === 1 ? 'Em đang dẫn đầu, giữ vững nhé!' : 'Còn ' + vn(cach) + ' điểm nữa là vượt ' + esc(tr.nick)) + '</b><span>' + vn(toi.diem) + ' điểm học tập, ' + vn(toi.xp) + ' phấn' + (toi.hang > 1 && toi.diem ? ', cần khoảng ' + Math.max(1, Math.ceil(cach / 2)) + ' câu đúng' : '') + '</span></div></section>'; }
      h += j.rows.length ? buc(j.rows) + bang(j.rows) : '<div class="empty">Chưa có bạn nào trên bảng. Em mở đầu nhé.</div>';
      if (vao) h += '<p class="muted small">Biệt danh của em: <b>' + esc(App.user.fullname) + '</b>. <button class="linkish" data-ten>Đổi biệt danh</button> <button class="linkish" data-roi-dua>Thôi tham gia</button></p>';
    }
    el.innerHTML = h;
    async function dat(bat) { if (laLop) await goi('POST', '/v1/lop', { viec: 'dua', id: F.o, bat: bat }); else App.user = await App.store.updateMe({ showRank: bat }); await lai(); }
    function doiTen(xong) { var m = U.openModal({ title: 'Biệt danh trên bảng xếp hạng', body: '<label class="field"><span>Các bạn sẽ thấy tên này</span><input class="input lg" id="bd" minlength="2" maxlength="30" value="' + esc(App.user.fullname) + '"></label><p class="muted small">Đừng dùng họ tên đầy đủ hay số điện thoại.</p>', actions: [{ label: 'Hủy', kind: 'ghost' }, { label: 'Dùng tên này', kind: 'primary', onClick: async function () { App.user = await App.store.updateMe({ fullname: $('#bd', m.el).value }); await xong(); App.refreshShell(); } }] }); }
    $$('[data-o]', el).forEach(function (b) { b.onclick = function () { F.o = b.getAttribute('data-o'); lai(); }; }); $$('[data-ky]', el).forEach(function (b) { b.onclick = function () { F.ky = b.getAttribute('data-ky'); if (o.co) App.S.xhKy = F.ky; lai(); }; });
    var v = $('[data-vao]', el); if (v) v.onclick = function () { doiTen(function () { return dat(true); }); }; var t = $('[data-ten]', el); if (t) t.onclick = function () { doiTen(function () { return lai(); }); }; var r = $('[data-roi-dua]', el); if (r) r.onclick = function () { dat(false).catch(App.fail); };
  };
})();
