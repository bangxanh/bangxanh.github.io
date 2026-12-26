/* Bảng Xanh – Thành tích và xếp hạng chung một trang.
   Điểm học tập: làm đề, làm bài tập đúng. Điểm giải trí: chơi, thắng trò chơi, mỗi trò một cách cộng. Số phấn: số bài đã học, lượt chơi, lần làm đề.
   Bảng tổng hợp ưu tiên điểm học tập, rồi điểm giải trí, rồi số phấn; mỗi mục điểm có bảng xếp hạng riêng.
   Mọi con số tính từ bài làm và tiến độ đã lưu, nên khách và người có tài khoản đều xem được. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, esc = U.esc, icon = U.icon, D = App.D;
  var MUC_TIEU = 30;   // điểm học tập mỗi ngày
  var CAP = [[0, 'Phấn mới'], [100, 'Bảng con'], [300, 'Bàn đầu'], [700, 'Tổ trưởng'], [1500, 'Lớp phó'], [3000, 'Lớp trưởng'], [6000, 'Học sinh giỏi'], [10000, 'Đội tuyển'], [18000, 'Thủ khoa'], [30000, 'Trạng nguyên']];

  /* Cách tính từng bản ghi nằm ở diem.js (App.tinhDiem), máy chủ dùng cùng cách tính. */
  var MUC = [['ht', 'diem', 'Điểm học tập', 'exam'], ['gt', 'gt', 'Điểm giải trí', 'game'], ['xp', 'xp', 'Số phấn', 'fire']];
  App.MUC_DIEM = MUC;
  function ngay(d) { d = new Date(d); return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); }
  function dauTuan(d) { d = new Date(d || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }

  function khong() { return { ht: 0, dde: 0, gt: 0, xp: 0, bai: 0, choi: 0, de: 0, bt: 0, thang: 0, dung: 0, lam: 0 }; }
  function tinh(res, prog) {
    /* t: từ trước tới nay, w: tuần này, w1: tuần trước; tro: theo từng trò chơi */
    var T = { t: khong(), w: khong(), w1: khong(), tro: {}, theoNgay: {}, diemNgay: {}, bai: res.length, hoc: 0, nv: 0, muoi: 0, mon: {}, cap: 1 };
    var w0 = dauTuan().getTime(), w7 = dauTuan(); w7.setDate(w7.getDate() - 7); w7 = w7.getTime();
    function cong(col, r) {
      var d = App.tinhDiem(col, r), k = ngay(r.at), x = new Date(r.at).getTime(), vao = [T.t].concat(x >= w0 ? [T.w] : x >= w7 ? [T.w1] : []);
      vao.forEach(function (o) { Object.keys(o).forEach(function (c) { o[c] += d[c]; }); });
      T.theoNgay[k] = (T.theoNgay[k] || 0) + d.ht + d.gt + d.xp; T.diemNgay[k] = (T.diemNgay[k] || 0) + d.ht; return d;
    }
    res.forEach(function (r) {
      var d = cong('results', r);
      if (r.kind === 'game') { var ten = String(r.title || '').replace(/^Trò chơi: /, ''), g = T.tro[ten] = T.tro[ten] || { n: 0, thang: 0, gt: 0 }; g.n++; g.thang += d.thang; g.gt += d.gt; }
      if (r.kind !== 'game' && (r.score || 0) >= 9.995 && (r.count || 0) >= 5) T.muoi++;
      if (r.s) { var m = T.mon[r.s] = T.mon[r.s] || { n: 0, tong: 0, cao: 0, hoc: 0 }; m.n++; m.tong += r.score || 0; m.cao = Math.max(m.cao, r.score || 0); }
    });
    prog.forEach(function (x) {
      cong('progress', x); if (/^N:\d/.test(x.key || '')) T.nv++;
      var m = String(x.key || '').match(/^L:\d+-(toan|van|anh|khtn|khxh)-/);
      if (m) { T.hoc++; (T.mon[m[1]] = T.mon[m[1]] || { n: 0, tong: 0, cao: 0, hoc: 0 }).hoc++; }
    });
    T.diem = T.t.ht; T.gt = T.t.gt; T.phan = T.t.xp; T.dung = T.t.dung; T.cau = T.t.lam;
    T.ngayHoc = Object.keys(T.theoNgay).filter(function (k) { return T.theoNgay[k] > 0; }).sort();
    T.chuoi = App.streakDays(T.ngayHoc.map(function (k) { return k + 'T12:00:00'; }));
    T.dai = 0; var dem = 0, tr = null;
    T.ngayHoc.forEach(function (k) { var t = Date.parse(k + 'T12:00:00'); dem = tr && Math.round((t - tr) / 86400000) === 1 ? dem + 1 : 1; tr = t; T.dai = Math.max(T.dai, dem); });
    T.homNay = T.diemNgay[ngay(Date.now())] || 0;
    CAP.forEach(function (c, i) { if (T.diem >= c[0]) T.cap = i + 1; });
    T.tenCap = CAP[T.cap - 1][1]; T.tu = CAP[T.cap - 1][0]; T.den = CAP[T.cap] ? CAP[T.cap][0] : null; T.tenSau = CAP[T.cap] ? CAP[T.cap][1] : '';
    return T;
  }

  /* Hoa thưởng: [mã, tên, cách đạt, giữa hoa, hàm trả về [đã có, cần có]] */
  var HOA = [
    ['bai1', 'Viên phấn đầu tiên', 'Làm xong 1 bài luyện tập', '1', function (t) { return [t.bai, 1]; }],
    ['hoc1', 'Khai giảng', 'Học xong bài học đầu tiên', 'book', function (t) { return [t.hoc, 1]; }],
    ['muoi1', 'Hoa điểm mười', 'Đạt 10 điểm một bài từ 5 câu trở lên', '10', function (t) { return [t.muoi, 1]; }],
    ['chuoi3', 'Ba ngày đều', 'Học 3 ngày liên tiếp', '3', function (t) { return [t.dai, 3]; }],
    ['chuoi7', 'Trọn một tuần', 'Học 7 ngày liên tiếp', '7', function (t) { return [t.dai, 7]; }],
    ['chuoi30', 'Một tháng bền bỉ', 'Học 30 ngày liên tiếp', '30', function (t) { return [t.dai, 30]; }],
    ['dung100', 'Trăm câu đúng', 'Trả lời đúng 100 câu', '100', function (t) { return [t.dung, 100]; }],
    ['dung1000', 'Nghìn câu đúng', 'Trả lời đúng 1.000 câu', '1K', function (t) { return [t.dung, 1000]; }],
    ['hoc10', 'Mười bài đầu', 'Học xong 10 bài học', 'check', function (t) { return [t.hoc, 10]; }],
    ['hoc50', 'Nửa quyển sách', 'Học xong 50 bài học', '50', function (t) { return [t.hoc, 50]; }],
    ['hoc200', 'Đầy cặp sách', 'Học xong 200 bài học', '200', function (t) { return [t.hoc, 200]; }],
    ['muoi10', 'Bó hoa điểm mười', 'Đạt 10 điểm ở 10 bài', 'star', function (t) { return [t.muoi, 10]; }],
    ['mon5', 'Học đều các môn', 'Làm bài ở cả 5 nhóm môn', '5', function (t) { return [Object.keys(t.mon).filter(function (k) { return t.mon[k].n; }).length, 5]; }],
    ['de1', 'Vào phòng thi', 'Làm xong một bài từ 16 câu trở lên', 'exam', function (t, r) { return [r.filter(function (x) { return x.kind !== 'game' && (x.count || 0) >= 16; }).length, 1]; }],
    ['nham', 'Tính nhẩm nhanh', 'Đạt từ 9 điểm bài tính nhẩm', 'bolt', function (t, r) { return [r.filter(function (x) { return x.kind === 'drill' && x.score >= 9; }).length, 1]; }],
    ['tu5', 'Kho từ vựng', 'Làm 5 bài từ vựng Tiếng Anh', 'cards', function (t, r) { return [r.filter(function (x) { return x.kind === 'vocab'; }).length, 5]; }],
    ['vuot', 'Vượt chính mình', 'Làm lại một bài và cao hơn ít nhất 3 điểm', 'chart', function (t, r) { var a = {}, ok = 0; r.forEach(function (x) { if (!x.title || x.kind === 'game' || !(x.count >= 4)) return; if (a[x.title] !== undefined && x.score - a[x.title] >= 3) ok = 1; if (a[x.title] === undefined || x.score < a[x.title]) a[x.title] = x.score; }); return [ok, 1]; }],
    ['choi10', 'Giờ ra chơi', 'Chơi xong 10 lượt trò chơi', 'game', function (t, r) { return [r.filter(function (x) { return x.kind === 'game'; }).length, 10]; }],
    ['nv20', 'Siêng năng', 'Xong 20 nhiệm vụ hằng ngày', '20', function (t) { return [t.nv, 20]; }],
    ['ngay100', 'Trăm ngày tới lớp', 'Học trong 100 ngày khác nhau', '100', function (t) { return [t.ngayHoc.length, 100]; }]
  ];
  function hoaSvg(h, co) {
    var c = '', i;
    for (i = 0; i < 8; i++) c += '<ellipse cx="32" cy="14" rx="9.500" ry="12" transform="rotate(' + (i * 45) + ' 32 32)"/>';
    var giua = /^[0-9]/.test(h[3]) ? '<text x="32" y="37.500" text-anchor="middle" class="hoa-so' + (h[3].length > 2 ? ' nho' : '') + '">' + h[3] + '</text>' : '<svg x="22" y="22" width="20" height="20" viewBox="0 0 24 24">' + icon(h[3]).replace(/^<svg[^>]*>|<\/svg>$/g, '') + '</svg>';
    return '<svg class="hoa ' + (co ? 'co' : '') + '" viewBox="0 0 64 64" aria-hidden="true"><g class="hoa-canh">' + c + '</g><circle class="hoa-nhuy" cx="32" cy="32" r="13.500"/><g class="hoa-giua">' + giua + '</g></svg>';
  }
  async function layDuLieu() {
    var r = await Promise.all([App.store.list('results'), App.store.list('progress'), App.store.list('badges')]);
    var res = r[0].filter(function (x) { return x.owner === App.user.id; }).sort(function (a, b) { return String(a.at).localeCompare(String(b.at)); });
    return { res: res, prog: r[1], hoa: r[2], T: tinh(res, r[1]) };
  }
  App.layThanhTich = layDuLieu; App.MUC_TIEU = MUC_TIEU; App.dauTuan = dauTuan; App.ngayKey = ngay;

  /* Sau mỗi bài: tặng hoa mới, cập nhật số phấn trên thanh đầu trang */
  App.capNhatPhan = async function () {
    if (!App.store || App.isAdmin()) return;
    try {
      var x = await layDuLieu(), T = x.T;
      U.$$('[data-phan]').forEach(function (el) { el.hidden = !T.phan; el.innerHTML = icon('fire') + '<b>' + T.chuoi + '</b><span class="phan-so">' + icon('star') + T.diem.toLocaleString('vi-VN') + '</span>'; el.setAttribute('aria-label', 'Chuỗi ' + T.chuoi + ' ngày, ' + T.diem + ' điểm học tập. Xem thành tích và xếp hạng'); });
      return x;
    } catch (e) { return null; }
  };
  var dang = null;
  async function thuongHoa(x) {
    var co = {}; x.hoa.forEach(function (h) { co[h.key] = 1; });
    var moi = HOA.filter(function (h) { var k = h[4](x.T, x.res); return !co[h[0]] && k[0] >= k[1]; });
    for (var i = 0; i < moi.length; i++) x.hoa.push(await App.store.create('badges', { key: moi[i][0] }));
    return moi;
  }
  document.addEventListener('bx:hoc', function () {
    clearTimeout(dang);
    dang = setTimeout(async function () {
      var x = await App.capNhatPhan(); if (!x) return;
      var moi = await thuongHoa(x); if (moi.length) tangHoa(moi);
    }, 400);
  });
  function tangHoa(ds) {
    var el = document.createElement('div'); el.className = 'tang-hoa'; el.setAttribute('role', 'status');
    el.innerHTML = '<div class="tang-hoa-hoa">' + ds.slice(0, 3).map(function (h) { return hoaSvg(h, true); }).join('') + '</div><div><b>Em được thưởng hoa!</b><span>' + ds.map(function (h) { return esc(h[1]); }).join(', ') + '</span></div><a class="linkish" href="#thanhtich">Xem</a>';
    document.body.appendChild(el);
    var tat = function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 300); };
    el.querySelector('a').onclick = tat; setTimeout(tat, 6000);
  }

  /* ---------- Trang Thành tích ---------- */
  function xepLoai(d) { return d >= 8 ? ['Tốt', 'good'] : d >= 6.5 ? ['Khá', 'fair'] : d >= 5 ? ['Đạt', 'warn'] : ['Cần ôn thêm', 'bad']; }
  function lichHoc(T) {
    var so = window.innerWidth < 560 ? 12 : window.innerWidth < 1200 ? 20 : 27, d = dauTuan(); d.setDate(d.getDate() - 7 * (so - 1));
    var h = '', nay = ngay(Date.now());
    for (var w = 0; w < so; w++) {
      h += '<div class="lich-tuan">';
      for (var i = 0; i < 7; i++) {
        var k = ngay(d), p = T.theoNgay[k] || 0, m = p <= 0 ? 0 : p < MUC_TIEU ? 1 : p < 60 ? 2 : p < 120 ? 3 : 4;
        h += k > nay ? '<i class="trong"></i>' : '<i class="m' + m + (k === nay ? ' nay' : '') + '" title="' + U.dt(d) + ': ' + (T.diemNgay[k] || 0) + ' điểm học tập"></i>';
        d.setDate(d.getDate() + 1);
      }
      h += '</div>';
    }
    return '<div class="lich" role="img" aria-label="Lịch học ' + so + ' tuần gần nhất: học ' + T.ngayHoc.length + ' ngày">' + h + '</div>';
  }
  function vn(n) { return Number(n || 0).toLocaleString('vi-VN'); }
  /* Bảng nhỏ của từng mục điểm: các con số cộng lại thành mục đó */
  var DONG = {
    ht: [['Từ làm đề', function (o) { return vn(o.dde); }], ['Từ làm bài tập', function (o) { return vn(o.ht - o.dde); }], ['Số đề đã làm', function (o) { return vn(o.de); }], ['Số bài tập đã làm', function (o) { return vn(o.bt); }], ['Câu đúng', function (o) { return vn(o.dung); }], ['Tỉ lệ đúng', function (o) { return o.lam ? Math.round(o.dung / o.lam * 100) + '%' : '–'; }]],
    gt: [['Ván thắng', function (o) { return vn(o.thang); }], ['Lượt đã chơi', function (o) { return vn(o.choi); }], ['Điểm mỗi lượt', function (o) { return o.choi ? U.num(o.gt / o.choi, 1) : '–'; }]],
    xp: [['Bài đã học', function (o) { return vn(o.bai); }], ['Lượt đã chơi', function (o) { return vn(o.choi); }], ['Lần làm đề, bài tập', function (o) { return vn(o.de + o.bt); }], ['Thưởng chuyên cần', function (o) { return vn(o.xp - o.bai - o.choi - o.de - o.bt); }]]
  };
  App.bangMuc = function (cot, tieude) {
    return '<div class="muc-luoi">' + MUC.map(function (m) {
      return '<section class="card muc-the ' + m[0] + '"><h3>' + icon(m[3]) + m[2] + '</h3><div class="table-wrap"><table class="table"><thead><tr><th></th>' + tieude.map(function (t) { return '<th class="num">' + t + '</th>'; }).join('') + '</tr></thead><tbody><tr class="muc-tong"><th scope="row">Tổng</th>' + cot.map(function (o) { return '<td class="num"><b>' + vn(o[m[0]]) + '</b></td>'; }).join('') + '</tr>' + DONG[m[0]].map(function (d) { return '<tr><th scope="row">' + d[0] + '</th>' + cot.map(function (o) { return '<td class="num">' + d[1](o) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>';
    }).join('') + '</div>';
  };
  function thongKe(T) {
    var tro = Object.keys(T.tro).sort(function (a, b) { return T.tro[b].gt - T.tro[a].gt; });
    return '<section class="tt-thongke"><h2 class="muc">Thống kê từng mục điểm</h2>' + App.bangMuc([T.w, T.w1, T.t], ['Tuần này', 'Tuần trước', 'Tất cả']) +
      (tro.length ? '<details class="card tro-tk"' + (tro.length < 6 ? ' open' : '') + '><summary><b>Điểm giải trí theo từng trò chơi</b></summary><div class="table-wrap"><table class="table"><thead><tr><th>Trò chơi</th><th class="num">Lượt chơi</th><th class="num">Thắng</th><th class="num">Điểm giải trí</th></tr></thead><tbody>' + tro.map(function (k) { var g = T.tro[k]; return '<tr><td>' + esc(k) + '</td><td class="num">' + vn(g.n) + '</td><td class="num">' + vn(g.thang) + '</td><td class="num"><b>' + vn(g.gt) + '</b></td></tr>'; }).join('') + '</tbody></table></div></details>' : '') + '</section>';
  }
  App.views.thanhtich = async function (main, alive) {
    var x = await layDuLieu(), idx = await App.Lessons.index().catch(function () { return { list: [] }; }); if (!alive()) return;
    await thuongHoa(x);
    var T = x.T, g = App.user.grade || 0, coHoa = {}; x.hoa.forEach(function (h) { coHoa[h.key] = h.at; });
    var pt = T.den ? Math.round((T.diem - T.tu) / (T.den - T.tu) * 100) : 100, khach = App.isGuest();
    var ten = khach && App.user.fullname === 'Bạn học' ? 'Khách' : App.user.fullname;
    var hang = App.SUBJ_KEYS.map(function (s) {
      var m = T.mon[s] || { n: 0, tong: 0, cao: 0, hoc: 0 }, st = (idx.list || []).find(function (y) { return y.g === g && y.s === s; }) || {};
      var hocLop = Object.keys(App.progress).filter(function (k) { return k.indexOf('L:' + g + '-' + s + '-') === 0; }).length;
      var tb = m.n ? m.tong / m.n : null, xl = tb === null ? null : xepLoai(tb);
      return '<tr><th scope="row"><span class="dot" style="background:' + App.SUBJ_COLOR[s] + '"></span>' + esc(App.subjShort(s, g || 6)) + '</th><td class="num">' + (g ? hocLop + (st.lessons ? '/' + st.lessons : '') : m.hoc) + '</td><td class="num">' + m.n + '</td><td class="num">' + (tb === null ? '' : '<b>' + U.num(tb, 1) + '</b>') + '</td><td class="num">' + (m.n ? U.num(m.cao, 1) : '') + '</td><td>' + (xl ? '<span class="but-do ' + xl[1] + '">' + xl[0] + '</span>' : '<span class="muted small">Chưa có bài</span>') + '</td></tr>';
    }).join('');
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Thành tích của ' + esc(ten) + '</h1><p class="muted"><b>Điểm học tập</b> từ làm đề, làm bài tập. <b>Điểm giải trí</b> từ trò chơi. <b>Số phấn</b> đếm bài đã học, lượt chơi, lần làm đề. <button class="linkish" id="tt-cach">Cách tính điểm</button></p></div>' +
      '<div class="row-btns"><button class="btn ghost" id="tt-anh">' + icon('share') + 'Chia sẻ thành tích</button><a class="btn ghost" href="#results">' + icon('chart') + 'Bảng điểm chi tiết</a></div></header>' +
      (khach && App.cloudOn() ? '<div class="callout luu-y"><span>Thành tích này mới lưu trên thiết bị đang dùng. Tạo tài khoản để giữ lâu dài và xem trên mọi máy.</span><button class="btn sm primary" data-dangki>Tạo tài khoản</button></div>' : '') +
      '<section class="tt-dau"><div class="cap"><span class="cap-so">' + T.cap + '</span><div class="cap-chu"><b>' + esc(T.tenCap) + '</b><span class="muted">' + T.diem.toLocaleString('vi-VN') + ' điểm học tập' + (T.den ? ', còn ' + (T.den - T.diem).toLocaleString('vi-VN') + ' điểm nữa lên ' + esc(T.tenSau) : '') + '</span><span class="bar"><i style="width:' + pt + '%"></i></span></div></div>' +
      '<dl class="tt-so">' + MUC.map(function (m) { return '<div><dt>' + m[2] + '</dt><dd>' + vn(T.t[m[0]]) + '</dd><small>tuần này ' + vn(T.w[m[0]]) + '</small></div>'; }).join('') + '<div><dt>Chuỗi ngày học</dt><dd>' + T.chuoi + '</dd><small>dài nhất ' + T.dai + ' ngày</small></div></dl></section>' +
      (App.cloudOn() && !App.isAdmin() ? '<section class="tt-hang" id="tt-hang"><h2 class="muc">Xếp hạng</h2><div class="cols wide-left xh-cot"><div id="xh-o">' + (khach ? '<section class="card"><h3>Đua cùng các bạn</h3><p>Có tài khoản, em xem được bảng xếp hạng của lớp, của khối và toàn trang.</p><div><button class="btn primary" data-dangki>Tạo tài khoản</button></div></section>' : '<div class="loading">Đang tải…</div>') + '</div><section class="card" id="xh-nv"></section></div></section>' : '') +
      thongKe(T) +
      '<section class="hoc-ba"><h2>Học bạ' + (g ? ' lớp ' + g : '') + '</h2><div class="table-wrap"><table class="table"><thead><tr><th>Môn</th><th class="num">Bài đã học</th><th class="num">Bài đã làm</th><th class="num">Điểm TB</th><th class="num">Cao nhất</th><th>Nhận xét</th></tr></thead><tbody>' + hang + '</tbody></table></div></section>' +
      '<section class="card"><div class="card-head"><h2>Vườn hoa</h2><span class="muted small">' + Object.keys(coHoa).length + '/' + HOA.length + ' bông</span></div><ul class="vuon">' + HOA.map(function (h) {
        var k = h[4](T, x.res), co = !!coHoa[h[0]] || k[0] >= k[1];
        return '<li class="' + (co ? 'co' : '') + '">' + hoaSvg(h, co) + '<b>' + esc(h[1]) + '</b><small>' + (co ? (coHoa[h[0]] ? 'Nhận ngày ' + U.dt(coHoa[h[0]]) : 'Đã đạt') : esc(h[2]) + (k[1] > 1 ? ' (' + Math.min(k[0], k[1]).toLocaleString('vi-VN') + '/' + k[1].toLocaleString('vi-VN') + ')' : '')) + '</small></li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><div class="card-head"><h2>Lịch học</h2><span class="muted small">' + T.ngayHoc.length + ' ngày có học bài</span></div>' + lichHoc(T) + '</section>' +
      (x.res.length > 1 ? '<section class="card"><h2>Điểm 20 bài gần nhất</h2>' + U.lineChart(x.res.slice(-20).map(function (r) { return { v: r.score || 0, label: U.dt(r.at) }; })) + '</section>' : '') + '</div>';
    U.$$('[data-dangki]', main).forEach(function (b) { b.onclick = function () { App.showAuth('reg', 'hs'); }; });
    if (App.NhiemVu && U.$('#xh-nv', main)) App.NhiemVu.ve(U.$('#xh-nv', main), x);
    if (!khach && U.$('#xh-o', main) && App.oXepHang) App.oXepHang(U.$('#xh-o', main), alive, {}).catch(function (e) { var o = U.$('#xh-o', main); if (o) o.innerHTML = '<div class="empty">' + esc(e.userMessage || e.message) + '</div>'; });
    if (App.routeArg === 'hang') { var th = U.$('#tt-hang', main); if (th) setTimeout(function () { th.scrollIntoView({ block: 'start' }); }, 60); }
    U.$('#tt-cach', main).onclick = function () { cachTinh(); };
    U.$('#tt-anh', main).onclick = function () { anhThanhTich(x, ten).catch(App.fail); };
  };

  function cachTinh(tro) {
    var b = function (ds) { return '<table class="table"><tbody>' + ds.map(function (x) { return '<tr><td>' + x[0] + '</td><td class="num"><b>' + x[1] + '</b></td></tr>'; }).join('') + '</tbody></table>'; };
    var G = App.GAME, so1 = function (v) { return String(v).replace('.', ','); };
    var bangTro = '<div class="table-wrap"><table class="table cd-tro"><thead><tr><th>Trò chơi</th><th class="num">Mỗi câu đúng</th><th class="num">Nhất, nhì, ba online</th><th class="num">Thắng máy, hoàn thành</th></tr></thead><tbody>' + Object.keys(G).map(function (k) { var g = G[k]; return '<tr><td>' + esc(k) + '</td><td class="num">' + (g[0] ? so1(g[0]) + ' <small>(tối đa ' + g[1] + ')</small>' : '–') + '</td><td class="num">' + (g[2][0] ? /^(Cờ |Ô ăn quan|Bốn quân)/.test(k) ? g[2][0] + ' <small>(hòa ' + App.HOA_CO + ')</small>' : g[2].slice(0, 3).join(', ') : '–') + '</td><td class="num">' + (g[3] ? /^(Cờ |Ô ăn quan|Bốn quân)/.test(k) ? '5, 10, 15 <small>(dễ, vừa, khó)</small>' : '+' + g[3] : '–') + '</td></tr>'; }).join('') + '</tbody></table></div><p class="muted small">Mưa phép tính, Đấu tính nhẩm: cứ 2 phép đúng được 1 điểm. Đấu online mà không vào nhóm nhất, nhì, ba vẫn được 5 điểm tham gia. Sudoku: bàn càng lớn càng nhiều điểm, mỗi lần sai bớt 1. Ghép số: tới ô 128 được 3 điểm, tới 2048 được 15. Leo núi: lên tới đỉnh. Lật thẻ: ít lượt lật. Bông hoa: đoán đủ 6 từ.</p>';
    U.openModal({ title: tro ? 'Cách cộng điểm giải trí' : 'Cách tính điểm', wide: true, body: '<div class="stack">' + (tro ? bangTro : '<h3>Điểm học tập: làm đề, làm bài tập đúng</h3>' + b([['Mỗi câu đúng khi làm đề, làm bài tập', '2'], ['Bài đạt từ 8 điểm', '+5'], ['Bài thầy cô giao, bài trong phòng làm đề đạt từ 5 điểm', '+10'], ['Tính nhẩm, từ vựng: mỗi câu đúng (tối đa 20)', '1']]) + '<h3>Điểm giải trí: chơi trò chơi</h3>' + bangTro + '<h3>Số phấn: chuyên cần</h3>' + b([['Mỗi bài đã học', '1'], ['Mỗi lượt đã chơi', '1'], ['Mỗi lần làm đề, làm bài tập', '1'], ['Thưởng: điểm danh mỗi ngày, nhiệm vụ ngày, nhiệm vụ tuần', '1, 2, 5']]) + '<h3>Xếp hạng</h3><p>Bảng tổng hợp xếp theo điểm học tập trước; bằng nhau thì xét điểm giải trí, rồi số phấn. Mỗi mục điểm có bảng xếp hạng riêng.</p>') + '</div>', actions: [{ label: 'Đã hiểu', kind: 'primary' }] });
  }
  App.cachTinhDiem = cachTinh;

  /* ---------- Ảnh thành tích để chia sẻ (vẽ trên máy, không gửi đi đâu) ---------- */
  async function anhThanhTich(x, ten) {
    var T = x.T, W = 1080, H = 1080, c = document.createElement('canvas'), k = c.getContext('2d'); c.width = W; c.height = H;
    try { await Promise.all(['64px "Patrick Hand"', '700 40px "Be Vietnam Pro"', '500 32px "Be Vietnam Pro"'].map(function (f) { return document.fonts.load(f, 'Bảng Xanh ệ'); })); } catch (e) { /* dùng phông có sẵn */ }
    k.fillStyle = '#8a5a34'; k.fillRect(0, 0, W, H); k.fillStyle = '#a56f43'; k.fillRect(14, 14, W - 28, H - 28);
    var g = k.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#245c45'); g.addColorStop(1, '#17432f'); k.fillStyle = g; k.fillRect(44, 44, W - 88, H - 88);
    k.globalAlpha = .05; k.fillStyle = '#fff'; for (var i = 0; i < 60; i++) { k.beginPath(); k.ellipse((i * 197) % W, (i * 331) % H, 120, 14, -.35, 0, 7); k.fill(); } k.globalAlpha = 1;
    var chu = function (t, y, f, m, a) { k.font = f; k.fillStyle = m; k.textAlign = a || 'center'; k.fillText(t, a === 'left' ? 110 : a === 'right' ? W - 110 : W / 2, y); };
    chu('Thành tích học tập', 170, '60px "Patrick Hand"', '#f4f1e6');
    var tn = ten === 'Khách' ? 'của mình' : ten; if (tn.length > 24) tn = tn.slice(0, 23) + '…';
    chu(tn, 270, '92px "Patrick Hand"', '#f2cf63');
    k.strokeStyle = '#f2cf63'; k.lineWidth = 5; k.lineCap = 'round'; k.beginPath(); k.moveTo(W / 2 - 200, 300); k.quadraticCurveTo(W / 2, 312, W / 2 + 200, 298); k.stroke();
    chu('Cấp ' + T.cap + ': ' + T.tenCap, 390, '64px "Patrick Hand"', '#f4f1e6');
    [[T.diem.toLocaleString('vi-VN'), 'điểm học tập'], [String(T.chuoi), 'ngày liên tiếp'], [String(T.hoc), 'bài học xong'], [T.dung.toLocaleString('vi-VN'), 'câu đúng']].forEach(function (o, i) {
      var cx = i % 2 ? 760 : 320, y = 540 + (i > 1 ? 190 : 0); k.textAlign = 'center'; k.fillStyle = '#f4f1e6'; k.font = '110px "Patrick Hand"'; k.fillText(o[0], cx, y); k.font = '40px "Patrick Hand"'; k.fillStyle = '#cfe3d8'; k.fillText(o[1], cx, y + 52);
    });
    chu('Bảng Xanh – học miễn phí lớp 1 đến lớp 12', 900, '700 38px "Be Vietnam Pro"', '#f4f1e6');
    chu(App.diaChiTrang().replace(/^https?:\/\/|\/$/g, ''), 956, '500 34px "Be Vietnam Pro"', '#f2cf63');
    var blob = await new Promise(function (r) { c.toBlob(r, 'image/png'); });
    var url = URL.createObjectURL(blob), tep = null; try { tep = new File([blob], 'thanh-tich-bang-xanh.png', { type: 'image/png' }); } catch (e) { /* trình duyệt cũ */ }
    if (window.BXApp && window.BXApp.guiAnh) { U.openModal({ title: 'Ảnh thành tích', body: '<img class="anh-tt" src="' + url + '" alt="Ảnh thành tích học tập">', actions: [{ label: 'Lưu hoặc gửi ảnh', kind: 'primary', keepOpen: true, onClick: function () { return window.BXApp.guiAnh('thanh-tich-bang-xanh.png', c.toDataURL('image/png')); } }] }); return; }
    var chiaDuoc = tep && navigator.canShare && navigator.canShare({ files: [tep] });
    U.openModal({ title: 'Ảnh thành tích', body: '<img class="anh-tt" src="' + url + '" alt="Ảnh thành tích học tập"><p class="muted small">Ảnh chỉ có biệt danh và số liệu học tập ở trên.</p>', onClose: function () { URL.revokeObjectURL(url); },
      actions: [{ label: 'Tải ảnh về', kind: chiaDuoc ? 'ghost' : 'primary', keepOpen: true, onClick: function () { var a = document.createElement('a'); a.href = url; a.download = 'thanh-tich-bang-xanh.png'; a.click(); } }].concat(chiaDuoc ? [{ label: 'Chia sẻ', kind: 'primary', keepOpen: true, onClick: function () { return navigator.share({ files: [tep], text: 'Thành tích học tập trên Bảng Xanh ' + App.diaChiTrang() }).catch(function () { /* người dùng hủy */ }); } }] : []) });
  }
})();
