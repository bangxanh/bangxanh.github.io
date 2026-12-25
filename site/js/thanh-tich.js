/* Bảng Xanh – Thành tích học tập: điểm "phấn", chuỗi ngày học, học bạ, hoa điểm mười (huy hiệu), bảng xếp hạng tuần.
   Mọi con số tính từ bài làm và tiến độ đã lưu, nên khách và người có tài khoản đều xem được. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, esc = U.esc, icon = U.icon, D = App.D;
  var MUC_TIEU = 30;   // phấn mỗi ngày
  var CAP = [[0, 'Phấn mới'], [100, 'Bảng con'], [300, 'Bàn đầu'], [700, 'Tổ trưởng'], [1500, 'Lớp phó'], [3000, 'Lớp trưởng'], [6000, 'Học sinh giỏi'], [10000, 'Đội tuyển'], [18000, 'Thủ khoa'], [30000, 'Trạng nguyên']];

  /* Cách tính phải giống hàm phan() ở worker/may-chu/index.js */
  function phanBai(r) {
    var dung = Math.max(0, Math.min(60, Number(r.correct) || 0));
    return r.kind === 'drill' || r.kind === 'vocab' || r.kind === 'game' ? Math.min(20, dung) : Math.min(80, dung * 2 + ((Number(r.score) || 0) >= 8 ? 5 : 0));
  }
  function phanHoc(p) { return String(p.key || '').indexOf('L:') === 0 ? 5 : 1; }
  function ngay(d) { d = new Date(d); return d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()); }
  function dauTuan(d) { d = new Date(d || Date.now()); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }

  function tinh(res, prog) {
    var T = { phan: 0, theoNgay: {}, bai: res.length, dung: 0, cau: 0, hoc: 0, muoi: 0, mon: {}, tuan: 0, cap: 1 };
    var w0 = dauTuan().getTime();
    res.forEach(function (r) {
      var p = phanBai(r), k = ngay(r.at); T.phan += p; T.theoNgay[k] = (T.theoNgay[k] || 0) + p;
      if (new Date(r.at).getTime() >= w0) T.tuan += p;
      T.dung += r.correct || 0; T.cau += r.count || 0;
      if (r.kind !== 'game' && (r.score || 0) >= 9.995 && (r.count || 0) >= 5) T.muoi++;
      if (r.s) { var m = T.mon[r.s] = T.mon[r.s] || { n: 0, tong: 0, cao: 0, hoc: 0 }; m.n++; m.tong += r.score || 0; m.cao = Math.max(m.cao, r.score || 0); }
    });
    prog.forEach(function (x) {
      var p = phanHoc(x), k = ngay(x.at); T.phan += p; T.theoNgay[k] = (T.theoNgay[k] || 0) + p;
      if (new Date(x.at).getTime() >= w0) T.tuan += p;
      var m = String(x.key || '').match(/^L:\d+-(toan|van|anh|khtn|khxh)-/);
      if (m) { T.hoc++; (T.mon[m[1]] = T.mon[m[1]] || { n: 0, tong: 0, cao: 0, hoc: 0 }).hoc++; }
    });
    T.ngayHoc = Object.keys(T.theoNgay).filter(function (k) { return T.theoNgay[k] > 0; }).sort();
    T.chuoi = App.streakDays(T.ngayHoc.map(function (k) { return k + 'T12:00:00'; }));
    T.dai = 0; var dem = 0, tr = null;
    T.ngayHoc.forEach(function (k) { var t = Date.parse(k + 'T12:00:00'); dem = tr && Math.round((t - tr) / 86400000) === 1 ? dem + 1 : 1; tr = t; T.dai = Math.max(T.dai, dem); });
    T.homNay = T.theoNgay[ngay(Date.now())] || 0;
    CAP.forEach(function (c, i) { if (T.phan >= c[0]) T.cap = i + 1; });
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
      U.$$('[data-phan]').forEach(function (el) { el.hidden = !T.phan; el.innerHTML = icon('fire') + '<b>' + T.chuoi + '</b><span class="phan-so">' + icon('chalk') + T.phan.toLocaleString('vi-VN') + '</span>'; el.setAttribute('aria-label', 'Chuỗi ' + T.chuoi + ' ngày, ' + T.phan + ' phấn. Xem thành tích'); });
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
        h += k > nay ? '<i class="trong"></i>' : '<i class="m' + m + (k === nay ? ' nay' : '') + '" title="' + U.dt(d) + ': ' + p + ' phấn"></i>';
        d.setDate(d.getDate() + 1);
      }
      h += '</div>';
    }
    return '<div class="lich" role="img" aria-label="Lịch học ' + so + ' tuần gần nhất: học ' + T.ngayHoc.length + ' ngày">' + h + '</div>';
  }
  App.views.thanhtich = async function (main, alive) {
    var x = await layDuLieu(), idx = await App.Lessons.index().catch(function () { return { list: [] }; }); if (!alive()) return;
    await thuongHoa(x);
    var T = x.T, g = App.user.grade || 0, coHoa = {}; x.hoa.forEach(function (h) { coHoa[h.key] = h.at; });
    var pt = T.den ? Math.round((T.phan - T.tu) / (T.den - T.tu) * 100) : 100, khach = App.isGuest();
    var ten = khach && App.user.fullname === 'Bạn học' ? 'Khách' : App.user.fullname;
    var hang = App.SUBJ_KEYS.map(function (s) {
      var m = T.mon[s] || { n: 0, tong: 0, cao: 0, hoc: 0 }, st = (idx.list || []).find(function (y) { return y.g === g && y.s === s; }) || {};
      var hocLop = Object.keys(App.progress).filter(function (k) { return k.indexOf('L:' + g + '-' + s + '-') === 0; }).length;
      var tb = m.n ? m.tong / m.n : null, xl = tb === null ? null : xepLoai(tb);
      return '<tr><th scope="row"><span class="dot" style="background:' + App.SUBJ_COLOR[s] + '"></span>' + esc(App.subjShort(s, g || 6)) + '</th><td class="num">' + (g ? hocLop + (st.lessons ? '/' + st.lessons : '') : m.hoc) + '</td><td class="num">' + m.n + '</td><td class="num">' + (tb === null ? '' : '<b>' + U.num(tb, 1) + '</b>') + '</td><td class="num">' + (m.n ? U.num(m.cao, 1) : '') + '</td><td>' + (xl ? '<span class="but-do ' + xl[1] + '">' + xl[0] + '</span>' : '<span class="muted small">Chưa có bài</span>') + '</td></tr>';
    }).join('');
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Thành tích của ' + esc(ten) + '</h1><p class="muted">' + (T.bai || T.hoc ? 'Mỗi câu đúng được 2 phấn, mỗi bài học xong được 5 phấn.' : 'Làm bài đầu tiên để bắt đầu tích phấn: mỗi câu đúng được 2 phấn, mỗi bài học xong được 5 phấn.') + '</p></div>' +
      '<div class="row-btns"><button class="btn ghost" id="tt-anh">' + icon('share') + 'Chia sẻ thành tích</button><a class="btn ghost" href="#results">' + icon('chart') + 'Bảng điểm chi tiết</a></div></header>' +
      (khach && App.cloudOn() ? '<div class="callout luu-y"><span>Thành tích này mới lưu trên thiết bị đang dùng. Tạo tài khoản để giữ lâu dài và xem trên mọi máy.</span><button class="btn sm primary" data-dangki>Tạo tài khoản</button></div>' : '') +
      '<section class="tt-dau"><div class="cap"><span class="cap-so">' + T.cap + '</span><div class="cap-chu"><b>' + esc(T.tenCap) + '</b><span class="muted">' + T.phan.toLocaleString('vi-VN') + ' phấn' + (T.den ? ', còn ' + (T.den - T.phan).toLocaleString('vi-VN') + ' phấn nữa lên ' + esc(T.tenSau) : '') + '</span><span class="bar"><i style="width:' + pt + '%"></i></span></div></div>' +
      '<dl class="tt-so"><div><dt>Chuỗi ngày học</dt><dd>' + T.chuoi + '</dd><small>dài nhất ' + T.dai + '</small></div><div><dt>Bài học xong</dt><dd>' + T.hoc + '</dd><small>trên 2.319 bài</small></div><div><dt>Câu đúng</dt><dd>' + T.dung.toLocaleString('vi-VN') + '</dd><small>' + (T.cau ? Math.round(T.dung / T.cau * 100) + '% số câu đã làm' : 'chưa làm câu nào') + '</small></div><div><dt>Phấn tuần này</dt><dd>' + T.tuan + '</dd><small>hôm nay ' + T.homNay + '</small></div></dl></section>' +
      '<section class="hoc-ba"><h2>Học bạ' + (g ? ' lớp ' + g : '') + '</h2><div class="table-wrap"><table class="table"><thead><tr><th>Môn</th><th class="num">Bài đã học</th><th class="num">Bài đã làm</th><th class="num">Điểm TB</th><th class="num">Cao nhất</th><th>Nhận xét</th></tr></thead><tbody>' + hang + '</tbody></table></div></section>' +
      '<section class="card"><div class="card-head"><h2>Vườn hoa</h2><span class="muted small">' + Object.keys(coHoa).length + '/' + HOA.length + ' bông</span></div><ul class="vuon">' + HOA.map(function (h) {
        var k = h[4](T, x.res), co = !!coHoa[h[0]] || k[0] >= k[1];
        return '<li class="' + (co ? 'co' : '') + '">' + hoaSvg(h, co) + '<b>' + esc(h[1]) + '</b><small>' + (co ? (coHoa[h[0]] ? 'Nhận ngày ' + U.dt(coHoa[h[0]]) : 'Đã đạt') : esc(h[2]) + (k[1] > 1 ? ' (' + Math.min(k[0], k[1]).toLocaleString('vi-VN') + '/' + k[1].toLocaleString('vi-VN') + ')' : '')) + '</small></li>';
      }).join('') + '</ul></section>' +
      '<section class="card"><div class="card-head"><h2>Lịch học</h2><span class="muted small">' + T.ngayHoc.length + ' ngày có học bài</span></div>' + lichHoc(T) + '</section>' +
      (x.res.length > 1 ? '<section class="card"><h2>Điểm 20 bài gần nhất</h2>' + U.lineChart(x.res.slice(-20).map(function (r) { return { v: r.score || 0, label: U.dt(r.at) }; })) + '</section>' : '') + '</div>';
    U.$$('[data-dangki]', main).forEach(function (b) { b.onclick = function () { App.showAuth('reg', 'hs'); }; });
    U.$('#tt-anh', main).onclick = function () { anhThanhTich(x, ten).catch(App.fail); };
  };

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
    [[T.phan.toLocaleString('vi-VN'), 'phấn'], [String(T.chuoi), 'ngày liên tiếp'], [String(T.hoc), 'bài học xong'], [T.dung.toLocaleString('vi-VN'), 'câu đúng']].forEach(function (o, i) {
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

  /* ---------- Xếp hạng tuần (cần tài khoản và đồng ý hiện biệt danh) ---------- */
  var rankCu = App.views.rank;
  App.views.rank = async function (main, alive) {
    if (App.store.mode !== 'cloud') return rankCu(main, alive);
    var F = App.S.xh || (App.S.xh = { lop: App.user.grade || 0, truoc: false });
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Xếp hạng tuần</h1><p class="muted">Tính theo số phấn kiếm được từ thứ Hai đến Chủ nhật. Chỉ những bạn đồng ý hiện biệt danh mới có tên ở đây.</p></div></header>' +
      '<div class="filters"><select class="input" id="xh-l" aria-label="Lớp">' + App.gradeOptions(F.lop, true) + '</select><div class="seg" role="group" aria-label="Tuần"><button class="seg-btn ' + (F.truoc ? '' : 'on') + '" data-t="0">Tuần này</button><button class="seg-btn ' + (F.truoc ? 'on' : '') + '" data-t="1">Tuần trước</button></div></div><div id="xh"><div class="loading">Đang tải…</div></div></div>';
    U.$('#xh-l').onchange = function () { F.lop = Number(this.value); App.rerender(); };
    U.$$('[data-t]', main).forEach(function (b) { b.onclick = function () { F.truoc = b.getAttribute('data-t') === '1'; App.rerender(); }; });
    var j; try { j = await App.store.leaderboard(F.lop, F.truoc); } catch (e) { if (alive()) U.$('#xh').innerHTML = '<div class="empty">' + esc(e.userMessage || e.message) + '</div>'; return; }
    if (!alive()) return;
    U.$('#xh').innerHTML = (!j.showRank ? '<div class="callout luu-y"><span>Em đang ẩn tên khỏi bảng xếp hạng. Tuần này em có <b>' + j.toi.xp + ' phấn</b>.</span><button class="btn sm primary" id="xh-bat">Hiện biệt danh của em</button></div>' : '') +
      (j.rows.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Hạng</th><th>Biệt danh</th><th>Lớp</th><th class="num">Bài</th><th class="num">Phấn</th></tr></thead><tbody>' + j.rows.map(function (r) { return '<tr class="' + (r.toi ? 'me-row' : '') + '"><td><span class="rank r' + r.hang + '">' + r.hang + '</span></td><td>' + esc(r.nick) + (r.toi ? ' <span class="badge">Em</span>' : '') + '</td><td>' + (r.grade || '') + '</td><td class="num">' + r.n + '</td><td class="num"><b>' + r.xp.toLocaleString('vi-VN') + '</b></td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="empty">Tuần này chưa có bạn nào trên bảng. Làm một bài luyện tập để mở đầu nhé.</div>');
    var bt = U.$('#xh-bat'); if (bt) bt.onclick = async function () { try { App.user = await App.store.updateMe({ showRank: true }); App.rerender(); } catch (e) { App.fail(e); } };
  };
})();
