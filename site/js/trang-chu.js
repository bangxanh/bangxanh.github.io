/* Bảng Xanh – Trang chủ (bảng đen lớp học), tìm kiếm nhanh, 10 câu hôm nay, chia sẻ trang. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, esc = U.esc, fmt = U.fmt, icon = U.icon, D = App.D;
  var CFG = window.BX_CONFIG || {};
  var MAU = { toan: '#2f6fde', van: '#c93a58', anh: '#0b879a', khtn: '#55891b', khxh: '#bd7a12' };
  var THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  App.diaChiTrang = function () { return CFG.siteUrl || 'https://bangxanh.github.io/'; };

  /* ---------- Bài mở gần đây (chỉ lưu trên máy) ---------- */
  function ganKey() { return (App.store && App.store.pk || 'bangxanh_') + 'gan'; }
  function gan() { try { var a = JSON.parse(localStorage.getItem(ganKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return App._gan || []; } }
  App.ghiGan = function (x) {
    var a = [x].concat(gan().filter(function (y) { return y.id !== x.id; })).slice(0, 6); App._gan = a;
    try { localStorage.setItem(ganKey(), JSON.stringify(a)); } catch (e) { /* bỏ qua */ }
  };
  function tenBai(x) { return (x.n ? x.n + '. ' : '') + x.t; }

  /* Bài nên học tiếp: bài đang mở dở, nếu đã xong thì bài kế tiếp cùng môn */
  function baiTiep(idx, g) {
    var ds = idx.search || [], a = gan().filter(function (x) { return x.g === g; }), x = a[0];
    if (x && !App.isLessonDone(x.id)) return { x: x, dang: true };
    var s = x ? x.s : 'toan', mon = ds.filter(function (y) { return y.g === g && y.s === s; });
    var tu = x ? mon.findIndex(function (y) { return y.id === x.id; }) + 1 : 0;
    var n = mon.slice(tu).concat(mon.slice(0, tu)).find(function (y) { return !App.isLessonDone(y.id); });
    return n ? { x: n, dang: false } : null;
  }

  /* ---------- 10 câu hôm nay: mỗi ngày một môn, cả lớp cùng một đề ---------- */
  function monHomNay(g) { var ds = App.SUBJ_KEYS.filter(function (s) { return ((D.curriculum[String(g)] || {})[s] || []).length; }), t = Math.floor((Date.now() + 7 * 3600000) / 86400000); return ds[t % ds.length]; }
  function tenHomNay(g, s) { return '10 câu hôm nay ' + U.dt(Date.now()).slice(0, 5) + ', ' + App.subjShort(s, g) + ' ' + g; }
  App.muoiCau = async function (g) {
    var s = monHomNay(g), data = await App.Lessons.load(g, s), pool = App.Lessons.allQuestions(data);
    if (pool.length < 5) { App.S.quizSetup = null; App.go('quiz'); return; }
    var hat = 0, k = U.dt(Date.now()) + g + s; for (var i = 0; i < k.length; i++) hat = (hat * 31 + k.charCodeAt(i)) % 2147483647;
    var a = pool.slice(), ra = [];
    while (ra.length < 10 && a.length) { hat = (hat * 48271) % 2147483647; ra.push(a.splice(hat % a.length, 1)[0]); }
    var tt = { mc: 0, tf: 1, sa: 2 };
    App.startRun({ mode: 'practice', title: tenHomNay(g, s), qs: ra.sort(function (x, y) { return tt[x.t] - tt[y.t]; }), limit: 0, g: g, s: s });
  };

  /* ---------- Trang chủ ---------- */
  function ngayBang() { var d = new Date(); return THU[d.getDay()] + ', ngày ' + d.getDate() + ' tháng ' + (d.getMonth() + 1) + ' năm ' + d.getFullYear(); }
  function vienPhan() { return '<div class="bang-mang" aria-hidden="true"><i class="phan trang"></i><i class="phan vang"></i><i class="phan hong"></i><i class="khan"></i></div>'; }
  App.views.home = async function (main, alive) {
    var nm = App.NamMoi ? App.NamMoi.html() : '';
    var u = App.user, st = App.settings, g = u.grade, khach = App.isGuest();
    var r = await Promise.all([App.layThanhTich().catch(function () { return null; }), App.store.list('news').catch(function () { return []; }), App.store.list('exams').catch(function () { return []; }), App.Lessons.index().catch(function () { return { list: [], search: [] }; })]);
    if (!alive()) return;
    var tt = r[0], news = r[1], exams = r[2], idx = r[3], T = tt ? tt.T : null, h = '<div class="page trang-chu">';
    var moiDc = App.diaChiTrang(), mien = moiDc.replace(/^https?:\/\/|\/$/g, '');
    if (/\.github\.io$/.test(location.hostname) && mien !== location.hostname) h += '<div class="callout luu-y"><span>Bảng Xanh có địa chỉ mới dễ nhớ hơn: <b>' + esc(mien) + '</b>.' + (khach && T && (T.bai || T.hoc) ? ' Muốn mang thành tích ở đây theo, em tạo tài khoản trước rồi đăng nhập ở địa chỉ mới.' : '') + '</span><a class="btn sm primary" href="' + esc(moiDc) + '">Mở địa chỉ mới</a></div>';
    h += '<div id="nha-lop" class="stack"></div>';
    if (!g) {
      h += '<section class="bang"><div class="bang-mat"><p class="bang-ngay">' + ngayBang() + '</p>' + nm + '<h1 class="bang-bai">Bảng Xanh, lớp học miễn phí từ lớp 1 đến lớp 12</h1><p class="bang-loi">Em học lớp mấy?</p>' +
        '<div class="bang-lop">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return '<button data-lop="' + x + '" aria-label="Lớp ' + x + '">' + x + '</button>'; }).join('') + '</div></div>' + vienPhan() + '</section>' +
        '<section class="ba-dieu"><div>' + icon('book') + '<b>2.319 bài giảng</b><span>Theo từng bài trong SGK Kết nối tri thức, có hình minh họa và ví dụ giải mẫu.</span></div><div>' + icon('quiz') + '<b>Chấm và chữa ngay</b><span>Làm sai câu nào, xem lời giải câu đó. Câu sai được gom lại để luyện lần sau.</span></div><div>' + icon('lock') + '<b>Không cần tài khoản</b><span>Vào là học. Muốn giữ thành tích trên mọi máy thì tạo tài khoản, không hỏi tên thật hay số điện thoại.</span></div></section>';
    } else {
      var tiep = baiTiep(idx, g), cd = null;
      if (g >= 10) cd = { ten: 'thi tốt nghiệp THPT ' + String(st.examDate || '').slice(0, 4), n: App.daysUntil(st.examDate) };
      else if (g === 9 && st.exam10Date) cd = { ten: 'thi vào lớp 10', n: App.daysUntil(st.exam10Date) };
      var sm = monHomNay(g), xongHN = tt && tt.res.some(function (x) { return x.title === tenHomNay(g, sm); });
      h += '<section class="bang"><div class="bang-mat"><p class="bang-ngay">' + ngayBang() + '</p>' + nm +
        (cd && cd.n > 0 ? '<p class="bang-goc">Còn <b>' + cd.n + '</b> ngày <br>' + esc(cd.ten) + '</p>' : '') +
        (tiep ? '<p class="bang-mon">' + esc(App.subjShort(tiep.x.s, g)) + ' ' + g + '</p><h1 class="bang-bai">' + esc(tenBai(tiep.x)) + '</h1>' : '<h1 class="bang-bai">Em đã học hết các bài môn này. Giỏi lắm!</h1>') +
        '<div class="bang-nut">' + (tiep ? '<a class="btn chalk lg" href="#bai/' + esc(tiep.x.id) + '">' + icon('book') + (tiep.dang ? 'Học tiếp bài này' : 'Vào bài học') + '</a>' : '<a class="btn chalk lg" href="#learn">Chọn môn khác</a>') +
        '<button class="btn vien lg" id="muoi">' + icon(xongHN ? 'check' : 'quiz') + (xongHN ? 'Làm lại 10 câu hôm nay' : '10 câu ' + esc(App.subjShort(sm, g)) + ' hôm nay') + '</button></div></div>' + vienPhan() + '</section>';
      h += '<nav class="chon-lop" aria-label="Chọn lớp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return '<button class="' + (x === g ? 'on' : '') + '" data-lop="' + x + '"' + (x === g ? ' aria-current="true"' : '') + '><span>Lớp </span>' + x + '</button>'; }).join('') + '</nav>';
      if (!App.laGv()) h += '<div class="cols nha-viec"><section class="card" id="nha-nv"></section><section class="card dm-nha"><div class="card-head"><h2>Đề mới hôm nay</h2><a class="linkish" href="#demoi">Đề các ngày trước</a></div><p class="muted">Lớp ' + g + ', ra đúng phần đã học trên lớp, có lời giải.</p><div class="dm-nut">' + App.DeMoi.monCua(g).map(function (s) { var t = App.DeMoi.ten(App.ngayKey(Date.now()), g, s), r = (tt ? tt.res : []).filter(function (x) { return x.title === t; }).reduce(function (a, x) { return Math.max(a, x.score || 0); }, -1); return '<button data-dm="' + s + '" style="--c:' + App.SUBJ_COLOR[s] + '"><b>' + esc(App.subjShort(s, g)) + '</b><small>' + (r >= 0 ? 'được ' + U.num(r, 1) + ' điểm' : 'chưa làm') + '</small></button>'; }).join('') + '</div></section></div>';
      h += '<section><h2 class="muc">Sách vở lớp ' + g + '</h2><div class="ke-vo">' + App.SUBJ_KEYS.filter(function (s) { return ((D.curriculum[String(g)] || {})[s] || []).length; }).map(function (s) {
        var ds = (idx.search || []).filter(function (y) { return y.g === g && y.s === s; }), xong = ds.filter(function (y) { return App.isLessonDone(y.id); }).length;
        return '<button class="vo" data-mon="' + s + '" style="--c:' + MAU[s] + '"><span class="nhan-vo"><b>' + esc(App.subjShort(s, g)) + '</b><span>' + esc(App.subjDesc(s, g).replace(/ · /g, ', ')) + '</span></span><span class="vo-chan"><span>' + (xong ? 'Đã học ' + xong + '/' + ds.length + ' bài' : ds.length + ' bài học') + '</span><span class="bar"><i style="width:' + (ds.length ? Math.round(xong / ds.length * 100) : 0) + '%"></i></span></span></button>';
      }).join('') + '</div></section>';
      h += '<section><div class="card-head"><h2 class="muc">Giờ ra chơi</h2><a class="linkish" href="#trochoi">Tất cả trò chơi</a></div><div class="choi-nhanh">' + ['dua-thuyen', 'o-an-quan', 'ca-ro', g <= 9 ? 'leo-nui' : 'dung-sai'].map(function (id) { var t = App.TRO.find(function (x) { return x.id === id; }); return '<a class="tro" href="#trochoi/' + id + '" style="--c:' + t.mau + '">' + App.tranhTro(id) + '<span><b>' + t.ten + '</b><small>' + t.mo + '</small></span></a>'; }).join('') + '</div></section>';
      var gd = gan().filter(function (x) { return x.g === g && (!tiep || x.id !== tiep.x.id); }).slice(0, 4), d = App.dauTuan(), o = '';
      for (var i = 0; i < 7; i++) { var k = App.ngayKey(d), p = T && T.theoNgay[k] || 0, nay = k === App.ngayKey(Date.now()); o += '<li class="' + (p ? 'hoc' : '') + (nay ? ' nay' : '') + '"><span>' + (i === 6 ? 'CN' : 'T' + (i + 2)) + '</span><i>' + (p ? icon('check') : '') + '</i></li>'; d.setDate(d.getDate() + 1); }
      h += '<div class="cols"><section class="card"><div class="card-head"><h2>Tuần này</h2><a class="linkish" href="#thanhtich">Xem thành tích</a></div><ul class="tuan">' + o + '</ul>' +
        '<p class="muted">' + (T && T.homNay ? 'Hôm nay em được <b>' + T.homNay + ' điểm học tập</b>' + (T.homNay < App.MUC_TIEU ? ', còn ' + (App.MUC_TIEU - T.homNay) + ' điểm nữa là đạt mục tiêu ngày.' : ', đã đạt mục tiêu ngày.') : 'Mục tiêu mỗi ngày: ' + App.MUC_TIEU + ' điểm học tập, khoảng 15 câu đúng.') + (T && T.chuoi > 1 ? ' Em đang giữ chuỗi <b>' + T.chuoi + ' ngày</b>.' : '') + '</p>' +
        '<span class="bar cao"><i style="width:' + Math.min(100, Math.round((T ? T.homNay : 0) / App.MUC_TIEU * 100)) + '%"></i></span>' +
        (T ? '<p class="cap-nho"><span class="cap-so">' + T.cap + '</span><span><b>Cấp ' + T.cap + ', ' + esc(T.tenCap) + '</b><small>' + T.diem.toLocaleString('vi-VN') + (T.den ? '/' + T.den.toLocaleString('vi-VN') + ' điểm để lên ' + esc(T.tenSau) : ' điểm') + '</small></span></p>' : '') +
        (App.Mistakes.count() ? '<a class="pl-row" href="#loisai"><span class="dot" style="background:var(--bad)"></span><span><b>Luyện lại câu sai</b><small>' + App.Mistakes.count() + ' câu trong sổ lỗi sai</small></span></a>' : '') + '</section>' +
        '<section class="card">' + (gd.length ? '<h2>Mở gần đây</h2><ul class="plain-list">' + gd.map(function (x) { return '<li><a class="pl-row" href="#bai/' + esc(x.id) + '"><span class="dot" style="background:' + App.SUBJ_COLOR[x.s] + '"></span><span><b>' + esc(tenBai(x)) + '</b><small>' + esc(App.subjShort(x.s, x.g)) + ' ' + x.g + (App.isLessonDone(x.id) ? ', đã học xong' : '') + '</small></span></a></li>'; }).join('') + '</ul>'
          : '<div class="card-head"><h2>Đề thi và kiểm tra</h2><a class="linkish" href="#exams">Tất cả đề</a></div>' + deThi(exams, g)) + '</section></div>';
      if (khach && App.cloudOn() && T && (T.bai >= 3 || T.hoc >= 3)) h += '<div class="callout luu-y"><span>Em đã có ' + T.diem + ' điểm học tập trên thiết bị này. Tạo tài khoản để không mất khi đổi máy hoặc xóa trình duyệt.</span><button class="btn sm primary" data-dangki>Tạo tài khoản</button></div>';
    }
    h += '<section class="card"><h2>Dành cho thầy cô</h2><div class="gv"><a href="#lophoc">' + icon('users') + '<b>Quản lí lớp học</b><small>Sĩ số, điểm và hoạt động của từng học sinh</small></a><a href="#taode">' + icon('exam') + '<b>Tạo đề trắc nghiệm</b><small>Chọn bài, chọn số câu, xuất Word hoặc gửi học sinh làm online</small></a><a href="#taode/tron">' + icon('tron') + '<b>Trộn đề từ Word</b><small>Nhiều mã đề kèm đáp án, giữ nguyên công thức và hình</small></a><a href="#docs">' + icon('file') + '<b>Phiếu bài tập, sổ tay</b><small>In ra giấy A4, có đáp án và lời giải</small></a></div></section>';
    news.sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || String(b.at).localeCompare(String(a.at)); });
    h += '<div class="cols tin">' + (news.length ? '<section class="card"><h2>Thông báo</h2>' + news.slice(0, 1).map(function (n) { return '<article class="news"><h3>' + esc(n.title) + '</h3><p class="muted small">' + esc(U.dt(n.at)) + '</p><div class="prose">' + fmt(n.body) + '</div></article>'; }).join('') + '</section>' : '') +
      '<section class="card"><div class="card-head"><h2>Tin giáo dục</h2><a class="linkish" href="#docs" data-doctab="news">Xem thêm</a></div><div id="feed-home"><div class="loading small">Đang tải tin…</div></div></section></div>' +
      '<section class="card" id="muc-luc"><div class="card-head"><h2>Mục lục tất cả các lớp</h2>' + (App.native ? '' : '<a class="linkish" href="hoc/">Bản đầy đủ</a>') + '</div><div class="ml-grid">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) {
        return '<div class="ml-lop"><a class="ml-ten" href="hoc/lop-' + x + '" data-ml="' + x + '-toan">Lớp ' + x + '</a>' + App.SUBJ_KEYS.filter(function (s) { return ((D.curriculum[String(x)] || {})[s] || []).length; }).map(function (s) { return '<a href="hoc/lop-' + x + '-' + s + '" data-ml="' + x + '-' + s + '">' + esc(App.subjShort(s, x)) + ' ' + x + '</a>'; }).join('') + '</div>';
      }).join('') + '</div></section>' + chanTrang() + '</div>';
    main.innerHTML = h;
    U.$$('[data-lop]', main).forEach(function (b) { b.onclick = async function () { try { App.user = await App.store.updateMe({ grade: Number(b.getAttribute('data-lop')) }); } catch (e) { App.fail(e); return; } App.S.learn = {}; App.refreshShell(); }; });
    U.$$('[data-mon]', main).forEach(function (b) { b.onclick = function () { App.S.learn = { grade: g, subj: b.getAttribute('data-mon'), book: 0 }; App.go('learn'); }; });
    U.$$('[data-ml]', main).forEach(function (a) { a.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); var p = a.getAttribute('data-ml').split('-'); App.S.learn = { grade: Number(p[0]), subj: p[1], book: 0 }; App.go('learn'); }); });
    U.$$('[data-doctab]', main).forEach(function (a) { a.onclick = function () { App.S.docTab = 'news'; }; });
    U.$$('[data-dangki]', main).forEach(function (b) { b.onclick = function () { App.showAuth('reg', 'hs'); }; });
    var m = U.$('#muoi', main); if (m) m.onclick = function () { m.disabled = true; App.muoiCau(g).catch(App.fail).then(function () { m.disabled = false; }); };
    if (App.NamMoi) App.NamMoi.noi(main);
    if (U.$('#nha-nv', main)) App.oNhiemVu(U.$('#nha-nv', main), tt || { res: [], prog: [] });
    U.$$('[data-dm]', main).forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await App.lamDeMoi(App.ngayKey(Date.now()), g, b.getAttribute('data-dm'), false); } catch (e) { App.fail(e); } b.disabled = false; }; });
    App.fillFeed(U.$('#feed-home', main), 5); App.oNhaLop(U.$('#nha-lop', main));
  };
  function deThi(exams, g) {
    var o = exams.filter(function (e) { return e.open !== false; }).sort(function (a, b) { return (Number(b.g) === g) - (Number(a.g) === g); }).slice(0, 4);
    return o.length ? '<ul class="plain-list">' + o.map(function (e) { return '<li><a href="#exams" class="pl-row"><span class="dot" style="background:' + (App.SUBJ_COLOR[e.s] || 'var(--board)') + '"></span><span><b>' + esc(e.title) + '</b><small>' + esc(App.gradeLabel(e.g)) + ', ' + e.minutes + ' phút</small></span></a></li>'; }).join('') + '</ul>' : '<div class="empty small">Mở một môn trong Học liệu để làm bài kiểm tra chương và kiểm tra định kì.</div>';
  }
  function chanTrang() {
    return '<footer class="chan"><p><b>Bảng Xanh</b> là trang học miễn phí cho học sinh lớp 1 đến lớp 12, biên soạn theo Chương trình GDPT 2018 và SGK Kết nối tri thức với cuộc sống.</p><p><a href="gioi-thieu">Giới thiệu</a><a href="tao-de-trac-nghiem">Tạo đề trắc nghiệm</a><a href="tron-de-trac-nghiem">Trộn đề từ Word</a><a href="tro-choi-hoc-tap">Trò chơi học tập</a><a href="#chinhsach">Chính sách dữ liệu</a><a href="#chiase">Giới thiệu với bạn bè</a><a href="cai-dat">Cài lên điện thoại</a></p></footer>';
  }

  /* ---------- Tìm kiếm nhanh: nút trên đầu trang, phím / hoặc Ctrl+K ---------- */
  var MUC = [['home', 'Trang chủ'], ['learn', 'Học liệu'], ['quiz', 'Luyện tập trắc nghiệm'], ['exams', 'Đề thi'], ['taode', 'Tạo đề trắc nghiệm'], ['taode/tron', 'Trộn đề từ Word'], ['trochoi', 'Trò chơi học tập'], ['trochoi/leo-nui', 'Trò chơi: Leo đỉnh Fansipan'], ['trochoi/mua-tinh', 'Trò chơi: Mưa phép tính'], ['trochoi/lat-the', 'Trò chơi: Lật thẻ tìm cặp'], ['trochoi/doan-tu', 'Trò chơi: Bông hoa chữ cái'], ['trochoi/keo-co', 'Trò chơi: Kéo co hai đội'], ['trochoi/o-bi-mat', 'Trò chơi: Ô số bí mật'], ['trochoi/vong-quay', 'Vòng quay gọi tên, chia nhóm'], ['loisai', 'Sổ lỗi sai'], ['thanhtich', 'Thành tích'], ['results', 'Bảng điểm chi tiết'], ['docs', 'Tài liệu, phiếu bài tập'], ['tools', 'Tiện ích: máy tính, tính nhẩm, bảng tuần hoàn, từ vựng'], ['account', 'Tài khoản'], ['chinhsach', 'Chính sách dữ liệu']];
  App.moTim = async function () {
    if (U.$('.tim')) return;
    var g = App.user && App.user.grade || 0, el = document.createElement('div'), chon = 0, kq = [];
    el.className = 'modal-back tim'; el.innerHTML = '<div class="tim-hop" role="dialog" aria-modal="true" aria-label="Tìm kiếm"><div class="tim-o">' + icon('search') + '<input id="tim-in" type="search" placeholder="Ví dụ: Toán 9 bài 17" autocomplete="off" aria-label="Tìm trong Bảng Xanh"><button class="icon-btn" aria-label="Đóng">' + icon('x') + '</button></div><div class="tim-dem" role="status"></div><div class="tim-kq" id="tim-kq"></div></div>';
    document.body.appendChild(el); document.body.classList.add('khoa-cuon');
    var inp = U.$('#tim-in', el), box = U.$('#tim-kq', el), idx = null;
    var truoc = document.activeElement, dem = U.$(".tim-dem", el), hien = 24;
    var dong = function () { el.remove(); if (truoc) truoc.focus({ preventScroll: true }); document.body.classList.remove('khoa-cuon'); document.removeEventListener('keydown', phim, true); };
    function phim(e) {
      if (e.isComposing) return;
      if (e.key === 'Tab') {
        var ds = U.$$('input,button,a', el), cuoi = ds[ds.length - 1];
        if (e.shiftKey && e.target === inp) { e.preventDefault(); cuoi.focus(); }
        else if (!e.shiftKey && e.target === cuoi) { e.preventDefault(); inp.focus(); }
        return;
      }
      if (e.key === 'Escape') { e.stopPropagation(); dong(); }
      else if (e.target !== inp) return;
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!kq.length) return; chon = (chon + (e.key === 'ArrowDown' ? 1 : kq.length - 1)) % kq.length; if (chon >= hien) them(); U.$$('a', box).forEach(function (a, i) { a.classList.toggle('on', i === chon); if (i === chon) a.scrollIntoView({ block: 'nearest' }); }); }
      else if (e.key === 'Enter' && kq[chon]) { e.preventDefault(); location.hash = kq[chon].h; dong(); }
    }
    document.addEventListener('keydown', phim, true);
    el.addEventListener('click', function (e) { if (e.target === el || e.target.closest('.icon-btn')) dong(); else if (e.target.closest('a')) setTimeout(dong, 0); });
    function ve() {
      hien = 24; box.scrollTop = 0; dem.textContent = '';
      var q = U.plain(inp.value).trim().replace(/\s+/g, ' '); kq = []; chon = 0;
      if (!q) {
        kq = gan().slice(0, 5).map(function (x) { return { h: '#bai/' + x.id, t: tenBai(x), p: App.subjShort(x.s, x.g) + ' ' + x.g, c: App.SUBJ_COLOR[x.s] }; });
        box.innerHTML = (kq.length ? '<p class="tim-tua">Mở gần đây</p>' + dsKq() : '<p class="tim-tua">Thử gõ "Toán 9 bài 17", "phân số lớp 5" hoặc "Unit 3 lớp 9"</p>'); return;
      }
      var tho = inp.value.trim().toLowerCase().replace(/\s+/g, ' ').replace(/lớp \d+/, '').trim(), dau = U.plain(tho) !== tho;
      var lop = 0, monLoc = '', m = q.match(/\blop\s*(1[0-2]|[1-9])\b/);
      if (m) { lop = Number(m[1]); q = q.replace(m[0], ' ').trim(); }
      // Tách tên môn và lớp trước khi so khớp số bài.
      var ma = { toan: 'toan', 'ngu van': 'van', van: 'van', 'tieng viet': 'van', 'tieng anh': 'anh', anh: 'anh', khtn: 'khtn', khxh: 'khxh' };
      m = q.match(/^(toan|ngu van|van|tieng viet|tieng anh|anh|khtn|khxh)\s*(1[0-2]|[1-9])\b/);
      if (!lop && m) { monLoc = ma[m[1]]; lop = Number(m[2]); q = q.slice(m[0].length).trim(); }
      var so = q.match(/\b(bai|unit)\s*(\d+)\b/);
      if (so) q = q.replace(so[0], ' ').trim();
      var tu = q.split(' ').filter(Boolean), diem = [];
      ((idx && idx.search) || []).forEach(function (x) {
        if ((lop && x.g !== lop) || (monLoc && x.s !== monLoc)) return;
        if (so && U.plain(x.n).replace(/\s/g, '') !== so[1] + so[2]) return;
        var t = x._p || (x._p = U.plain((x.n || '') + ' ' + x.t)), mon = x._m || (x._m = U.plain(App.subjShort(x.s, x.g) + ' ' + App.subjLong(x.s, x.g))), u = x._u || (x._u = U.plain(x.u)), d = 0;
        for (var i = 0; i < tu.length; i++) { if ((' ' + t).indexOf(' ' + tu[i]) >= 0) d += 6; else if (t.indexOf(tu[i]) >= 0) d += 3; else if (mon.indexOf(tu[i]) >= 0) d += 2; else if (u.indexOf(tu[i]) >= 0) d += 1; else return; }
        if (q.length > 3 && t.indexOf(q) >= 0) d += 12;
        if (dau && tho.length > 2) { if (x.t.toLowerCase().indexOf(tho) >= 0) d += 14; else if (x.u.toLowerCase().indexOf(tho) >= 0) d += 9; }
        if (x.g === g) d += 4; diem.push([d, x]);
      });
      diem.sort(function (a, b) { return b[0] - a[0] || Math.abs(a[1].g - (g || 12)) - Math.abs(b[1].g - (g || 12)); });
      kq = diem.map(function (a) { var x = a[1]; return { h: '#bai/' + x.id, t: tenBai(x), p: App.subjShort(x.s, x.g) + ' ' + x.g + ', ' + x.u, c: App.SUBJ_COLOR[x.s] }; });
      if (q && !so) MUC.forEach(function (x) { if (!lop && U.plain(x[1]).indexOf(q) >= 0) kq.unshift({ h: '#' + x[0], t: x[1], p: 'Mở mục này', c: 'var(--board)' }); });
      if (idx && idx.loi && !kq.length) { box.innerHTML = ''; dem.textContent = 'Chưa tải được bài học. Hãy kiểm tra kết nối và mở lại tìm kiếm.'; return; }
      if (!idx && !kq.length) { box.innerHTML = ''; dem.textContent = 'Đang tải danh sách bài học…'; return; }
      dem.textContent = (idx && idx.loi ? 'Chưa tải được bài học. Hãy kiểm tra kết nối và mở lại tìm kiếm.' : kq.length + ' kết quả');
      box.innerHTML = kq.length ? dsKq() : '<p class="tim-tua">Không thấy bài nào khớp. Thử từ khóa ngắn hơn, hoặc bỏ bớt tên lớp.</p>';
    }
    function dsKq() { return kq.slice(0, hien).map(function (x, i) { return '<a href="' + esc(x.h) + '" class="' + (i === chon ? 'on' : '') + '"><span class="dot" style="background:' + x.c + '"></span><span><b>' + esc(x.t) + '</b><small>' + esc(x.p) + '</small></span></a>'; }).join('') + (kq.length > hien ? '<button type="button" class="tim-them">Xem thêm (' + (kq.length - hien) + ')</button>' : ''); }
    function them() {
      hien = Math.max(hien + 24, chon + 1); box.innerHTML = dsKq();
    }
    box.addEventListener('click', function (e) {
      if (!e.target.closest('.tim-them')) return;
      chon = hien; them(); U.$$('a', box)[chon].focus();
    });
    inp.oninput = ve; ve(); setTimeout(function () { inp.focus(); }, 30);
    try { idx = await App.Lessons.index(); if (inp.value) ve(); } catch (e) { idx = { loi: true }; if (inp.value) ve(); }
  };
  document.addEventListener('click', function (e) { if (e.target.closest('[data-tim]')) App.moTim(); });
  document.addEventListener('keydown', function (e) {
    var go = /input|textarea|select/i.test((document.activeElement || {}).tagName || '');
    if ((e.key === '/' && !go && !e.ctrlKey && !e.metaKey) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { if (!App.user || U.$('.modal-back')) return; e.preventDefault(); App.moTim(); }
  });

  /* ---------- Chia sẻ ---------- */
  App.chiaSe = async function (o) {
    var url = o.url || App.diaChiTrang();
    if (navigator.share) { try { await navigator.share({ title: o.title, text: o.text, url: url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    U.copyText((o.text ? o.text + '\n' : '') + url);
  };
  App.views.chiase = async function (main) {
    var url = App.diaChiTrang(), loi = 'Bảng Xanh: học miễn phí lớp 1 đến lớp 12. Bài giảng theo từng bài SGK Kết nối tri thức, bài tập chấm và chữa ngay, không cần tài khoản.';
    var e = encodeURIComponent;
    main.innerHTML = '<div class="page narrow"><header class="page-head"><div><h1>Giới thiệu với bạn bè</h1><p class="muted">Gửi trang cho bạn cùng lớp, phụ huynh hoặc thầy cô. Ai mở cũng học được ngay.</p></div></header>' +
      '<section class="card chia"><div class="qr"><img src="qr.svg" width="220" height="220" alt="Mã QR mở trang Bảng Xanh"><b>' + esc(url.replace(/^https?:\/\/|\/$/g, '')) + '</b></div><div class="chia-nut"><button class="btn primary lg" id="cs-gui">' + icon('share') + 'Gửi cho bạn</button><button class="btn ghost" id="cs-chep">' + icon('copy') + 'Chép địa chỉ trang</button>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + e(url) + '">Đăng lên Facebook</a><a class="btn ghost" href="to-roi" target="_blank" rel="noopener">' + icon('file') + 'Tờ rơi A4 để in</a></div></section>' +
      '<section class="card"><h2>Lời giới thiệu soạn sẵn</h2><p class="muted">Dán vào nhóm Zalo của lớp, nhóm phụ huynh hoặc trang cá nhân.</p>' + [
        ['Gửi nhóm lớp', 'Cả lớp ơi, mình đang học ở trang Bảng Xanh: có bài giảng theo đúng từng bài trong SGK Kết nối tri thức, làm bài tập xong là chấm và chữa luôn. Miễn phí, không cần đăng ký.\n' + url],
        ['Gửi nhóm phụ huynh', 'Kính gửi các bác phụ huynh, trang Bảng Xanh có bài giảng và bài tập từ lớp 1 đến lớp 12 theo SGK Kết nối tri thức, làm xong có lời giải để các con tự xem lại. Trang miễn phí, không quảng cáo, không yêu cầu số điện thoại hay tên thật của các con.\n' + url]
      ].map(function (x, i) { return '<div class="mau"><div class="card-head"><h3>' + x[0] + '</h3><button class="btn sm ghost" data-mau="' + i + '">' + icon('copy') + 'Chép</button></div><p id="mau' + i + '">' + esc(x[1]).replace(/\n/g, '<br>') + '</p></div>'; }).join('') + '</section></div>';
    U.$('#cs-gui').onclick = function () { App.chiaSe({ title: 'Bảng Xanh', text: loi, url: url }); };
    U.$('#cs-chep').onclick = function () { U.copyText(url); };
    U.$$('[data-mau]', main).forEach(function (b) { b.onclick = function () { U.copyText(U.$('#mau' + b.getAttribute('data-mau')).innerText); }; });
  };
})();
