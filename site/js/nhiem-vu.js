/* Bảng Xanh – Nhiệm vụ hằng ngày, hằng tuần và Bảng đua (lớp của em, khối, toàn trang). */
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
  function thuc(p) { return p.filter(function (x) { return !/^N:/.test(x.key || ''); }); }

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
  App.NhiemVu = { ds: ds, nhan: nhan };
  function dong(n) { return '<li class="' + (n.xong ? 'xong' : '') + '"><a href="#' + n.di + '"><span class="nv-o">' + (n.xong ? icon('check') : '') + '</span><span class="nv-ten"><b>' + esc(n.ten) + '</b>' + (n.can > 1 && !n.xong ? '<span class="bar"><i style="width:' + Math.round(n.co / n.can * 100) + '%"></i></span>' : '') + '</span><span class="nv-so">' + (n.nhan ? 'Đã cộng' : n.xong ? 'Xong' : n.can > 1 ? n.co + '/' + n.can : '') + '</span><span class="nv-phan">+' + n.thuong + '</span></a></li>'; }
  function khoi(x, ca) { var N = ds(x), d = N.ngay.filter(function (n) { return n.xong; }).length; return '<div class="nv-khoi"><div class="card-head"><h2>Nhiệm vụ hôm nay</h2><span class="muted small">' + (d === 3 ? 'Xong cả 3, mai có nhiệm vụ mới' : 'xong ' + d + '/3') + '</span></div><ul class="nv-ds">' + N.ngay.map(dong).join('') + '</ul>' + (ca ? '<div class="card-head"><h2>Nhiệm vụ tuần</h2></div><ul class="nv-ds">' + N.tuan.map(dong).join('') + '</ul>' : '') + '</div>'; }
  App.oNhiemVu = function (el, x) { if (el && x) el.innerHTML = khoi(x, false); };
  var hen = null;
  document.addEventListener('bx:hoc', function (e) {
    var k = e.detail && e.detail.row && e.detail.row.key; if (/^N:/.test(k || '') || !App.store || (App.user && App.user.gv)) return; clearTimeout(hen);
    hen = setTimeout(async function () { try { var x = await App.layThanhTich(), moi = await nhan(x); if (moi.length) { U.toast('Xong nhiệm vụ: ' + moi.map(function (n) { return n.ten.toLowerCase(); }).join(', ') + '. Em được thêm ' + moi.reduce(function (a, n) { return a + n.thuong; }, 0) + ' phấn!', 'ok'); App.capNhatPhan(); } } catch (er) { /* bỏ qua */ } }, 700);
  });

  /* ---------- Bảng đua ---------- */
  function hetTuan() { var d = App.dauTuan(); d.setDate(d.getDate() + 7); var g = Math.floor((d - Date.now()) / 3600000); return g >= 24 ? Math.floor(g / 24) + ' ngày ' + (g % 24 ? g % 24 + ' giờ' : '') : g + ' giờ'; }
  function buc(rows) {
    var a = rows.filter(function (r) { return r.xp > 0; }).slice(0, 3); if (a.length < 2) return '';
    return '<div class="buc">' + [a[1], a[0], a[2]].map(function (r) { return r ? '<div class="buc-o h' + r.hang + (r.toi ? ' toi' : '') + '"><b>' + esc(r.nick) + '</b><span>' + vn(r.xp) + ' phấn</span><i>' + r.hang + '</i></div>' : '<div class="buc-o trong"></div>'; }).join('') + '</div>';
  }
  function bangDua(rows) { return '<div class="table-wrap"><table class="table xh-tb"><thead><tr><th>Hạng</th><th>Biệt danh</th>' + (rows.some(function (r) { return r.grade; }) ? '<th>Lớp</th>' : '') + '<th class="num p-an">Bài</th><th class="num">Phấn</th></tr></thead><tbody>' + rows.map(function (r) { return '<tr class="' + (r.toi ? 'me-row' : '') + '"><td><span class="rank r' + (r.xp > 0 ? r.hang : 0) + '">' + (r.xp > 0 ? r.hang : '–') + '</span></td><td>' + esc(r.nick) + (r.toi ? ' <span class="badge">Em</span>' : '') + '</td>' + (r.grade !== undefined ? '<td>' + (r.grade || '') + '</td>' : '') + '<td class="num p-an">' + r.n + '</td><td class="num"><b>' + vn(r.xp) + '</b></td></tr>'; }).join('') + '</tbody></table></div>'; }
  App.bangDuaLop = async function (main, alive, lop) {
    var truoc = App.S.duaTruoc, j = await goi('GET', '/v1/lop/dua?lop=' + encodeURIComponent(lop) + (truoc ? '&tuan=truoc' : '')), l = { id: lop, ten: j.ten }, hien = App.S.duaTen;
    if (hien) { var T = {}; (await goi('GET', '/v1/gv/tien-do?lop=' + encodeURIComponent(lop))).hs.forEach(function (h) { T[h.id] = h.ten; }); j.rows.forEach(function (r) { if (T[r.id]) r.nick = T[r.id]; }); }
    if (!alive()) return;
    main.innerHTML = '<div class="page">' + App.dauLop(l, 'dua') + (App.coPhong && App.coPhong() ? '<div class="vao-phong"><b>Cho cả lớp đua thuyền rồng?</b><span>Thầy cô mở phòng, chiếu mã lên bảng, các em vào bằng điện thoại, không cần tài khoản.</span><a class="btn primary" href="#trochoi/dua-thuyen">Mở cuộc đua</a></div>' : '') + '<div class="toolbar"><p class="muted">' + (j.tat ? '' : 'Tính số phấn từ thứ Hai đến Chủ nhật. Chỉ có những em đã bấm Tham gia đua.') + '</p><div class="row-btns"><label class="check"><input type="checkbox" id="dua-ten"' + (hien ? ' checked' : '') + '><span>Hiện tên trong sổ lớp</span></label><div class="seg" role="group" aria-label="Tuần"><button class="seg-btn ' + (truoc ? '' : 'on') + '" data-t="">Tuần này</button><button class="seg-btn ' + (truoc ? 'on' : '') + '" data-t="1">Tuần trước</button></div></div></div>' +
      (j.tat ? '<section class="card"><h2>Bảng đua đang tắt</h2><p>Thầy cô bật lại ở Sổ lớp, Cài đặt lớp.</p></section>' : j.rows.length ? buc(j.rows) + bangDua(j.rows) : '<div class="empty">Chưa có em nào tham gia đua. Các em bấm Tham gia đua ở mục Bảng đua.</div>') + '</div>';
    $('#dua-ten').onchange = function () { App.S.duaTen = this.checked; App.rerender(); };
    $$('[data-t]', main).forEach(function (b) { b.onclick = function () { App.S.duaTruoc = !!b.getAttribute('data-t'); App.rerender(); }; });
  };
  App.views.rank = async function (main, alive) {
    if (App.store.mode !== 'cloud') { App.S.sauVao = 'rank'; App.showAuth('login', 'hs'); return; }
    if (App.user.gv) { var lg = (await goi('GET', '/v1/gv/lop')).lop; if (!alive()) return; if (lg.length && !App.S.xhChung) { App.go('lophoc/' + lg[0].id + '/dua'); return; } }
    var lops = []; try { lops = (await App.lopToi()).filter(function (l) { return !l.moi; }); } catch (e) { /* mất mạng */ } if (!alive()) return;
    var F = App.S.xh || (App.S.xh = { o: lops.length ? lops[0].id : 'khoi', truoc: false }); if (F.o !== 'khoi' && F.o !== 'tat' && !lops.some(function (l) { return l.id === F.o; })) F.o = 'khoi';
    var g = App.user.grade || 0, laLop = F.o !== 'khoi' && F.o !== 'tat';
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Bảng đua tuần</h1><p class="muted">' + (F.truoc ? 'Kết quả tuần trước.' : 'Còn ' + hetTuan() + ' nữa là chốt bảng. Phấn kiếm được từ làm bài, học bài, trò chơi và nhiệm vụ.') + '</p></div></header>' +
      '<div class="toolbar"><div class="chips">' + lops.map(function (l) { return [l.id, /^(\d|[A-Za-z]\d)/.test(l.ten) ? 'Lớp ' + l.ten : l.ten]; }).concat(g ? [['khoi', 'Khối ' + g]] : [], [['tat', 'Toàn trang']]).map(function (t) { return '<button class="chip ' + (t[0] === F.o || (F.o === 'khoi' && !g && t[0] === 'tat') ? 'on' : '') + '" data-o="' + esc(t[0]) + '">' + esc(t[1]) + '</button>'; }).join('') + '</div><div class="seg" role="group" aria-label="Tuần"><button class="seg-btn ' + (F.truoc ? '' : 'on') + '" data-t="0">Tuần này</button><button class="seg-btn ' + (F.truoc ? 'on' : '') + '" data-t="1">Tuần trước</button></div></div><div class="cols wide-left xh-cot"><div id="xh"><div class="loading">Đang tải…</div></div><section class="card" id="xh-nv"></section></div></div>';
    $$('[data-o]', main).forEach(function (b) { b.onclick = function () { F.o = b.getAttribute('data-o'); App.rerender(); }; });
    $$('[data-t]', main).forEach(function (b) { b.onclick = function () { F.truoc = b.getAttribute('data-t') === '1'; App.rerender(); }; });
    App.layThanhTich().then(function (x) { var el = $('#xh-nv'); if (el) el.innerHTML = khoi(x, true); }).catch(function () { /* bỏ qua */ });
    var j; try { j = laLop ? await goi('GET', '/v1/lop/dua?lop=' + encodeURIComponent(F.o) + (F.truoc ? '&tuan=truoc' : '')) : await App.store.leaderboard(F.o === 'khoi' ? g : 0, F.truoc); } catch (e) { if (alive()) $('#xh').innerHTML = '<div class="empty">' + esc(e.userMessage || e.message) + '</div>'; return; }
    if (!alive()) return;
    var vao = laLop ? j.thamGia : j.showRank, toi = j.rows.find(function (r) { return r.toi; }), h = '';
    if (j.tat) h = '<div class="callout">Thầy cô đang tắt bảng đua của lớp. Em xem bảng khối hoặc toàn trang nhé.</div>';
    else {
      if (!vao) h += '<section class="card dua-moi"><h2>Tham gia đua cùng ' + (laLop ? 'lớp' : 'các bạn') + '</h2><p>Em bấm tham gia thì ' + (laLop ? 'các bạn trong lớp' : 'các bạn có tài khoản') + ' thấy <b>biệt danh</b> và <b>số phấn</b> của em, không thấy điểm hay bài làm. Tuần này em có <b>' + vn(j.toi.xp) + ' phấn</b>.</p><div><button class="btn primary" id="xh-vao">Tham gia đua</button></div></section>';
      else if (toi && !F.truoc) {
        var tr = j.rows[toi.hang - 2], cach = tr ? tr.xp - toi.xp + 1 : 0;
        h += '<section class="dua-toi"><span class="dua-hang">' + (toi.xp ? toi.hang : '–') + '</span><div><b>' + (!toi.xp ? 'Tuần này em chưa có phấn nào' : toi.hang === 1 ? 'Em đang dẫn đầu, giữ vững nhé!' : 'Còn ' + vn(cach) + ' phấn nữa là vượt ' + esc(tr.nick)) + '</b><span>' + vn(toi.xp) + ' phấn' + (toi.hang > 1 && toi.xp ? ', khoảng ' + Math.max(1, Math.ceil(cach / 2)) + ' câu đúng' : '') + '</span></div><a class="btn primary" href="#demoi">' + icon('bolt') + 'Làm đề hôm nay</a></section>';
      }
      h += j.rows.length ? buc(j.rows) + bangDua(j.rows) : '<div class="empty">Chưa có bạn nào trên bảng. Em mở đầu nhé.</div>';
      if (vao) h += '<p class="muted small">Biệt danh của em: <b>' + esc(App.user.fullname) + '</b>. <button class="linkish" id="xh-ten">Đổi biệt danh</button> <button class="linkish" id="xh-roi">Thôi tham gia</button></p>';
    }
    $('#xh').innerHTML = h;
    async function dat(bat) { if (laLop) { await goi('POST', '/v1/lop', { viec: 'dua', id: F.o, bat: bat }); } else App.user = await App.store.updateMe({ showRank: bat }); App.rerender(); }
    function doiTen(xong) { var m = U.openModal({ title: 'Biệt danh trên bảng đua', body: '<label class="field"><span>Các bạn sẽ thấy tên này</span><input class="input lg" id="bd" minlength="2" maxlength="30" value="' + esc(App.user.fullname) + '"></label><p class="muted small">Đừng dùng họ tên đầy đủ hay số điện thoại.</p>', actions: [{ label: 'Hủy', kind: 'ghost' }, { label: 'Dùng tên này', kind: 'primary', onClick: async function () { App.user = await App.store.updateMe({ fullname: $('#bd', m.el).value }); await xong(); App.refreshShell(); } }] }); }
    var v = $('#xh-vao'); if (v) v.onclick = function () { doiTen(function () { return dat(true); }); };
    var t = $('#xh-ten'); if (t) t.onclick = function () { doiTen(async function () { App.rerender(); }); };
    var r = $('#xh-roi'); if (r) r.onclick = function () { dat(false).catch(App.fail); };
  };
})();
