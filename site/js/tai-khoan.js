/* Bảng Xanh – Tài khoản: đăng nhập, đăng kí, mã khôi phục, hồ sơ, bảo mật. Lớp học và quản trị: lop-hoc.js. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, esc = U.esc, icon = U.icon, Cloud = window.BXStore.Cloud;
  var trongKhung = false; try { trongKhung = window.top !== window.self; } catch (e) { trongKhung = true; }

  async function coViec(btn, chu, viec, oLoi) {
    var cu = btn.innerHTML; btn.disabled = true; btn.textContent = chu; if (oLoi) oLoi.textContent = '';
    try { return await viec(); } catch (e) { if (oLoi) { oLoi.textContent = e.userMessage || e.message; oLoi.scrollIntoView({ block: 'nearest' }); } else App.fail(e); return null; } finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = cu; } }
  }
  function oMatKhau(id, nhan, ac, goiY) {
    return '<label class="field"><span>' + nhan + '</span><span class="o-mk"><input class="input" id="' + id + '" type="password" required autocomplete="' + ac + '" maxlength="100"' + (goiY ? ' aria-describedby="' + id + '-g"' : '') + '><button type="button" class="icon-btn" data-hien="' + id + '" aria-label="Hiện mật khẩu">' + icon('eye') + '</button></span>' + (goiY ? '<small class="muted" id="' + id + '-g">' + goiY + '</small>' : '') + '</label>';
  }
  function noiHien(el) { U.$$('[data-hien]', el).forEach(function (b) { b.onclick = function () { var i = U.$('#' + b.getAttribute('data-hien')); i.type = i.type === 'password' ? 'text' : 'password'; b.setAttribute('aria-label', i.type === 'password' ? 'Hiện mật khẩu' : 'Ẩn mật khẩu'); }; }); }

  /* ---------- Vào lớp: hai cửa, dành cho học sinh và dành cho thầy cô ---------- */
  var CUA = {
    hs: { ten: 'Học sinh', dau: 'Học sinh vào lớp', tao: 'Tạo tài khoản học sinh', mo: 'Học bài, làm nhiệm vụ, thi đua với các bạn.' },
    gv: { ten: 'Thầy cô', dau: 'Thầy cô vào lớp', tao: 'Tạo tài khoản thầy cô', mo: 'Mở lớp, giao bài, xem từng em học tới đâu.' }
  };
  var VE = {
    hs: '<svg viewBox="0 0 96 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M48 20c-8-6-19-8-33-7v43c14-1 25 1 33 7 8-6 19-8 33-7V13c-14-1-25 1-33 7Z"/><path d="M48 20v43"/><path d="M23 24c6 0 11 1 16 3M23 34c6 0 11 1 16 3"/></g><g fill="none" stroke="var(--chalk)" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M57 33l5 5 10-12"/></g></svg>',
    gv: '<svg viewBox="0 0 96 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><circle cx="24" cy="20" r="8"/><path d="M9 58c0-14 6-22 15-22 6 0 10 3 13 8l9-9"/><path d="M42 10h44v38H46"/></g><g fill="none" stroke="var(--chalk)" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="M52 38l8-9 7 5 11-14"/></g></svg>'
  };
  App.views.vaolop = async function (main) {
    if (!App.cloudOn() || !App.isGuest()) { App.go('account'); return; }
    if (trongKhung) { main.innerHTML = '<div class="page narrow"><div class="callout warn">Trang đang được mở bên trong một trang khác nên phần đăng nhập đã khóa để bảo vệ mật khẩu của em. Em mở thẳng <a href="' + esc(App.diaChiTrang()) + '" target="_blank" rel="noopener">' + esc(App.diaChiTrang()) + '</a> nhé.</div></div>'; return; }
    var c = { 'hoc-sinh': 'hs', 'thay-co': 'gv' }[App.routeArg] || '', x = CUA[c], gv = c === 'gv', tab = App.S.tab || 'dangnhap';
    if (!x) {
      if (tab === 'quen') App.S.tab = 'dangnhap';
      main.innerHTML = '<div class="page vao-cua"><header><h1>Ai đang vào lớp?</h1></header><div class="hai-cua">' + ['hs', 'gv'].map(function (k) { return '<a class="cua" href="#vaolop/' + (k === 'hs' ? 'hoc-sinh' : 'thay-co') + '">' + VE[k] + '<span><b>' + CUA[k].ten + '</b><small>' + CUA[k].mo + '</small></span></a>'; }).join('') + '</div><p class="muted">Chưa muốn đăng nhập? <a href="#home">Học luôn không cần tài khoản</a></p></div>';
      document.title = 'Đăng nhập | Bảng Xanh'; return;
    }
    var oTen = '<label class="field"><span>Tên đăng nhập</span><input class="input lg" id="a-u" autocomplete="username" autocapitalize="none" spellcheck="false" required' + (tab === 'dangki' ? ' minlength="3" maxlength="24" placeholder="' + (gv ? 'ví dụ: thay.nam' : 'ví dụ: meo.xanh9') + '"><small class="muted">Chữ không dấu, số, dấu chấm.' + (gv ? '' : ' Đừng dùng họ tên đầy đủ hay số điện thoại.') + '</small>' : ' maxlength="24">') + '</label>';
    var than = tab === 'dangki' ? oTen +
        (gv ? '<label class="field"><span>Tên học sinh nhìn thấy</span><input class="input lg" id="a-n" required minlength="2" maxlength="30" placeholder="ví dụ: Thầy Nam"></label>' : '<label class="field"><span>Lớp</span><select class="input lg" id="a-g">' + App.gradeOptions(App.user.grade || 6) + '</select></label>') +
        oMatKhau('a-p', 'Mật khẩu', 'new-password', 'Ít nhất 8 kí tự. Ghép vài từ không liên quan thì vừa dễ nhớ vừa khó đoán.') +
        '<label class="check"><input type="checkbox" id="a-dy" required><span>' + (gv ? 'Tôi là giáo viên hoặc gia sư, từ 18 tuổi, đồng ý với <a href="chinh-sach" target="_blank" rel="noopener">Chính sách dữ liệu</a> và chỉ dùng kết quả của học sinh để dạy học.' : 'Em đồng ý với <a href="chinh-sach" target="_blank" rel="noopener">Chính sách dữ liệu</a>. Em chưa đủ 16 tuổi thì cha mẹ đã đồng ý cho em tạo tài khoản.') + '</span></label>'
      : tab === 'quen' ? '<p class="muted">Nhập mã khôi phục đã cất khi tạo tài khoản. ' + (gv ? 'Mất mã thì liên hệ người quản trị trang.' : 'Mất mã thì em nhờ thầy cô của lớp hoặc người quản trị trang.') + '</p>' + oTen +
        '<label class="field"><span>Mã khôi phục</span><input class="input lg mono" id="a-m" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24"></label>' + oMatKhau('a-p', 'Mật khẩu mới', 'new-password', 'Ít nhất 8 kí tự.')
      : oTen + oMatKhau('a-p', 'Mật khẩu', 'current-password');
    main.innerHTML = '<div class="page vao-form"><a class="linkish" href="#vaolop">' + icon('left') + 'Chọn lại cửa vào</a><section class="so-dau-bai"><header class="cua-dau">' + VE[c] + '<h1>' + (tab === 'dangki' ? x.tao : tab === 'quen' ? 'Lấy lại tài khoản' : x.dau) + '</h1></header>' +
      '<form id="f" class="stack">' + than + '<p class="err" id="loi" role="alert"></p><button class="btn primary lg block" type="submit">' + (tab === 'dangki' ? 'Tạo tài khoản' : tab === 'quen' ? 'Đặt mật khẩu mới' : 'Đăng nhập') + '</button></form>' +
      '<div class="cua-doi">' + (tab === 'dangnhap' ? '<span>Chưa có tài khoản?</span><button class="btn ghost" data-tab="dangki">' + x.tao + '</button><button class="linkish" data-tab="quen">Quên mật khẩu</button>' : '<span>' + (tab === 'quen' ? 'Đã nhớ ra mật khẩu?' : 'Đã có tài khoản?') + '</span><button class="btn ghost" data-tab="dangnhap">Đăng nhập</button>') + '</div></section>' +
      '<p class="muted small cua-chan">' + (gv ? 'Trang không hỏi email, số điện thoại hay tên trường.' : 'Trang không hỏi tên thật, email hay số điện thoại. Mật khẩu của em thầy cô cũng không xem được.') + '</p></div>';
    document.title = (tab === 'dangki' ? x.tao : x.dau) + ' | Bảng Xanh';
    U.$$('[data-tab]', main).forEach(function (b) { b.onclick = function () { App.S.tab = b.getAttribute('data-tab'); App.rerender(); }; });
    noiHien(main);
    U.$('#f').onsubmit = async function (e) {
      e.preventDefault(); var b = U.$('button[type=submit]', this), loi = U.$('#loi'), u = U.$('#a-u').value, p = U.$('#a-p').value, kh = Cloud.demKhach();
      if (tab === 'dangnhap') { var st = await coViec(b, 'Đang mở cửa lớp…', function () { return Cloud.dangNhap(u, p); }, loi); if (st) { await vao(st, kh, false); if (App.user.mkTam) App.datMkRieng(p, hienMa); } }
      else if (tab === 'dangki') { var r = await coViec(b, 'Đang tạo tài khoản…', function () { return Cloud.dangKi({ username: u, nick: gv ? U.$('#a-n').value : String(u).trim(), grade: gv ? 0 : Number(U.$('#a-g').value), password: p, consent: U.$('#a-dy').checked, vai: c }); }, loi); if (r) { hienMa(r.ma, u, function () { vao(r.store, kh, true); }, gv); } }
      else { var k = await coViec(b, 'Đang kiểm tra mã…', function () { return Cloud.khoiPhuc({ username: u, ma: U.$('#a-m').value, password: p }); }, loi); if (k) hienMa(k.ma, u, function () { vao(k.store, kh, false); }, gv); }
    };
  };
  async function vao(st, kh, moi) {
    var co = (kh.results || 0) + (kh.progress || 0) + (kh.notes || 0) + (kh.todos || 0);
    if (co && moi) { if (st.phien.user.role === 'student') await st.nhanTuKhach(); }
    else if (co) {
      var ct = []; if (kh.results) ct.push(kh.results + ' bài làm'); if (kh.progress) ct.push(kh.progress + ' bài đã học'); if (kh.notes) ct.push(kh.notes + ' ghi chú'); if (kh.todos) ct.push(kh.todos + ' việc cần làm');
      var dy = await new Promise(function (res) {
        var xong = false; U.openModal({ title: 'Đưa kết quả đã học vào tài khoản?', sticky: true, body: '<p>Trên máy này đang có ' + esc(ct.join(', ')) + ' làm khi chưa đăng nhập.</p><p class="muted">Nếu đó là bài của người khác dùng chung máy thì chọn Để riêng.</p>', onClose: function () { if (!xong) res(false); },
          actions: [{ label: 'Để riêng', kind: 'ghost', onClick: function () { xong = true; res(false); } }, { label: 'Đưa vào tài khoản', kind: 'primary', onClick: function () { xong = true; res(true); } }] });
      });
      if (dy) { await st.nhanTuKhach(); }
    }
    var toi = App.S.sauVao || (st.phien.user.role === 'student' ? 'home' : 'lophoc'); App.S.sauVao = null; App._lopToi = null;
    await App.doiKho(st, toi);
    U.toast(moi ? 'Chào mừng ' + App.user.fullname + '!' : (App.user.gv ? 'Chào ' + App.user.fullname + '.' : 'Chào ' + App.user.fullname + ', học tiếp thôi!'), 'ok');
  }
  /* Mã khôi phục chỉ hiện một lần: một nút tải về là xong */
  function hienMa(ma, u, xong, gv) {
    var ten = String(u).trim().toLowerCase(), daXong = false, ai = gv ? 'thầy cô' : 'em';
    function di() { if (!daXong) { daXong = true; xong(); } }
    function tai() { U.download('ma-khoi-phuc-bang-xanh.txt', 'Bảng Xanh – mã khôi phục tài khoản\r\nTên đăng nhập: ' + ten + '\r\nMã khôi phục: ' + ma + '\r\nĐừng gửi mã này cho người lạ.\r\n'); }
    var m = U.openModal({ title: 'Cất mã khôi phục', sticky: true, body: '<p>Khi quên mật khẩu, ' + ai + ' dùng mã này để lấy lại tài khoản <b>' + esc(ten) + '</b>. Mã chỉ hiện một lần.</p><p class="ma-kp" id="ma-kp">' + esc(ma) + '</p>',
      actions: [{ label: 'Đã chép ra giấy', kind: 'ghost', onClick: di }, { label: 'Tải mã về máy rồi tiếp tục', kind: 'primary', onClick: function () { tai(); di(); } }], onClose: di });
    var x = U.$('.modal-head .icon-btn', m.el); if (x) x.remove();
  }

  App.dangXuat = async function () {
    var n = App.store.conChuaGui();
    try { if (n) await App.store.dongBo(); } catch (e) { if (!(await U.confirmBox('Đang mất mạng, còn ' + n + ' mục chưa lưu lên tài khoản. Đăng xuất bây giờ sẽ mất các mục này.', 'Vẫn đăng xuất', true))) return; }
    await App.store.logout(); await App.doiKho(new window.BXStore.PublicStore(null), 'home');
    U.toast('Đã đăng xuất và xóa dữ liệu của em khỏi máy này.', 'ok');
  };

  /* ---------- Trang tài khoản ---------- */
  var cu = App.views.account;
  App.views.account = async function (main, alive) {
    if (App.store.mode !== 'cloud') {
      await cu(main, alive); if (!App.isGuest() || !App.cloudOn()) return;
      var o = U.$('.page-head', main);
      if (o) o.insertAdjacentHTML('afterend', '<section class="card"><h2>Giữ thành tích lâu dài</h2><p class="muted">Tạo tài khoản để điểm, phấn, hoa thưởng và sổ lỗi sai đi theo em trên mọi máy. Không cần email hay số điện thoại.</p><div class="row-btns"><button class="btn primary" data-a="reg">Tạo tài khoản</button><button class="btn ghost" data-a="login">Đăng nhập</button></div></section>');
      U.$$('[data-a]', main).forEach(function (b) { b.onclick = function () { App.showAuth(b.getAttribute('data-a')); }; });
      return;
    }
    var u = App.user;
    main.innerHTML = '<div class="page narrow"><header class="page-head"><div><h1>Tài khoản</h1><p class="muted">Tên đăng nhập: <b>' + esc(u.username) + '</b>' + (u.createdAt ? ', tạo ngày ' + U.dt(u.createdAt) : '') + '</p></div></header>' +
      '<section class="card"><h2>Hồ sơ</h2><form id="hs" class="stack"><div class="row2"><label class="field"><span>Biệt danh</span><input class="input" id="hs-n" value="' + esc(u.fullname) + '" required minlength="2" maxlength="30"></label><label class="field"><span>Lớp</span><select class="input" id="hs-g">' + App.gradeOptions(u.grade, true) + '</select></label></div><label class="check"><input type="checkbox" id="hs-x"' + (u.showRank ? ' checked' : '') + '><span>Hiện biệt danh của em trên bảng xếp hạng tuần</span></label><div><button class="btn primary" type="submit">Lưu hồ sơ</button></div></form></section>' +
      (u.gv ? '<section class="card"><h2>Lớp học</h2><p class="muted">' + (u.admin ? 'Tài khoản quản trị: xem được mọi lớp và mọi tài khoản.' : 'Tài khoản thầy cô: mở lớp, thêm học sinh và xem kết quả của các em.') + '</p><div class="row-btns"><a class="btn primary" href="#lophoc">Lớp học của tôi</a>' + (u.admin ? '<a class="btn ghost" href="#quanli">Quản trị</a>' : '') + '</div></section>' : '<section class="card"><h2>Lớp của em</h2><div id="tk-lop" class="stack"><div class="loading small">Đang tải…</div></div></section>' + (u.tuLop ? '' : '<section class="card"><h2>Thầy cô lỡ tạo tài khoản học sinh?</h2><p class="muted">Đổi sang tài khoản thầy cô để mở lớp và giao bài.</p><div><button class="btn ghost" id="thanh-gv">Đổi sang tài khoản thầy cô</button></div></section>')) +
      '<section class="card"><h2>Lưu dữ liệu</h2><p class="muted">Bài làm được lưu trên máy trước, rồi gửi lên tài khoản khi có mạng.</p><div class="row-gap"><span class="mode-pill" data-dongbo></span><button class="btn sm ghost" id="db">' + icon('reset') + 'Lưu ngay</button></div></section>' +
      '<section class="card"><h2>Mật khẩu</h2><form id="mk" class="stack"><div class="row2">' + oMatKhau('mk-c', 'Mật khẩu hiện tại', 'current-password') + oMatKhau('mk-m', 'Mật khẩu mới', 'new-password') + '</div><p class="err" id="mk-l" role="alert"></p><div><button class="btn primary" type="submit">Đổi mật khẩu</button></div><p class="muted small">Đổi xong, các máy khác sẽ bị đăng xuất và em nhận mã khôi phục mới.</p></form></section>' +
      '<section class="card"><h2>Máy đang đăng nhập</h2><div id="ph"><div class="loading small">Đang tải…</div></div></section>' +
      '<section class="card"><h2>Giao diện</h2><div class="seg" role="group" aria-label="Chế độ màu">' + [['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo máy']].map(function (t) { return '<button class="seg-btn ' + (App.theme() === t[0] ? 'on' : '') + '" data-th="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' + (App.NamMoi && App.NamMoi.mua() ? '<label class="check"><input type="checkbox" id="nm-bat"' + (App.NamMoi.tat() ? '' : ' checked') + '><span>Trang trí Tết Đinh Mùi</span></label>' : '') + '</section>' +
      '<section class="card"><h2>Dữ liệu của em</h2><p class="muted">Em có quyền xem, tải về và xóa mọi thứ trang đang lưu. Chi tiết ở <a href="#chinhsach">Chính sách dữ liệu</a>.</p><div class="row-btns"><button class="btn ghost" id="xuat">' + icon('download') + 'Tải dữ liệu về máy</button><button class="btn danger ghost" id="xoa">' + icon('trash') + 'Xóa tài khoản</button></div></section></div>';
    noiHien(main); App.store._baoTT(App.store.trangThai); App.oTaiKhoanLop(U.$('#tk-lop'));
    U.$$('[data-th]', main).forEach(function (b) { b.onclick = function () { App.setTheme(b.getAttribute('data-th')); }; });
    var nb = U.$('#nm-bat'); if (nb) nb.onchange = function () { App.NamMoi.dat(nb.checked); };
    U.$('#hs').onsubmit = async function (e) { e.preventDefault(); var x = await coViec(U.$('button[type=submit]', this), 'Đang lưu…', function () { return App.store.updateMe({ fullname: U.$('#hs-n').value, grade: U.$('#hs-g').value, showRank: U.$('#hs-x').checked }); }); if (x) { App.user = x; App.S.learn = {}; U.toast('Đã lưu hồ sơ.', 'ok'); App.refreshShell(); } };
    var tg = U.$('#thanh-gv'); if (tg) tg.onclick = function () {
      U.openModal({ title: 'Đổi sang tài khoản thầy cô', body: '<div class="stack"><p>Tài khoản <b>' + esc(u.username) + '</b> sẽ mở được lớp học, giao bài và xem kết quả của học sinh vào lớp. Tài khoản cũng tự rời các lớp đang theo học.</p><label class="check"><input type="checkbox" id="tg-dy"><span>Tôi là giáo viên hoặc gia sư, từ 18 tuổi, và chỉ dùng kết quả của học sinh để dạy học.</span></label></div>',
        actions: [{ label: 'Để sau', kind: 'ghost' }, { label: 'Đổi tài khoản', kind: 'primary', onClick: async function () { if (!U.$('#tg-dy').checked) { U.toast('Thầy cô đánh dấu vào ô xác nhận trước nhé.', 'bad'); return true; } var j = await App.store.goi('POST', '/v1/thanh-gv', { dongY: true }); App.store._luuPhien(j.user); App._lopToi = null; await App.doiKho(App.store, 'lophoc'); U.toast('Đã chuyển sang tài khoản thầy cô.', 'ok'); } }] });
    };
    U.$('#db').onclick = function () { App.store.dongBo().then(function () { U.toast('Đã lưu vào tài khoản.', 'ok'); }).catch(App.fail); };
    U.$('#mk').onsubmit = async function (e) { e.preventDefault(); var f = this, x = await coViec(U.$('button[type=submit]', f), 'Đang đổi…', function () { return App.store.doiMatKhau(U.$('#mk-c').value, U.$('#mk-m').value); }, U.$('#mk-l')); if (x) { f.reset(); hienMa(x.maKhoiPhuc, u.username, function () { U.toast('Đã đổi mật khẩu.', 'ok'); App.rerender(); }); } };
    U.$('#xuat').onclick = async function () { try { await App.store.dongBo(); } catch (e) { /* xuất phần đang có trên máy */ } U.download('du-lieu-bang-xanh.json', JSON.stringify(App.store.xuat(), null, 2), 'application/json'); };
    U.$('#xoa').onclick = function () {
      U.openModal({ title: 'Xóa tài khoản', body: '<p>Toàn bộ bài làm, tiến độ, ghi chú, hoa thưởng và tài khoản <b>' + esc(u.username) + '</b> sẽ bị xóa khỏi máy chủ ngay lập tức và <b>không khôi phục được</b>.</p>' + oMatKhau('xoa-p', 'Nhập mật khẩu để xác nhận', 'current-password'),
        actions: [{ label: 'Giữ lại', kind: 'ghost' }, { label: 'Xóa vĩnh viễn', kind: 'danger', onClick: async function () { await App.store.xoaTaiKhoan(U.$('#xoa-p').value); await App.doiKho(new window.BXStore.PublicStore(null), 'home'); U.toast('Đã xóa tài khoản và dữ liệu.', 'ok'); } }] });
      noiHien(document);
    };
    try {
      var j = await App.store.goi('GET', '/v1/phien'); if (!alive()) return;
      U.$('#ph').innerHTML = '<ul class="facts">' + j.phien.map(function (p) { return '<li><span>' + esc(p.may) + (p.nay ? ' (máy này)' : '') + '</span><b>' + (p.nay ? 'Đang dùng' : 'Dùng ' + esc(U.ago(new Date(p.gan).toISOString()))) + '</b></li>'; }).join('') + '</ul>' + (j.phien.length > 1 ? '<div><button class="btn sm ghost" id="thoat-khac">Đăng xuất các máy khác</button></div>' : '');
      var t = U.$('#thoat-khac'); if (t) t.onclick = async function () { try { await App.store.goi('POST', '/v1/dang-xuat', { khac: true }); U.toast('Đã đăng xuất các máy khác.', 'ok'); App.rerender(); } catch (e) { App.fail(e); } };
    } catch (e) { if (alive()) U.$('#ph').innerHTML = '<p class="muted">' + esc(e.userMessage || 'Không tải được danh sách.') + '</p>'; }
  };

  App.views.chinhsach = async function (main, alive) {
    var r = await fetch('chinh-sach.html'), t = await r.text(); if (!alive()) return;
    var d = new DOMParser().parseFromString(t, 'text/html'), m = d.querySelector('main');
    main.innerHTML = '<div class="page narrow bai-viet">' + (m ? m.innerHTML : '') + '</div>';
  };
  App.views.loisai = async function () {
    var ds = App.Mistakes.list().slice(0, 30).map(function (x) { return x.q; });
    if (ds.length) { App.startRun({ mode: 'practice', title: 'Luyện lại câu sai', qs: ds, limit: 0 }); } else App.go('quiz');
  };

  App.hienMa = hienMa;
})();
