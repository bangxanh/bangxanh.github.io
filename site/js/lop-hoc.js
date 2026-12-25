/* Bảng Xanh – Lớp học: sổ lớp cho giáo viên, vào lớp bằng mã cho học sinh, trang quản trị toàn trang.
   Máy chủ: các địa chỉ /v1/gv/… (giáo viên), /v1/lop (học sinh), /v1/ql/… (quản trị viên) trong worker/may-chu/index.js. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, esc = U.esc, icon = U.icon, $ = U.$, $$ = U.$$, Cloud = window.BXStore.Cloud, NGAY = 86400000;
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function ma(x) { return encodeURIComponent(x); }
  function vn(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  function so1(x) { return x === null ? '' : U.num(x, 1); }
  function gan(t) { return t ? U.ago(new Date(t).toISOString()) : 'chưa vào lần nào'; }
  function gonTuan(k) { var p = String(k).split('-'); return p[2] + '/' + p[1]; }
  function linkLop(m) { return App.diaChiTrang() + '#thamgia/' + m; }
  function tenHs(h) { return h.ten || h.nick; }
  function tenLop(l) { return /^(\d|[A-Za-z]\d)/.test(l.ten) ? 'Lớp ' + l.ten : l.ten; }
  App.laGv = function () { return !!(App.user && App.user.gv && App.store.mode === 'cloud'); };

  /* ---------- Tính toán ---------- */
  function gop(mon, s) {
    var t = [0, 0, 0, 0]; Object.keys(mon || {}).forEach(function (k) { if (!s || k === s) for (var i = 0; i < 4; i++) t[i] += mon[k][i] || 0; });
    return { lam: t[0], hoc: t[3], d: t[1] ? t[2] / t[1] : null, sd: t[1] };
  }
  function tenRieng(n) { var p = String(n || '').trim().split(/\s+/); return p[p.length - 1] + ' ' + p.join(' '); }
  function diem(d) { return d === null ? '<span class="muted">chưa có</span>' : '<span class="score ' + U.scoreClass(d) + '">' + so1(d) + '</span>'; }
  function cot(ds, nhan) {
    var max = Math.max.apply(null, ds.map(function (i) { return i.v; }).concat([1]));
    return '<div class="cols-chart' + (ds.length > 8 ? ' cot-nhieu' : '') + '" role="img" aria-label="' + esc(nhan + ': ' + ds.map(function (i) { return i.l + ' ' + i.v; }).join(', ')) + '">' + ds.map(function (it) { return '<div class="cc"><span class="cc-v">' + (it.v ? vn(it.v) : '') + '</span><span class="cc-bar" style="height:' + Math.max(2, it.v / max * 100) + '%"></span><span class="cc-l">' + esc(it.l) + '</span></div>'; }).join('') + '</div>';
  }
  /* Dòng "sĩ số" ở góc bảng */
  function siSo(ds) { return '<dl class="tt-so sl-so">' + ds.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd><small>' + (x[2] || '') + '</small></div>'; }).join('') + '</dl>'; }

  function canGv(main) {
    if (App.laGv()) return true;
    var dn = !App.isGuest();
    main.innerHTML = '<div class="page narrow"><header class="page-head"><div><h1>Lớp học</h1><p class="muted">Dành cho thầy cô: mở lớp, biết sĩ số, xem từng học sinh học tới đâu và quản lí tài khoản của các em.</p></div></header>' +
      '<section class="card"><h2>Mục này cần tài khoản thầy cô</h2><p>' + (dn ? '<b>' + esc(App.user.username) + '</b> đang là tài khoản học sinh. Thầy cô đổi sang tài khoản thầy cô ở mục Tài khoản.' : 'Tạo tài khoản thầy cô mất chưa tới một phút, rồi mở lớp và lấy mã đưa cho học sinh.') + '</p>' +
      '<div class="row-btns">' + (dn ? '<a class="btn primary" href="#account">Mở mục Tài khoản</a>' : '<button class="btn primary" data-dn="login">Đăng nhập</button><button class="btn ghost" data-dn="reg">Tạo tài khoản thầy cô</button>') + '<a class="btn ghost" href="#thamgia">Em là học sinh, em có mã lớp</a></div></section></div>';
    $$('[data-dn]', main).forEach(function (b) { b.onclick = function () { App.S.sauVao = 'lophoc'; App.showAuth(b.getAttribute('data-dn'), 'gv'); }; });
    return false;
  }

  /* ---------- Giáo viên: danh sách lớp ---------- */
  function theLop(l) {
    return '<article class="sl-o"><a class="sl-the" href="#lophoc/' + esc(l.id) + '"><span class="sl-the-ten"><b>' + esc(l.ten) + '</b><small>' + (l.grade ? 'Lớp ' + l.grade : 'Nhiều khối') + (l.mo ? '' : ', đang đóng') + '</small></span><span class="sl-the-so"><b>' + l.si + '</b> học sinh</span><span class="sl-the-so"><b>' + l.hoc + '</b> học tuần này</span>' + (l.cho ? '<span class="pill amber">' + l.cho + ' chờ nhận lời</span>' : '') + '<span class="bar"><i style="width:' + (l.si ? Math.round(l.hoc / l.si * 100) : 0) + '%"></i></span></a>' + (l.phong ? '<a class="sl-o-mo" href="#lophoc/' + esc(l.id) + '/phong"><i></i>' + l.phong + ' phòng đang mở, bấm để vào</a>' : '') + '<div class="sl-o-phong"><a class="de" href="#lophoc/' + esc(l.id) + '/phong/moi-de">' + icon('exam') + 'Mở phòng làm đề</a><a class="choi" href="#lophoc/' + esc(l.id) + '/phong/moi-choi">' + icon('game') + 'Mở phòng giải trí</a></div></article>';
  }
  App.views.lophoc = async function (main, alive) {
    if (!App.laGv()) return App.store.mode === 'cloud' || App.isGuest() && App.cloudOn() && App.routeArg ? App.lopHs(main, alive) : canGv(main);
    var p = String(App.routeArg || '').split('/');
    if (p[1] === 'bai') return p[2] ? App.motBaiGiao(main, alive, p[0], p[2]) : App.baiCuaLop(main, alive, p[0]);
    if (p[1] === 'tiendo') return App.tienDoLop(main, alive, p[0]);
    if (p[1] === 'dua') return App.bangDuaLop(main, alive, p[0]);
    if (p[1] === 'phong') return App.phongGv(main, alive, p[0], p.slice(2));
    if (p[1]) return motHs(main, alive, p[0], p[1]);
    if (p[0]) return soLop(main, alive, p[0]);
    var j = await goi('GET', '/v1/gv/lop'); if (!alive()) return;
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Lớp học của tôi</h1><p class="muted">' + (j.lop.length ? 'Chọn một lớp để xem sĩ số, điểm và hoạt động của từng học sinh.' : 'Mỗi lớp có một mã. Học sinh nhập mã là vào lớp, từ đó thầy cô thấy kết quả học của các em.') + '</p></div><div class="row-btns"><button class="btn primary" id="lop-moi">' + icon('plus') + 'Mở lớp mới</button></div></header>' +
      (j.lop.length ? '<div class="sl-luoi">' + j.lop.map(theLop).join('') + '</div>' : '<section class="card"><h2>Bắt đầu với lớp đầu tiên</h2><ol class="sl-buoc"><li><b>Mở lớp</b>, ví dụ "12A1" hoặc "Nhóm Toán tối thứ Ba".</li><li><b>Đưa mã lớp cho học sinh</b>, hoặc tạo sẵn tài khoản rồi in phiếu phát cho các em.</li><li><b>Theo dõi</b>: ai đã học, điểm từng môn, ai lâu chưa vào.</li></ol></section>') + '</div>';
    $('#lop-moi').onclick = function () { suaLop(null); };
  };
  function suaLop(l) {
    var m = U.openModal({
      title: l ? 'Cài đặt lớp' : 'Mở lớp mới',
      body: '<div class="stack"><label class="field"><span>Tên lớp</span><input class="input" id="lp-t" maxlength="40" placeholder="ví dụ: 12A1" value="' + esc(l ? l.ten : '') + '"></label><label class="field"><span>Khối lớp</span><select class="input" id="lp-g">' + App.gradeOptions(l ? l.grade : 12, true).replace('Tất cả các lớp', 'Nhiều khối') + '</select></label>' +
        (l ? '<label class="check"><input type="checkbox" id="lp-mo"' + (l.mo ? ' checked' : '') + '><span>Nhận thêm học sinh bằng mã <b class="mono">' + esc(l.ma) + '</b></span></label><label class="check"><input type="checkbox" id="lp-dua"' + (l.dua === false ? '' : ' checked') + '><span>Cho học sinh xem bảng xếp hạng của lớp</span></label><div class="row-btns"><button class="btn sm ghost" id="lp-ma">' + icon('reset') + 'Đổi mã khác</button><button class="btn sm danger ghost" id="lp-xoa">' + icon('trash') + 'Xóa lớp</button></div>' : '') + '</div>',
      actions: [{ label: 'Hủy', kind: 'ghost' }, { label: l ? 'Lưu' : 'Mở lớp', kind: 'primary', onClick: async function () {
        var b = { viec: l ? 'sua' : 'tao', ten: $('#lp-t').value, grade: Number($('#lp-g').value) }; if (l) { b.id = l.id; b.mo = $('#lp-mo').checked; b.dua = $('#lp-dua').checked; }
        var r = await goi('POST', '/v1/gv/lop', b); U.toast(l ? 'Đã lưu.' : 'Đã mở lớp.', 'ok'); if (l) App.rerender(); else { App.S.themHs = true; App.go('lophoc/' + r.id); }
      } }]
    });
    if (!l) return;
    $('#lp-ma').onclick = async function () { if (!(await U.confirmBox('Đổi mã lớp? Mã và đường dẫn cũ sẽ không dùng được nữa. Học sinh đã trong lớp không bị ảnh hưởng.', 'Đổi mã'))) return; try { await goi('POST', '/v1/gv/lop', { viec: 'doi-ma', id: l.id }); m.close(); U.toast('Đã đổi mã lớp.', 'ok'); App.rerender(); } catch (e) { App.fail(e); } };
    $('#lp-xoa').onclick = function () {
      m.close();
      U.openModal({ title: 'Xóa lớp ' + l.ten, body: '<p>Lớp và tên học sinh thầy cô đặt trong sổ sẽ bị xóa, <b>không khôi phục được</b>. Tài khoản và kết quả học của các em vẫn còn.</p>' + (l.soTao ? '<label class="check"><input type="checkbox" id="lx-tk"><span>Xóa luôn ' + l.soTao + ' tài khoản do thầy cô tạo, cùng toàn bộ kết quả của các em đó</span></label>' : ''),
        actions: [{ label: 'Giữ lại', kind: 'ghost' }, { label: 'Xóa lớp', kind: 'danger', onClick: async function () { var c = $('#lx-tk'); await goi('POST', '/v1/gv/lop', { viec: 'xoa', id: l.id, taiKhoan: !!(c && c.checked) }); U.toast('Đã xóa lớp.', 'ok'); App.go('lophoc'); } }] });
    };
  }

  /* ---------- Sổ lớp ---------- */
  var COT = [['ten', 'Học sinh', ''], ['diem', 'Điểm TB', 'num'], ['lam', 'Bài làm', 'num p-an'], ['hoc', 'Bài học', 'num p-an'], ['ht', 'Học tập tuần', 'num'], ['gt', 'Giải trí tuần', 'num p-an'], ['phan', 'Phấn tuần', 'num p-an'], ['gan', 'Vào gần nhất', 'p-an']];
  function chuY(ds) {
    var nay = Date.now(), ra = [];
    ds.forEach(function (h) {
      if (h.cho || h.locked) return; var g = gop(h.mon), ng = h.gan ? Math.floor((nay - h.gan) / NGAY) : null;
      if (ng === null) ra.push([h, 'chưa đăng nhập lần nào', 3]); else if (ng >= 7) ra.push([h, ng + ' ngày chưa vào học', 2 + ng / 1000]);
      else if (g.sd >= 3 && g.d < 5) ra.push([h, 'điểm trung bình ' + so1(g.d), 1]);
    });
    return ra.sort(function (a, b) { return b[2] - a[2]; });
  }
  async function soLop(main, alive, id) {
    var j = await goi('GET', '/v1/gv/hoc-sinh?lop=' + ma(id)); if (!alive()) return;
    var l = j.lop, F = App.S.sl || (App.S.sl = { mon: '', xep: 'ten', dao: false, q: '' });
    var trong = j.hs.filter(function (h) { return !h.cho; }), tuan = trong.filter(function (h) { return h.tuan[1] > 0; }).length, bai = trong.reduce(function (a, h) { return a + h.tuan[1]; }, 0), truoc = trong.reduce(function (a, h) { return a + h.truoc[1]; }, 0), y = chuY(j.hs), cho = j.hs.length - trong.length;
    l.soTao = j.hs.filter(function (h) { return h.tuTao; }).length;
    function tbLop() { var a = trong.map(function (h) { return gop(h.mon, F.mon).d; }).filter(function (d) { return d !== null; }); return a.length ? a.reduce(function (x, z) { return x + z; }, 0) / a.length : null; }
    main.innerHTML = '<div class="page"><section class="tt-dau sl-dau"><div class="sl-ten"><a class="sl-ve" href="#lophoc">' + icon('left') + 'Tất cả lớp</a><h1>' + esc(tenLop(l)) + '</h1><p class="muted">Mã vào lớp: <button class="sl-ma" id="sl-ma" title="Chép mã">' + esc(l.ma) + '</button>' + (l.mo ? '' : ' (đang đóng)') + '</p></div>' +
      siSo([['Sĩ số', trong.length, cho ? cho + ' em chờ nhận lời' : 'học sinh'], ['Học tuần này', tuan, trong.length ? Math.round(tuan / trong.length * 100) + '% sĩ số' : ''], ['Chưa học', trong.length - tuan, 'trong tuần này'], ['Bài tuần này', vn(bai), 'tuần trước ' + vn(truoc)]]) + '</section>' + App.tabLop(l, 'so') + '<div id="sl-phong">' + App.cuaPhong(l.id) + '</div>' +
      '<div class="toolbar"><div class="filters"><select class="input" id="sl-m" aria-label="Môn">' + App.subjOptions(F.mon, true, l.grade) + '</select>' + (j.hs.length > 12 ? '<div class="searchbox">' + icon('search') + '<input class="input" id="sl-q" placeholder="Tìm học sinh" value="' + esc(F.q) + '" aria-label="Tìm học sinh"></div>' : '') + '</div>' +
      '<div class="row-btns"><button class="btn primary" id="sl-them">' + icon('plus') + 'Thêm học sinh</button>' + (trong.length ? '<button class="btn ghost" id="sl-giao">' + icon('exam') + 'Giao bài, nhiệm vụ</button>' : '') + (trong.length ? '<button class="btn ghost" id="sl-xls">' + icon('download') + 'Xuất Excel</button>' : '') + '<button class="btn ghost" id="sl-cd">' + icon('settings') + 'Cài đặt lớp</button></div></div>' +
      '<p class="muted small" id="sl-tinh" hidden></p><div id="sl-bang"></div>' +
      (trong.length ? '<div class="cols"><section class="card"><h2>Cần để ý</h2>' + (y.length ? '<ul class="plain-list">' + y.slice(0, 8).map(function (x) { return '<li><a class="pl-row" href="#lophoc/' + esc(l.id) + '/' + esc(x[0].id) + '"><span class="dot" style="background:' + (x[2] >= 2 ? 'var(--warn)' : 'var(--bad)') + '"></span><span><b>' + esc(tenHs(x[0])) + '</b><small>' + esc(x[1]) + '</small></span></a></li>'; }).join('') + '</ul>' + (y.length > 8 ? '<p class="muted small">và ' + (y.length - 8) + ' em khác</p>' : '') : '<p class="muted">Cả lớp đều vào học trong 7 ngày qua, không em nào có điểm trung bình dưới 5.</p>') + '</section>' +
        '<section class="card"><h2>Số học sinh học bài mỗi tuần</h2>' + cot(j.tuan.map(function (t) { return { l: gonTuan(t[0]), v: t[1] }; }), 'Số học sinh học bài theo tuần') + '<p class="muted small">Ngày ghi dưới cột là thứ Hai đầu tuần.</p></section></div>' : '') + '</div>';
    function ve() {
      var q = U.plain(F.q), ds = j.hs.filter(function (h) { return !q || U.plain(h.ten + ' ' + h.nick + ' ' + h.username).indexOf(q) >= 0; });
      var kh = { ten: function (h) { return tenRieng(tenHs(h)); }, diem: function (h) { var d = gop(h.mon, F.mon).d; return d === null ? -1 : d; }, lam: function (h) { return gop(h.mon, F.mon).lam; }, hoc: function (h) { return gop(h.mon, F.mon).hoc; }, phan: function (h) { return h.tuan[0]; }, ht: function (h) { return h.tuan[2]; }, gt: function (h) { return h.tuan[3] || 0; }, gan: function (h) { return h.gan; } }[F.xep];
      ds.sort(function (a, b) { var x = kh(a), z = kh(b), r = typeof x === 'string' ? x.localeCompare(z, 'vi') : z - x; return (a.cho - b.cho) || (F.dao ? -r : r); });
      var tb = tbLop();
      $('#sl-bang').innerHTML = !j.hs.length ? '<div class="empty"><p>Lớp chưa có học sinh.</p><p class="muted">Đọc mã <b class="mono">' + esc(l.ma) + '</b> cho các em, hoặc bấm Thêm học sinh.</p></div>' :
        '<div class="hoc-ba sl-ba"><div class="table-wrap"><table class="table sl-tb"><thead><tr><th class="num">STT</th>' + COT.map(function (c) { return '<th class="' + c[2] + '" aria-sort="' + (F.xep === c[0] ? (F.dao ? 'descending' : 'ascending') : 'none') + '"><button data-xep="' + c[0] + '">' + c[1] + (F.xep === c[0] ? '<span aria-hidden="true">' + ((c[0] === 'ten') !== F.dao ? ' ↑' : ' ↓') + '</span>' : '') + '</button></th>'; }).join('') + '</tr></thead><tbody>' +
        (ds.length ? ds.map(function (h, i) {
          var g = gop(h.mon, F.mon), link = '#lophoc/' + esc(l.id) + '/' + esc(h.id);
          if (h.cho) return '<tr class="sl-cho"><td class="num">' + (i + 1) + '</td><td><b>' + esc(h.ten || h.username) + '</b> <span class="pill amber">Chờ nhận lời</span></td><td colspan="6" class="muted">Em mở Bảng Xanh và bấm Nhận lời thì thầy cô mới thấy kết quả.</td><td class="p-an"><button class="linkish small danger" data-huy="' + esc(h.id) + '">Hủy lời mời</button></td></tr>';
          return '<tr data-di="' + link + '"><td class="num">' + (i + 1) + '</td><td><a class="sl-hs" href="' + link + '"><b>' + esc(tenHs(h)) + '</b><small>' + esc(h.ten && h.nick !== h.ten && !/^Bạn số /.test(h.nick) ? h.nick + ', ' + h.username : h.username) + '</small></a>' + (h.locked ? ' <span class="pill red">Đã khóa</span>' : h.mkTam && h.tuTao && !h.gan ? ' <span class="pill gray">Chưa dùng</span>' : '') + '</td><td class="num">' + diem(g.d) + '</td><td class="num p-an">' + vn(g.lam) + '</td><td class="num p-an">' + vn(g.hoc) + '</td><td class="num"><b>' + vn(h.tuan[2]) + '</b></td><td class="num p-an">' + vn(h.tuan[3]) + '</td><td class="num p-an">' + vn(h.tuan[0]) + '</td><td class="p-an">' + esc(gan(h.gan)) + '</td></tr>';
        }).join('') : '<tr><td colspan="9" class="empty small">Không có học sinh nào khớp.</td></tr>') + '</tbody>' + (tb !== null && !q ? '<tfoot><tr><td></td><td>Trung bình cả lớp</td><td class="num">' + diem(tb) + '</td><td colspan="6"></td></tr></tfoot>' : '') + '</table></div></div>';
      $$('[data-xep]', main).forEach(function (b) { b.onclick = function () { var k = b.getAttribute('data-xep'); if (F.xep === k) F.dao = !F.dao; else { F.xep = k; F.dao = false; } ve(); var n = $('[data-xep="' + k + '"]', main); if (n) n.focus(); }; });
      $$('[data-di]', main).forEach(function (r) { r.onclick = function (e) { if (!e.target.closest('a,button')) location.hash = r.getAttribute('data-di').slice(1); }; });
      $$('[data-huy]', main).forEach(function (b) { b.onclick = async function () { try { await goi('POST', '/v1/gv/hoc-sinh', { viec: 'bo', lop: l.id, id: b.getAttribute('data-huy') }); U.toast('Đã hủy lời mời.', 'ok'); App.rerender(); } catch (e) { App.fail(e); } }; });
    }
    ve();
    $('#sl-ma').onclick = function () { U.copyText(l.ma); };
    App.phongMoGv($('#sl-phong'), l).catch(function () { /* mất mạng: vẫn còn hai nút mở phòng */ });
    $('#sl-m').onchange = function () { F.mon = this.value; ve(); };
    var o = $('#sl-q'); if (o) o.oninput = function () { F.q = this.value; ve(); }; else F.q = '';
    $('#sl-them').onclick = function () { themHs(l); };
    $('#sl-cd').onclick = function () { suaLop(l); };
    var sg = $('#sl-giao'); if (sg) sg.onclick = function () { App.chonGiao(l); };
    var xl = $('#sl-xls'); if (xl) xl.onclick = function () { xuatLop(l, trong).catch(App.fail); };
    if (App.S.themHs) { App.S.themHs = false; themHs(l); }
    /* Tài khoản có từ trước khi có sổ lớp: tính lại kết quả cũ một lần */
    var cu = j.hs.filter(function (h) { return h.chuaTinh; });
    if (cu.length) {
      var tt = $('#sl-tinh'); tt.hidden = false;
      try {
        for (var i = 0; i < cu.length; i++) { tt.textContent = 'Đang cộng kết quả cũ của ' + tenHs(cu[i]) + ' (' + (i + 1) + '/' + cu.length + ')…'; var sau = '', r, v = 0; do { r = await goi('POST', '/v1/gv/tinh-lai', { lop: l.id, id: cu[i].id, sau: sau }); sau = r.sau; } while (r.con && ++v < 80); if (!alive()) return; }
        App.rerender();
      } catch (e) { tt.textContent = 'Chưa cộng được kết quả cũ. Thầy cô tải lại trang để thử lại.'; }
    }
  }
  async function xuatLop(l, ds) {
    var M = App.SUBJ_KEYS, g = l.grade;
    ds = ds.slice().sort(function (a, b) { return tenRieng(tenHs(a)).localeCompare(tenRieng(tenHs(b)), 'vi'); });
    var r1 = function (d) { return d === null ? '' : Math.round(d * 10) / 10; };
    var hang = [['STT', 'Học sinh', 'Biệt danh', 'Tên đăng nhập', 'Điểm TB'].concat(M.map(function (s) { return 'TB ' + App.subjShort(s, g || 6); }), ['Bài đã làm', 'Bài đã học', 'Bài tuần này', 'Điểm học tập tuần này', 'Điểm giải trí tuần này', 'Số phấn tuần này', 'Vào gần nhất'])].concat(ds.map(function (h, i) {
      var t = gop(h.mon); return [i + 1, h.ten || h.nick, h.nick, h.username, r1(t.d)].concat(M.map(function (s) { return r1(gop(h.mon, s).d); }), [t.lam, t.hoc, h.tuan[1], h.tuan[2], h.tuan[3] || 0, h.tuan[0], h.gan ? U.dt(h.gan) : 'chưa vào']);
    }));
    var xls = await window.VP.xlsx([{ ten: 'Kết quả', hang: hang, rong: [6, 26, 18, 18, 10].concat(M.map(function () { return 12; }), [12, 12, 13, 14, 14, 14, 16]) }]);
    await window.VP.luu('so-lop-' + App.De.tenTep(l.ten) + '-' + App.ngayKey(Date.now()) + '.xlsx', xls);
  }

  /* ---------- Thêm học sinh: đưa mã, tạo sẵn tài khoản, mời tài khoản có sẵn ---------- */
  function themHs(l) {
    var T = [['ma', 'Đưa mã lớp'], ['tao', 'Tạo sẵn tài khoản'], ['moi', 'Mời theo tên đăng nhập']], dang = false;
    var m = U.openModal({ title: 'Thêm học sinh vào ' + tenLop(l), wide: true, body: '<div class="tabs" role="tablist">' + T.map(function (t) { return '<button class="tab" role="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="th" class="stack sl-them"></div>', onClose: function () { if (m && m.doi) App.rerender(); } });
    function mo(t) {
      if (dang) return; $$('[data-t]', m.el).forEach(function (b) { var on = b.getAttribute('data-t') === t; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      var o = $('#th', m.el), url = linkLop(l.ma);
      if (t === 'ma') {
        o.innerHTML = (l.mo ? '' : '<div class="callout warn">Lớp đang đóng, học sinh chưa vào được bằng mã. Mở lại ở Cài đặt lớp.</div>') + '<p>Học sinh mở Bảng Xanh, đăng nhập rồi vào <b>Tài khoản, Vào lớp của thầy cô</b> và nhập mã này. Gửi đường dẫn thì các em không cần gõ mã.</p><p class="ma-kp">' + esc(l.ma) + '</p><div class="row-gap"><button class="btn sm ghost" id="th-ma">' + icon('copy') + 'Chép mã</button><button class="btn sm primary" id="th-link">' + icon('link') + 'Chép đường dẫn vào lớp</button><button class="btn sm ghost" id="th-qr">' + icon('phone') + 'Hiện mã QR để chiếu lên bảng</button></div><div id="th-ma-qr" class="ma-qr"></div>';
        $('#th-ma', o).onclick = function () { U.copyText(l.ma); }; $('#th-link', o).onclick = function () { U.copyText(url); };
        $('#th-qr', o).onclick = async function () { try { $('#th-ma-qr', o).innerHTML = await App.maQR(url); } catch (e) { U.toast('Chưa tạo được mã QR.', 'bad'); } };
      } else if (t === 'tao') {
        o.innerHTML = '<p>Hợp với các em nhỏ hoặc chưa có tài khoản. Trang đặt sẵn tên đăng nhập và mật khẩu ban đầu, thầy cô in phiếu phát cho từng em.</p><label class="field"><span>Danh sách học sinh, mỗi dòng một em (dán từ Excel được)</span><textarea class="input" id="th-ds" rows="8" placeholder="Nguyễn Văn An&#10;Trần Bình&#10;Lê Chi"></textarea><small class="muted">Tên chỉ hiện trong sổ lớp của thầy cô và được mã hóa khi lưu. Thầy cô có thể ghi tên gọi, ví dụ "An tổ 1", thay cho họ tên đầy đủ.</small></label><label class="check"><input type="checkbox" id="th-dy"><span>Cha mẹ hoặc người giám hộ của các em chưa đủ 16 tuổi đã đồng ý cho tạo tài khoản, theo <a href="chinh-sach" target="_blank" rel="noopener">Chính sách dữ liệu</a>.</span></label><p class="err" id="th-loi" role="alert"></p><div><button class="btn primary" id="th-tao">Tạo tài khoản</button></div>';
        var ds = function () { return $('#th-ds', o).value.split('\n').map(function (d) { return d.split('\t').filter(function (c) { return c.trim() && !/^\d+$/.test(c.trim()); }).join(' ').replace(/^\s*\d+[.)]\s*/, '').replace(/\s+/g, ' ').trim().slice(0, 40); }).filter(Boolean); };
        $('#th-ds', o).oninput = function () { var n = ds().length; $('#th-tao', o).textContent = n ? 'Tạo ' + n + ' tài khoản' : 'Tạo tài khoản'; };
        $('#th-tao', o).onclick = async function () {
          var ten = ds(), loi = $('#th-loi', o), b = this; loi.textContent = '';
          if (!ten.length) { loi.textContent = 'Thầy cô nhập ít nhất một học sinh.'; return; } if (ten.length > 60) { loi.textContent = 'Mỗi lần tạo tối đa 60 em. Thầy cô chia làm hai lần giúp nhé.'; return; } if (!$('#th-dy', o).checked) { loi.textContent = 'Thầy cô đánh dấu xác nhận cha mẹ các em đã đồng ý trước nhé.'; return; }
          dang = true; b.disabled = true;
          try {
            var gs = (await goi('POST', '/v1/gv/giu-so', { lop: l.id, n: ten.length })).ds, ra = [], lo = [];
            for (var i = 0; i < ten.length; i++) {
              b.textContent = 'Đang tạo ' + (i + 1) + '/' + ten.length + '…'; var mk = matKhauDau();
              lo.push({ username: gs[i], ten: ten[i], key: await Cloud.dinhDanh(gs[i], mk) }); ra.push({ ten: ten[i], u: gs[i], mk: mk });
              if (lo.length === 10 || i === ten.length - 1) { await goi('POST', '/v1/gv/tao-tk', { lop: l.id, dongY: true, ds: lo }); lo = []; m.doi = true; }
            }
            dang = false; m.doi = false; m.close(); phieu(l, ra);
          } catch (e) { loi.textContent = e.userMessage || e.message; b.disabled = false; b.textContent = 'Thử lại'; dang = false; }
        };
      } else {
        o.innerHTML = '<p>Dành cho em đã có tài khoản Bảng Xanh. Lần tới mở trang, em sẽ thấy lời mời và bấm Nhận lời.</p><div class="row2"><label class="field"><span>Tên đăng nhập của em</span><input class="input" id="th-u" autocapitalize="none" spellcheck="false" maxlength="24"></label><label class="field"><span>Tên trong sổ lớp</span><input class="input" id="th-t" maxlength="40" placeholder="không bắt buộc"></label></div><p class="err" id="th-loi" role="alert"></p><div><button class="btn primary" id="th-gui">Gửi lời mời</button></div>';
        $('#th-gui', o).onclick = async function () { var b = this; b.disabled = true; $('#th-loi', o).textContent = ''; try { await goi('POST', '/v1/gv/hoc-sinh', { viec: 'moi', lop: l.id, username: $('#th-u', o).value, ten: $('#th-t', o).value }); m.doi = true; U.toast('Đã gửi lời mời.', 'ok'); $('#th-u', o).value = $('#th-t', o).value = ''; $('#th-u', o).focus(); } catch (e) { $('#th-loi', o).textContent = e.userMessage || e.message; } b.disabled = false; };
      }
    }
    $$('[data-t]', m.el).forEach(function (b) { b.onclick = function () { mo(b.getAttribute('data-t')); }; });
    mo('ma');
  }
  var TU = 'meo sao cam xe bong cay gio mua nang bien nui song ca chim hoa la sach but bang den ghe ban cua nha cau tau may dieu trong dan kem banh sua tao nho mit xoai dua gau tho voi cao huou khi vit ga cua tom sen lua ngo khoai bi chuoi dua le hong sim trang dat suoi doi cat'.split(' ');
  function boc(n) { var a = new Uint32Array(1), max = Math.floor(4294967296 / n) * n; do { crypto.getRandomValues(a); } while (a[0] >= max); return a[0] % n; }
  function matKhauDau() { var a = TU[boc(TU.length)], b; do { b = TU[boc(TU.length)]; } while (b === a); return a + '-' + b + '-' + (1000 + boc(9000)); }
  App.matKhauDau = matKhauDau;
  /* Mật khẩu ban đầu chỉ có trên máy thầy cô, ngay lúc vừa tạo */
  function phieu(l, ra) {
    U.openModal({ title: 'Đã tạo ' + ra.length + ' tài khoản', wide: true, sticky: true, onClose: function () { App.rerender(); },
      body: '<div class="callout warn">Mật khẩu chỉ hiện <b>một lần</b> ở đây. Thầy cô tải phiếu về trước khi đóng. Lần đầu đăng nhập, trang sẽ nhắc em đặt mật khẩu riêng.</div><div class="table-wrap"><table class="table"><thead><tr><th>Học sinh</th><th>Tên đăng nhập</th><th>Mật khẩu ban đầu</th></tr></thead><tbody>' + ra.map(function (x) { return '<tr><td>' + esc(x.ten) + '</td><td class="mono">' + esc(x.u) + '</td><td class="mono">' + esc(x.mk) + '</td></tr>'; }).join('') + '</tbody></table></div>',
      actions: [{ label: 'Đóng', kind: 'ghost' }, { label: 'Tải Excel', kind: 'ghost', keepOpen: true, onClick: async function () { await window.VP.luu('tai-khoan-' + App.De.tenTep(l.ten) + '.xlsx', await window.VP.xlsx([{ ten: 'Tài khoản', hang: [['STT', 'Học sinh', 'Tên đăng nhập', 'Mật khẩu ban đầu']].concat(ra.map(function (x, i) { return [i + 1, x.ten, x.u, x.mk]; })), rong: [6, 30, 20, 24] }])); } }, { label: 'Tải phiếu Word để in', kind: 'primary', keepOpen: true, onClick: async function () {
        var V = window.VP, trang = App.diaChiTrang().replace(/^https?:\/\/|\/$/g, '');
        var o = function (x) { return !x ? V.p('') : V.p(V.run(x.ten, { b: true }), { tr: 80 }) + V.p(V.run(tenLop(l) + ', Bảng Xanh')) + V.p(V.run('Trang web: ' + trang)) + V.p(V.run('Tên đăng nhập: ') + V.run(x.u, { b: true })) + V.p(V.run('Mật khẩu ban đầu: ') + V.run(x.mk, { b: true }), { s: 80 }); };
        var h = []; for (var i = 0; i < ra.length; i += 2) h.push([o(ra[i]), o(ra[i + 1])]);
        await V.luu('phieu-tai-khoan-' + App.De.tenTep(l.ten) + '.docx', await V.docx(V.bang(h, { rong: [4900, 4900], vien: true }), { co: 12 }));
      } }] });
  }

  /* ---------- Một học sinh ---------- */
  async function motHs(main, alive, lop, id) {
    var r = await Promise.all([goi('GET', '/v1/gv/mot?lop=' + ma(lop) + '&id=' + ma(id)), goi('GET', '/v1/gv/bai-lam?lop=' + ma(lop) + '&id=' + ma(id)), App.Lessons.index().catch(function () { return { search: [] }; })]); if (!alive()) return;
    var x = r[0], h = x.hs, l = x.lop, rows = r[1].rows, sau = r[1].sau, bai = {}, t = gop(x.mon), nay = x.tuan[x.tuan.length - 1], ten = tenHs(h), duong = '/v1/gv/hoc-sinh', khoi = h.grade || l.grade;
    (r[2].search || []).forEach(function (b) { bai[b.id] = b; });
    var xl = function (d) { return d >= 8 ? ['Tốt', 'good'] : d >= 6.5 ? ['Khá', 'fair'] : d >= 5 ? ['Đạt', 'warn'] : ['Cần ôn thêm', 'bad']; };
    main.innerHTML = '<div class="page"><section class="tt-dau sl-dau"><div class="sl-ten"><a class="sl-ve" href="#lophoc/' + esc(l.id) + '">' + icon('left') + esc(tenLop(l)) + '</a><h1>' + esc(ten) + '</h1><p class="muted">' + esc((h.ten && h.nick !== h.ten ? h.nick + ', ' : '') + h.username) + '<br>Vào gần nhất: ' + esc(gan(h.gan)) + (h.locked ? ' <span class="pill red">Đã khóa</span>' : '') + '</p></div>' +
      siSo([['Điểm TB', t.d === null ? '–' : so1(t.d), t.sd ? 'trên ' + vn(t.sd) + ' bài' : 'chưa làm bài'], ['Bài đã làm', vn(t.lam), 'cả trò chơi'], ['Bài đã học', vn(t.hoc), 'bài học'], ['Điểm học tập', vn(nay[1]), 'tuần này']]) + '</section>' + App.bangMuc(['tuan', 'truoc', 'nam'].map(function (k) { var o = Object.assign({}, x.diem[k]); o.ht = o.diem; return o; }), ['Tuần này', 'Tuần trước', 'Cả năm']) +
      '<div class="cols wide-left"><section class="hoc-ba"><h2>Kết quả từng môn</h2><div class="table-wrap"><table class="table"><thead><tr><th>Môn</th><th class="num">Đã học</th><th class="num">Đã làm</th><th class="num">Điểm TB</th><th>Nhận xét</th></tr></thead><tbody>' + App.SUBJ_KEYS.map(function (s) { var g = gop(x.mon, s), k = g.d === null ? null : xl(g.d); return '<tr><th scope="row"><span class="dot" style="background:' + App.SUBJ_COLOR[s] + '"></span>' + esc(App.subjShort(s, khoi || 6)) + '</th><td class="num">' + g.hoc + '</td><td class="num">' + g.lam + '</td><td class="num">' + (g.d === null ? '' : '<b>' + so1(g.d) + '</b>') + '</td><td>' + (k ? '<span class="but-do ' + k[1] + '">' + k[0] + '</span>' : '<span class="muted">Chưa làm bài</span>') + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
      '<section class="card"><h2>Bài còn yếu</h2><div id="hs-yeu"></div></section></div>' +
      '<section class="card"><h2>Điểm học tập mỗi tuần</h2>' + cot(x.tuan.map(function (w) { return { l: gonTuan(w[0]), v: w[1] }; }), 'Điểm học tập theo tuần') + '</section>' +
      '<section class="card" id="hs-bai"></section><section class="card"><div class="card-head"><h2>Nhật kí học</h2></div><div id="hs-nk"></div></section>' +
      '<section class="card"><h2>Quản lí học sinh này</h2><div class="row-btns"><button class="btn ghost" data-v="ten">' + icon('edit') + 'Sửa tên trong sổ</button>' + (h.tuTao ? '<button class="btn ghost" data-v="mk">' + icon('key') + 'Đặt lại mật khẩu</button><button class="btn ghost" data-v="' + (h.locked ? 'mo' : 'khoa') + '">' + icon(h.locked ? 'unlock' : 'lock') + (h.locked ? 'Mở khóa' : 'Khóa tài khoản') + '</button>' : '') + '<button class="btn ghost" data-v="bo">' + icon('logout') + 'Đưa ra khỏi lớp</button>' + (h.tuTao ? '<button class="btn danger ghost" data-v="xoa">' + icon('trash') + 'Xóa tài khoản</button>' : '') + '</div><p class="muted small">' + (h.tuTao ? 'Tài khoản do thầy cô tạo cho lớp nên thầy cô đặt lại mật khẩu, khóa và xóa được.' : 'Em tự tạo tài khoản này. Em quên mật khẩu thì dùng mã khôi phục, hoặc quản trị viên cấp mã mới ở mục Quản trị.') + ' Ghi chú riêng của em không hiện ở đây.</p></section></div>';
    App.baiCuaHs($('#hs-bai'), lop, id);
    function veNk() {
      var lam = rows.filter(function (y) { return !y.hoc; }), yeu = {}, dy = [];
      lam.forEach(function (y) { if (y.k !== 'game' && y.n >= 4 && !yeu[y.t]) { yeu[y.t] = 1; if (y.d < 5) dy.push(y); } });
      $('#hs-yeu').innerHTML = dy.length ? '<ul class="plain-list">' + dy.slice(0, 6).map(function (y) { return '<li class="pl-row"><span class="score bad">' + so1(y.d) + '</span><span><b>' + esc(y.t.replace(/^Luyện tập · /, '')) + '</b><small>' + (y.s ? esc(App.subjShort(y.s, y.g || khoi)) + ', ' : '') + esc(U.dt(y.at)) + '</small></span></li>'; }).join('') + '</ul>' : '<p class="muted">' + (lam.length ? 'Các bài gần đây lần làm mới nhất đều từ 5 điểm.' : 'Em chưa làm bài nào.') + '</p>';
      $('#hs-nk').innerHTML = rows.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Ngày</th><th>Bài</th><th class="p-an">Môn</th><th class="num p-an">Đúng</th><th class="num">Điểm</th><th class="num p-an">Thời gian</th></tr></thead><tbody>' + rows.map(function (y) {
        if (y.hoc) { var b = bai[y.hoc], q = y.hoc.split('-'); return '<tr><td class="kx">' + esc(U.dt(y.at)) + '</td><td>Học xong: ' + (b ? '<a href="#bai/' + esc(y.hoc) + '">' + esc((b.n ? b.n + '. ' : '') + b.t) + '</a>' : esc(y.hoc)) + '</td><td class="p-an">' + esc(App.subjShort(q[1], Number(q[0]))) + ' ' + esc(q[0]) + '</td><td class="p-an"></td><td></td><td class="p-an"></td></tr>'; }
        return '<tr><td class="kx">' + esc(U.dt(y.at)) + '</td><td>' + esc(y.t.replace(/^Luyện tập · /, '')) + '</td><td class="p-an">' + (y.s ? esc(App.subjShort(y.s, y.g)) + ' ' + (y.g || '') : '') + '</td><td class="num p-an">' + (y.n ? y.c + '/' + y.n : '') + '</td><td class="num">' + (y.k === 'game' ? '' : '<span class="score ' + U.scoreClass(y.d) + '">' + so1(y.d) + '</span>') + '</td><td class="num p-an">' + (y.tg ? esc(U.dur(y.tg)) : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + (sau ? '<div class="q-nav"><button class="btn ghost" id="hs-them">Xem thêm bài cũ hơn</button></div>' : '') : '<p class="muted">Chưa có bài nào.</p>';
      var b = $('#hs-them'); if (b) b.onclick = async function () { b.disabled = true; try { var j = await goi('GET', '/v1/gv/bai-lam?lop=' + ma(lop) + '&id=' + ma(id) + '&sau=' + ma(sau)); rows = rows.concat(j.rows); sau = j.sau; if (alive()) veNk(); } catch (e) { b.disabled = false; App.fail(e); } };
    }
    veNk();
    $$('[data-v]', main).forEach(function (n) { n.onclick = async function () {
      var v = n.getAttribute('data-v'), gui = function (b) { return goi('POST', duong, Object.assign({ viec: v, lop: l.id, id: h.id }, b || {})); };
      try {
        if (v === 'ten') { U.openModal({ title: 'Tên trong sổ lớp', body: '<label class="field"><span>Chỉ thầy cô thấy tên này</span><input class="input" id="hs-t" maxlength="40" value="' + esc(h.ten) + '"></label>', actions: [{ label: 'Hủy', kind: 'ghost' }, { label: 'Lưu', kind: 'primary', onClick: async function () { await gui({ ten: $('#hs-t').value }); U.toast('Đã lưu.', 'ok'); App.rerender(); } }] }); return; }
        if (v === 'mk') {
          if (!(await U.confirmBox('Đặt mật khẩu mới cho ' + ten + '? Mật khẩu cũ hết hiệu lực và em bị đăng xuất khỏi mọi máy.', 'Đặt lại'))) return;
          n.disabled = true; var mk = matKhauDau(); await gui({ key: await Cloud.dinhDanh(h.username, mk) }); n.disabled = false;
          U.openModal({ title: 'Mật khẩu mới của ' + ten, sticky: true, body: '<p>Tên đăng nhập: <b class="mono">' + esc(h.username) + '</b></p><p class="ma-kp" id="mk-moi">' + esc(mk) + '</p><p class="muted">Mật khẩu chỉ hiện một lần. Khi đăng nhập, trang sẽ nhắc em đặt mật khẩu riêng.</p>', actions: [{ label: 'Chép', kind: 'ghost', keepOpen: true, onClick: function () { U.copyText('Tên đăng nhập: ' + h.username + '\nMật khẩu: ' + mk); } }, { label: 'Xong', kind: 'primary' }] }); return;
        }
        var hoi = { khoa: 'Khóa tài khoản của ' + ten + '? Em sẽ bị đăng xuất và không vào được cho tới khi thầy cô mở lại.', bo: 'Đưa ' + ten + ' ra khỏi lớp? Tài khoản và kết quả của em vẫn còn, nhưng thầy cô không xem được nữa' + (h.tuTao ? ' và không đặt lại mật khẩu cho em được nữa.' : '.'), xoa: 'Xóa vĩnh viễn tài khoản của ' + ten + ' cùng toàn bộ kết quả học? Không khôi phục được.' }[v];
        if (hoi && !(await U.confirmBox(hoi, { khoa: 'Khóa', bo: 'Đưa ra khỏi lớp', xoa: 'Xóa vĩnh viễn' }[v], v !== 'bo'))) return;
        await gui(); U.toast('Đã xong.', 'ok'); if (v === 'bo' || v === 'xoa') App.go('lophoc/' + l.id); else App.rerender();
      } catch (e) { n.disabled = false; App.fail(e); }
    }; });
  }

  /* ---------- Học sinh: vào lớp bằng mã ---------- */
  App.views.thamgia = async function (main, alive) {
    var m = String(App.routeArg || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 8);
    if (App.isGuest() || App.store.mode !== 'cloud') {
      main.innerHTML = '<div class="page narrow"><section class="card"><h1>Vào lớp của thầy cô</h1><p>' + (m ? 'Thầy cô mời em vào lớp có mã <b class="mono">' + esc(m) + '</b>. ' : '') + 'Em đăng nhập hoặc tạo tài khoản trước, rồi trang đưa em vào lớp.</p><div class="row-btns"><button class="btn primary" data-dn="login">Đăng nhập</button><button class="btn ghost" data-dn="reg">Tạo tài khoản</button></div></section></div>';
      $$('[data-dn]', main).forEach(function (b) { b.onclick = function () { App.S.sauVao = 'thamgia' + (m ? '/' + m : ''); App.showAuth(b.getAttribute('data-dn'), 'hs'); }; }); return;
    }
    if (App.user.gv) { main.innerHTML = '<div class="page narrow"><section class="card"><h1>Đường dẫn dành cho học sinh</h1><p>Học sinh mở đường dẫn này để vào lớp. Thầy cô xem lớp ở mục Lớp học của tôi.</p><div class="row-btns"><a class="btn primary" href="#lophoc">Lớp học của tôi</a></div></section></div>'; return; }
    var l = null, loi = ''; if (m) { try { l = await goi('GET', '/v1/lop/xem?ma=' + ma(m)); } catch (e) { loi = e.userMessage || e.message; } if (!alive()) return; }
    main.innerHTML = '<div class="page narrow">' + (l ? '<section class="card"><h1>Vào ' + esc(tenLop(l)) + '</h1><p>Lớp của <b>' + esc(l.gv) + '</b>' + (l.grade ? ', khối ' + l.grade : '') + '.</p>' + thayGi() + '<label class="field"><span>Tên để thầy cô nhận ra em</span><input class="input" id="tg-t" maxlength="40" placeholder="ví dụ: An, tổ 1"><small class="muted">Không bắt buộc. Chỉ thầy cô của lớp thấy tên này.</small></label><label class="check"><input type="checkbox" id="tg-dua"><span>Cho em lên bảng xếp hạng của lớp. Các bạn trong lớp sẽ thấy biệt danh, điểm học tập tích lũy và số phấn của em.</span></label><div class="row-btns"><button class="btn primary lg" id="tg-vao">Vào lớp</button><a class="btn ghost lg" href="#home">Để sau</a></div></section>'
      : '<section class="card"><h1>Vào lớp của thầy cô</h1><form id="tg" class="stack"><label class="field"><span>Mã lớp gồm 6 kí tự thầy cô đưa cho em</span><input class="input mono sl-nhap" id="tg-m" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="8" required value="' + esc(m) + '"></label><p class="err" role="alert">' + esc(loi) + '</p><div><button class="btn primary" type="submit">Tìm lớp</button></div></form></section>') + '</div>';
    var f = $('#tg'); if (f) f.onsubmit = function (e) { e.preventDefault(); App.go('thamgia/' + $('#tg-m').value.toUpperCase().replace(/[^0-9A-Z]/g, '')); };
    var v = $('#tg-vao'); if (v) v.onclick = async function () { v.disabled = true; try { var r = await goi('POST', '/v1/lop', { viec: 'vao', ma: m, ten: $('#tg-t').value, dua: $('#tg-dua').checked }); App._lopToi = null; App._giao = null; App.S.xh = null; App.S.lopHs = r.id; U.toast('Em đã vào ' + tenLop(r) + '.', 'ok'); App.go('lophoc/' + r.id); } catch (e) { v.disabled = false; App.fail(e); } };
  };
  function thayGi() { return '<div class="callout"><b>Khi vào lớp, thầy cô thấy:</b> biệt danh, tên đăng nhập, bài em đã học, đã làm, điểm, thời gian học và tiến độ bài thầy cô giao, kể cả bài làm trước khi vào lớp. <b>Không thấy:</b> mật khẩu, ghi chú, việc cần làm, sổ lỗi sai. Em rời lớp lúc nào cũng được.</div>'; }
  App.lopToi = async function (moi) { if (moi || !App._lopToi || App._lopToi.u !== App.user.id) App._lopToi = { u: App.user.id, lop: (await goi('GET', '/v1/lop')).lop }; return App._lopToi.lop; };
  function noiLoiMoi(el, xong) {
    $$('[data-nhan]', el).forEach(function (b) { b.onclick = function () {
      var ten = b.getAttribute('data-ten');
      U.openModal({ title: 'Vào ' + ten, body: '<div class="stack"><p>Lớp của <b>' + esc(b.getAttribute('data-gv')) + '</b>.</p>' + thayGi() + '</div>', actions: [{ label: 'Để sau', kind: 'ghost' }, { label: 'Nhận lời', kind: 'primary', onClick: async function () { await goi('POST', '/v1/lop', { viec: 'nhan', id: b.getAttribute('data-nhan') }); App._lopToi = null; U.toast('Em đã vào ' + ten + '.', 'ok'); xong(); } }] });
    }; });
    $$('[data-roi]', el).forEach(function (b) { b.onclick = async function () { var moi = b.hasAttribute('data-tc'); if (!(await U.confirmBox(moi ? 'Từ chối lời mời vào ' + b.getAttribute('data-ten') + '?' : 'Rời ' + b.getAttribute('data-ten') + '? Thầy cô sẽ không xem được kết quả của em nữa.', moi ? 'Từ chối' : 'Rời lớp', true))) return; try { await goi('POST', '/v1/lop', { viec: 'roi', id: b.getAttribute('data-roi') }); App._lopToi = null; U.toast(moi ? 'Đã từ chối.' : 'Em đã rời lớp.', 'ok'); xong(); } catch (e) { App.fail(e); } }; });
  }
  App.noiLoiMoi = noiLoiMoi; App.nutLoiMoi = function (x) { return nutMoi(x); };
  function nutMoi(x) { var t = esc(tenLop(x)); return '<button class="btn sm primary" data-nhan="' + esc(x.id) + '" data-ten="' + t + '" data-gv="' + esc(x.gv) + '">Xem lời mời</button><button class="btn sm ghost" data-roi="' + esc(x.id) + '" data-tc data-ten="' + t + '">Từ chối</button>'; }
  /* Trang chủ: lời mời vào lớp và nhắc đặt mật khẩu (học sinh), các lớp đang dạy (giáo viên) */
  App.oNhaLop = async function (el) {
    if (!el || App.store.mode !== 'cloud') return;
    try {
      if (App.laGv()) { var j = await goi('GET', '/v1/gv/lop'); if (!el.isConnected) return; el.innerHTML = '<div class="card-head"><h2 class="muc">Lớp học của tôi</h2><a class="linkish" href="#lophoc">' + (j.lop.length ? 'Tất cả lớp' : 'Mở lớp đầu tiên') + '</a></div>' + (j.lop.length ? '<div class="sl-luoi">' + j.lop.slice(0, 3).map(theLop).join('') + '</div>' : ''); return; }
      var ds = await App.lopToi(); if (!el.isConnected) return;
      el.innerHTML = (App.user.mkTam ? '<div class="callout luu-y"><span>Em đang dùng mật khẩu thầy cô phát. Đặt mật khẩu riêng để chỉ mình em biết.</span><a class="btn sm primary" href="#account">Đặt mật khẩu riêng</a></div>' : '') + ds.filter(function (x) { return x.moi; }).map(function (x) { return '<div class="callout luu-y"><span><b>' + esc(x.gv) + '</b> mời em vào <b>' + esc(tenLop(x)) + '</b>.</span><span class="row-btns">' + nutMoi(x) + '</span></div>'; }).join('');
      noiLoiMoi(el, function () { App.rerender(); });
      if (ds.some(function (x) { return !x.moi; })) await App.oBaiGiao(el);
    } catch (e) { /* mất mạng: trang chủ vẫn dùng bình thường */ }
  };
  /* Trang tài khoản: lớp của em */
  App.oTaiKhoanLop = async function (el) {
    if (!el) return; var ds = []; try { ds = await App.lopToi(true); } catch (e) { el.innerHTML = '<p class="muted">' + esc(e.userMessage || 'Không tải được danh sách lớp.') + '</p>'; return; } if (!el.isConnected) return;
    el.innerHTML = (ds.length ? '<ul class="facts">' + ds.map(function (x) { var t = esc(tenLop(x)); return '<li><span><b>' + t + '</b><br>' + esc(x.gv) + (x.moi ? ' mời em' : ', vào lớp ' + U.dt(x.tu)) + '</span><span class="row-btns">' + (x.moi ? nutMoi(x) : x.roiDuoc ? '<button class="btn sm ghost" data-roi="' + esc(x.id) + '" data-ten="' + t + '">Rời lớp</button>' : '<small>Lớp tạo tài khoản cho em</small>') + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">Vào lớp thì thầy cô xem được bài em làm và điểm của em để giúp em học tốt hơn.</p>') + '<div class="row-btns"><a class="btn ' + (ds.length ? 'ghost' : 'primary') + '" href="#thamgia">' + icon('plus') + 'Vào lớp của thầy cô</a></div>';
    noiLoiMoi(el, function () { App.rerender(); });
  };
  /* Ngay sau lần đăng nhập đầu bằng mật khẩu thầy cô phát */
  App.datMkRieng = function (cu, hienMa) {
    U.openModal({ title: 'Đặt mật khẩu riêng của em', body: '<p>Mật khẩu em vừa dùng do thầy cô phát. Em đặt mật khẩu mới, ít nhất 8 kí tự, để chỉ mình em biết.</p><label class="field"><span>Mật khẩu mới</span><input class="input" id="mr" type="password" autocomplete="new-password" maxlength="100"></label><label class="check"><input type="checkbox" id="mr-h"><span>Hiện mật khẩu</span></label>',
      actions: [{ label: 'Để sau', kind: 'ghost' }, { label: 'Lưu mật khẩu', kind: 'primary', onClick: async function () { var r = await App.store.doiMatKhau(cu, $('#mr').value); App.user.mkTam = false; App.store.phien.user.mkTam = false; App.store._luuPhien(App.store.phien.user); setTimeout(function () { hienMa(r.maKhoiPhuc, App.user.username, function () { App.rerender(); }); }, 60); } }] });
    $('#mr-h').onchange = function () { $('#mr').type = this.checked ? 'text' : 'password'; };
  };

  /* ---------- Quản trị viên: toàn trang ---------- */
  App.views.quanli = async function (main, alive) {
    var F = App.S.ql || (App.S.ql = { tab: 'tk', q: '', lop: 0, vai: '', xep: '', trang: 0 }), t = await goi('GET', '/v1/ql/tong-quan'); if (!alive()) return;
    var lops = t.theoLop.filter(function (x) { return x.grade; });
    main.innerHTML = '<div class="page"><section class="tt-dau sl-dau"><div class="sl-ten"><h1>Quản trị</h1><p class="muted">' + (t.hocSinh ? vn(t.dangNhap7) + ' học sinh vào trang trong 7 ngày qua, ' + vn(t.moi7) + ' tài khoản mới.' : 'Chưa có học sinh nào tạo tài khoản.') + '</p></div>' +
      siSo([['Học sinh', vn(t.hocSinh), 'có tài khoản'], ['Học tuần này', vn(t.hocTuan), vn(t.baiTuan) + ' lượt bài'], ['Giáo viên', vn(t.giaoVien), 'được cấp quyền'], ['Lớp học', vn(t.soLop), vn(t.trongLop) + ' em trong lớp']]) + '</section>' +
      '<div class="cols"><section class="card"><h2>Số học sinh học bài mỗi tuần</h2>' + cot(t.tuan.map(function (w) { return { l: gonTuan(w[0]), v: w[1] }; }), 'Số học sinh học bài theo tuần') + '</section><section class="card"><h2>Học sinh theo khối</h2>' + (lops.length ? U.bars(lops.map(function (x) { return { label: 'Lớp ' + x.grade, v: x.n, text: vn(x.n) }; })) : '<p class="muted">Chưa có học sinh nào chọn lớp.</p>') + '</section></div>' +
      '<p class="muted small">Số liệu chỉ gồm học sinh có tài khoản. Người học không đăng nhập thì bài làm nằm trên máy của họ, trang không đếm được.</p>' +
      '<section class="stack"><div class="tabs" role="tablist">' + [['tk', 'Tài khoản'], ['lop', 'Tất cả lớp học']].map(function (x) { return '<button class="tab ' + (F.tab === x[0] ? 'on' : '') + '" role="tab" aria-selected="' + (F.tab === x[0]) + '" data-tab="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      (F.tab === 'tk' ? '<div class="filters"><div class="searchbox">' + icon('search') + '<input class="input" id="ql-q" placeholder="Tên đăng nhập hoặc biệt danh" value="' + esc(F.q) + '" aria-label="Tìm tài khoản"></div><select class="input" id="ql-l" aria-label="Lớp">' + App.gradeOptions(F.lop, true) + '</select><select class="input" id="ql-v" aria-label="Vai trò">' + [['', 'Mọi vai trò'], ['student', 'Học sinh'], ['teacher', 'Giáo viên'], ['admin', 'Quản trị viên']].map(function (x) { return '<option value="' + x[0] + '"' + (F.vai === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select><select class="input" id="ql-x" aria-label="Sắp xếp">' + [['', 'Mới tạo trước'], ['phan', 'Điểm học tập tuần này'], ['tong', 'Tổng điểm học tập'], ['gan', 'Vào gần nhất']].map(function (x) { return '<option value="' + x[0] + '"' + (F.xep === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></div>' : '') + '<div id="ql"><div class="loading small">Đang tải…</div></div></section></div>';
    $$('[data-tab]', main).forEach(function (b) { b.onclick = function () { F.tab = b.getAttribute('data-tab'); App.rerender(); }; });
    var box = $('#ql');
    if (F.tab === 'lop') {
      var j = await goi('GET', '/v1/gv/lop?tat=1'); if (!alive()) return;
      box.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>Lớp</th><th>Giáo viên</th><th class="num">Sĩ số</th><th class="num">Học tuần này</th><th class="p-an">Mở ngày</th></tr></thead><tbody>' + (j.lop.length ? j.lop.map(function (l) { return '<tr><td><a href="#lophoc/' + esc(l.id) + '"><b>' + esc(l.ten) + '</b></a></td><td>' + esc(l.gv) + '</td><td class="num">' + l.si + '</td><td class="num">' + l.hoc + '</td><td class="p-an">' + U.dt(l.tao) + '</td></tr>'; }).join('') : '<tr><td colspan="5" class="empty small">Chưa có lớp nào.</td></tr>') + '</tbody></table></div>'; return;
    }
    async function tai() {
      var j; try { j = await goi('GET', '/v1/ql/nguoi-dung?q=' + ma(F.q) + '&lop=' + F.lop + '&vai=' + F.vai + '&xep=' + F.xep + '&trang=' + F.trang); } catch (e) { App.fail(e); return; } if (!alive()) return;
      box.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>Tài khoản</th><th class="num">Khối</th><th class="p-an">Lớp học</th><th class="num">Điểm tuần</th><th class="num p-an">Tổng điểm</th><th class="num p-an">Tổng bài</th><th class="p-an">Vào gần nhất</th><th></th></tr></thead><tbody>' + (j.rows.length ? j.rows.map(function (x, i) { return '<tr><td><span class="sl-hs"><b>' + esc(x.nick) + '</b><small>' + esc(x.username) + '</small></span>' + (x.role === 'admin' ? ' <span class="pill green">Quản trị</span>' : x.role === 'teacher' ? ' <span class="pill green">Giáo viên</span>' : '') + (x.locked ? ' <span class="pill red">Đã khóa</span>' : '') + '</td><td class="num">' + (x.grade || '') + '</td><td class="p-an">' + x.lops.map(function (l) { return '<a href="#lophoc/' + esc(l.id) + '/' + esc(x.id) + '">' + esc(l.ten) + '</a>'; }).join(', ') + '</td><td class="num">' + vn(x.xp) + '</td><td class="num p-an">' + vn(x.tong) + '</td><td class="num p-an">' + vn(x.tongBai) + '</td><td class="p-an">' + esc(gan(x.gan)) + '</td><td class="acts">' + (x.role === 'admin' ? '' : '<button class="btn sm ghost" data-ql="' + i + '">Quản lí</button>') + '</td></tr>'; }).join('') : '<tr><td colspan="8" class="empty small">Không có tài khoản nào khớp.</td></tr>') + '</tbody></table></div><div class="q-nav">' + (F.trang ? '<button class="btn ghost" id="ql-t">Trang trước</button>' : '<span></span>') + (j.con ? '<button class="btn ghost" id="ql-s">Trang sau</button>' : '') + '</div>';
      var a = $('#ql-t'), b = $('#ql-s'); if (a) a.onclick = function () { F.trang--; tai(); }; if (b) b.onclick = function () { F.trang++; tai(); };
      $$('[data-ql]', box).forEach(function (n) { n.onclick = function () { quanLiTk(j.rows[Number(n.getAttribute('data-ql'))]); }; });
    }
    function quanLiTk(x) {
      var hs = x.role === 'student', ten = x.username;
      var m = U.openModal({ title: x.nick, body: '<ul class="facts"><li><span>Tên đăng nhập</span><b>' + esc(ten) + '</b></li><li><span>Vai trò</span><b>' + (hs ? 'Học sinh' + (x.grade ? ' lớp ' + x.grade : '') : x.role === 'admin' ? 'Quản trị viên' : 'Thầy cô') + '</b></li><li><span>Tạo tài khoản</span><b>' + U.dt(x.createdAt) + '</b></li><li><span>Vào gần nhất</span><b>' + esc(gan(x.gan)) + '</b></li>' + (hs ? '<li><span>Đã được</span><b>' + vn(x.tong) + ' điểm học tập, ' + vn(x.tongBai) + ' lượt bài</b></li>' : '') + '</ul>' +
        (hs ? '<p class="muted small">' + (x.lops.length ? 'Điểm và bài làm: ' + x.lops.map(function (l) { return '<a href="#lophoc/' + esc(l.id) + '/' + esc(x.id) + '" data-dong>mở trong ' + esc(tenLop(l)) + '</a>'; }).join(', ') + '.' : 'Em chưa vào lớp nào nên trang chỉ hiện điểm học tập và số bài. Muốn xem điểm và bài làm, mời em vào một lớp.') + '</p><div id="ql-moi"></div>' : '') +
        (x.id === App.user.id ? '<p class="muted">Đây là tài khoản thầy cô đang dùng.</p>' : '<div class="row-btns">' + (x.role === 'admin' ? [['bo-quan-tri', 'Bỏ quyền quản trị'], ['cap-ma', 'Cấp mã khôi phục']] : [hs ? ['gv', 'Chuyển thành thầy cô'] : ['bo-gv', 'Chuyển thành học sinh']].concat(hs ? [] : [['quan-tri', 'Cấp quyền quản trị']], [['cap-ma', 'Cấp mã khôi phục'], x.locked ? ['mo', 'Mở khóa'] : ['khoa', 'Khóa'], ['doi-ten', 'Xóa biệt danh'], ['xoa', 'Xóa tài khoản']])).map(function (v) { return '<button class="btn sm ' + (v[0] === 'xoa' ? 'danger ' : '') + 'ghost" data-v="' + v[0] + '">' + v[1] + '</button>'; }).join('') + '</div>') });
      $$('[data-dong]', m.el).forEach(function (a) { a.addEventListener('click', function () { m.close(); }); });
      if (hs) goi('GET', '/v1/gv/lop').then(function (j) { var o = $('#ql-moi', m.el), co = x.lops.map(function (l) { return l.id; }), ds = j.lop.filter(function (l) { return co.indexOf(l.id) < 0; }); if (!o || !ds.length) return; o.innerHTML = '<div class="row-gap"><select class="input" id="ql-lop" aria-label="Lớp mời vào">' + ds.map(function (l) { return '<option value="' + esc(l.id) + '">' + esc(tenLop(l)) + '</option>'; }).join('') + '</select><button class="btn sm primary" id="ql-gui">Mời vào lớp</button></div>'; $('#ql-gui', o).onclick = async function () { try { await goi('POST', '/v1/gv/hoc-sinh', { viec: 'moi', lop: $('#ql-lop', o).value, username: ten }); U.toast('Đã gửi lời mời.', 'ok'); m.close(); } catch (e) { App.fail(e); } }; }).catch(function () { /* không có lớp thì thôi */ });
      $$('[data-v]', m.el).forEach(function (n) { n.onclick = async function () {
        var v = n.getAttribute('data-v'), hoi = { gv: 'Chuyển ' + ten + ' thành tài khoản thầy cô? Người này sẽ mở được lớp, giao bài và xem kết quả của học sinh vào lớp mình.', 'bo-gv': 'Chuyển ' + ten + ' thành tài khoản học sinh? Các lớp vẫn còn, quản trị viên vẫn xem được.', 'quan-tri': 'Cấp quyền quản trị cho ' + ten + '? Người này sẽ thấy danh sách tài khoản, mở được mọi lớp và khóa, xóa được tài khoản khác.', 'bo-quan-tri': 'Bỏ quyền quản trị của ' + ten + '? Tài khoản vẫn là tài khoản thầy cô.', khoa: 'Khóa tài khoản ' + ten + '? Người dùng sẽ bị đăng xuất.', xoa: 'Xóa vĩnh viễn tài khoản ' + ten + ' và toàn bộ dữ liệu' + (hs ? '' : ', kể cả các lớp người này mở') + '? Không khôi phục được.', 'doi-ten': 'Đổi biệt danh của ' + ten + ' thành "Bạn học"?', 'cap-ma': 'Cấp mã khôi phục mới cho ' + ten + '? Mã cũ sẽ hết hiệu lực. Chỉ đưa mã cho đúng chủ tài khoản.' }[v];
        if (hoi && !(await U.confirmBox(hoi, 'Đồng ý', v === 'xoa' || v === 'khoa'))) return;
        try { var r = await goi('POST', '/v1/ql/nguoi-dung', { id: x.id, viec: v }); m.close(); if (r.maKhoiPhuc) U.openModal({ title: 'Mã khôi phục của ' + ten, body: '<p>Đưa mã này cho chủ tài khoản, mở mục Quên mật khẩu để đặt mật khẩu mới. Mã chỉ hiện một lần.</p><p class="ma-kp">' + esc(r.maKhoiPhuc) + '</p>' }); else U.toast('Đã xong.', 'ok'); if (v === 'cap-ma') tai(); else App.rerender(); } catch (e) { App.fail(e); }
      }; });
    }
    var hen; $('#ql-q').oninput = function () { F.q = this.value; F.trang = 0; clearTimeout(hen); hen = setTimeout(tai, 300); };
    [['#ql-l', 'lop'], ['#ql-v', 'vai'], ['#ql-x', 'xep']].forEach(function (x) { $(x[0]).onchange = function () { F[x[1]] = x[1] === 'lop' ? Number(this.value) : this.value; F.trang = 0; tai(); }; });
    tai();
  };
})();
