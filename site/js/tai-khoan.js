/* Bảng Xanh – Tài khoản: đăng nhập, đăng kí, mã khôi phục, hồ sơ, bảo mật, quản lí tài khoản (quản trị viên). */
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

  /* ---------- Vào lớp: đăng nhập, tạo tài khoản, quên mật khẩu ---------- */
  App.views.vaolop = async function (main) {
    if (!App.cloudOn() || !App.isGuest()) { App.go('account'); return; }
    if (trongKhung) { main.innerHTML = '<div class="page narrow"><div class="callout warn">Trang đang được mở bên trong một trang khác nên phần đăng nhập đã khóa để bảo vệ mật khẩu của em. Em mở thẳng <a href="' + esc(App.diaChiTrang()) + '" target="_blank" rel="noopener">' + esc(App.diaChiTrang()) + '</a> nhé.</div></div>'; return; }
    var tab = App.S.tab || 'dangnhap', g = App.user.grade || 0;
    var T = [['dangnhap', 'Đăng nhập'], ['dangki', 'Tạo tài khoản'], ['quen', 'Quên mật khẩu']];
    main.innerHTML = '<div class="page vao-lop"><section class="so-dau-bai"><div class="tabs" role="tablist">' + T.map(function (t) { return '<button role="tab" aria-selected="' + (tab === t[0]) + '" class="tab ' + (tab === t[0] ? 'on' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      (tab === 'dangnhap' ? '<form id="f" class="stack"><label class="field"><span>Tên đăng nhập</span><input class="input" id="a-u" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="24"></label>' + oMatKhau('a-p', 'Mật khẩu', 'current-password') + '<p class="err" id="loi" role="alert"></p><button class="btn primary lg block" type="submit">Đăng nhập</button></form>'
        : tab === 'dangki' ? '<form id="f" class="stack"><div class="row2"><label class="field"><span>Tên đăng nhập</span><input class="input" id="a-u" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="24" placeholder="ví dụ: meo.xanh9"><small class="muted">Chữ không dấu, số, dấu chấm. Đừng dùng họ tên đầy đủ hay số điện thoại.</small></label>' +
          '<label class="field"><span>Biệt danh</span><input class="input" id="a-n" required minlength="2" maxlength="30" placeholder="ví dụ: Mèo Xanh" value="' + esc(App.user.fullname === 'Bạn học' ? '' : App.user.fullname) + '"><small class="muted">Tên hiện trên trang.</small></label></div>' +
          '<label class="field"><span>Lớp</span><select class="input" id="a-g">' + App.gradeOptions(g || 6) + '</select></label>' +
          oMatKhau('a-p', 'Mật khẩu', 'new-password', 'Ít nhất 8 kí tự. Ghép vài từ không liên quan thì vừa dễ nhớ vừa khó đoán.') +
          '<label class="check"><input type="checkbox" id="a-dy" required><span>Em đã đọc <a href="chinh-sach.html" target="_blank" rel="noopener">Chính sách dữ liệu</a>. Nếu em chưa đủ 16 tuổi, cha mẹ hoặc người giám hộ đã đồng ý cho em tạo tài khoản.</span></label>' +
          '<label class="check"><input type="checkbox" id="a-xh"><span>Hiện biệt danh của em trên bảng xếp hạng tuần (không bắt buộc).</span></label>' +
          '<p class="err" id="loi" role="alert"></p><button class="btn primary lg block" type="submit">Tạo tài khoản</button></form>'
          : '<form id="f" class="stack"><p class="muted">Trang không giữ email hay số điện thoại của em, nên cách lấy lại tài khoản là dùng <b>mã khôi phục</b> em đã cất khi tạo tài khoản. Mất mã thì nhờ thầy cô quản trị cấp mã mới.</p><label class="field"><span>Tên đăng nhập</span><input class="input" id="a-u" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="24"></label>' +
          '<label class="field"><span>Mã khôi phục</span><input class="input mono" id="a-m" required autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX" maxlength="24"></label>' + oMatKhau('a-p', 'Mật khẩu mới', 'new-password', 'Ít nhất 8 kí tự.') + '<p class="err" id="loi" role="alert"></p><button class="btn primary lg block" type="submit">Đặt mật khẩu mới</button></form>') +
      '</section><aside class="vi-sao"><h1>' + (tab === 'dangki' ? 'Có tài khoản thì được gì?' : 'Vào lớp thôi') + '</h1><ul class="goals"><li>Điểm, phấn, hoa thưởng và sổ lỗi sai được giữ lại khi đổi máy.</li><li>Học trên điện thoại, làm bài tiếp trên máy tính.</li><li>Xem xếp hạng tuần cùng các bạn (nếu em muốn).</li></ul><h2>Trang giữ an toàn cho em thế nào?</h2><ul class="goals"><li>Không hỏi tên thật, trường, email, số điện thoại.</li><li>Mật khẩu không gửi lên máy chủ, thầy cô quản trị cũng không xem được.</li><li>Em tự tải về hoặc xóa toàn bộ dữ liệu bất cứ lúc nào.</li></ul><p><a class="linkish" href="#home">Học tiếp không cần tài khoản</a></p></aside></div>';
    U.$$('[data-tab]', main).forEach(function (b) { b.onclick = function () { App.S.tab = b.getAttribute('data-tab'); App.rerender(); }; });
    noiHien(main);
    U.$('#f').onsubmit = async function (e) {
      e.preventDefault(); var b = U.$('button[type=submit]', this), loi = U.$('#loi'), u = U.$('#a-u').value, p = U.$('#a-p').value, kh = Cloud.demKhach();
      if (tab === 'dangnhap') { var st = await coViec(b, 'Đang mở lớp…', function () { return Cloud.dangNhap(u, p); }, loi); if (st) vao(st, kh, false); }
      else if (tab === 'dangki') { var r = await coViec(b, 'Đang tạo tài khoản…', function () { return Cloud.dangKi({ username: u, nick: U.$('#a-n').value, grade: Number(U.$('#a-g').value), password: p, consent: U.$('#a-dy').checked, showRank: U.$('#a-xh').checked }); }, loi); if (r) { hienMa(r.ma, u, function () { vao(r.store, kh, true); }); } }
      else { var k = await coViec(b, 'Đang kiểm tra mã…', function () { return Cloud.khoiPhuc({ username: u, ma: U.$('#a-m').value, password: p }); }, loi); if (k) hienMa(k.ma, u, function () { vao(k.store, kh, false); }); }
    };
  };
  async function vao(st, kh, moi) {
    var co = (kh.results || 0) + (kh.progress || 0) + (kh.notes || 0) + (kh.todos || 0);
    if (co) {
      var ct = []; if (kh.results) ct.push(kh.results + ' bài làm'); if (kh.progress) ct.push(kh.progress + ' bài đã học'); if (kh.notes) ct.push(kh.notes + ' ghi chú'); if (kh.todos) ct.push(kh.todos + ' việc cần làm');
      var dy = await new Promise(function (res) {
        var xong = false; U.openModal({ title: 'Đưa kết quả đã học vào tài khoản?', sticky: true, body: '<p>Trên máy này đang có ' + esc(ct.join(', ')) + ' làm khi chưa đăng nhập.</p><p class="muted">Nếu đó là bài của người khác dùng chung máy thì chọn Để riêng.</p>', onClose: function () { if (!xong) res(false); },
          actions: [{ label: 'Để riêng', kind: 'ghost', onClick: function () { xong = true; res(false); } }, { label: 'Đưa vào tài khoản', kind: 'primary', onClick: function () { xong = true; res(true); } }] });
      });
      if (dy) { await st.nhanTuKhach(); }
    }
    await App.doiKho(st, 'home');
    U.toast(moi ? 'Chào mừng ' + App.user.fullname + ' tới lớp!' : 'Chào ' + App.user.fullname + ', học tiếp thôi!', 'ok');
  }
  /* Mã khôi phục chỉ hiện một lần */
  function hienMa(ma, u, xong) {
    var m = U.openModal({ title: 'Cất mã khôi phục', sticky: true, body: '<p>Khi quên mật khẩu, đây là cách duy nhất để em tự lấy lại tài khoản <b>' + esc(String(u).trim().toLowerCase()) + '</b>. Mã chỉ hiện <b>một lần</b>: em chép vào sổ hoặc nhờ bố mẹ giữ.</p><p class="ma-kp" id="ma-kp">' + esc(ma) + '</p><div class="row-gap"><button class="btn sm ghost" id="ma-chep" type="button">' + icon('copy') + 'Chép mã</button><button class="btn sm ghost" id="ma-tai" type="button">' + icon('download') + 'Tải thành tệp</button></div><label class="check"><input type="checkbox" id="ma-ok"><span>Em đã cất mã ở nơi an toàn.</span></label>',
      actions: [{ label: 'Tiếp tục', kind: 'primary', onClick: function () { if (!U.$('#ma-ok').checked) { U.toast('Em đánh dấu vào ô "đã cất mã" trước nhé.', 'bad'); return true; } daXong = true; xong(); } }], onClose: function () { if (!daXong) { daXong = true; xong(); } } }), daXong = false;
    var x = U.$('.modal-head .icon-btn', m.el); if (x) x.remove();
    U.$('#ma-chep').onclick = function () { U.copyText(ma); };
    U.$('#ma-tai').onclick = function () { U.download('ma-khoi-phuc-bang-xanh.txt', 'Bảng Xanh – mã khôi phục tài khoản\r\nTên đăng nhập: ' + String(u).trim().toLowerCase() + '\r\nMã khôi phục: ' + ma + '\r\nĐừng gửi mã này cho người lạ.\r\n'); };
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
      '<section class="card"><h2>Lưu dữ liệu</h2><p class="muted">Bài làm được lưu trên máy trước, rồi gửi lên tài khoản khi có mạng.</p><div class="row-gap"><span class="mode-pill" data-dongbo></span><button class="btn sm ghost" id="db">' + icon('reset') + 'Lưu ngay</button></div></section>' +
      '<section class="card"><h2>Mật khẩu</h2><form id="mk" class="stack"><div class="row2">' + oMatKhau('mk-c', 'Mật khẩu hiện tại', 'current-password') + oMatKhau('mk-m', 'Mật khẩu mới', 'new-password') + '</div><p class="err" id="mk-l" role="alert"></p><div><button class="btn primary" type="submit">Đổi mật khẩu</button></div><p class="muted small">Đổi xong, các máy khác sẽ bị đăng xuất và em nhận mã khôi phục mới.</p></form></section>' +
      '<section class="card"><h2>Máy đang đăng nhập</h2><div id="ph"><div class="loading small">Đang tải…</div></div></section>' +
      '<section class="card"><h2>Giao diện</h2><div class="seg" role="group" aria-label="Chế độ màu">' + [['light', 'Sáng'], ['dark', 'Tối'], ['auto', 'Theo máy']].map(function (t) { return '<button class="seg-btn ' + (App.theme() === t[0] ? 'on' : '') + '" data-th="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div></section>' +
      '<section class="card"><h2>Dữ liệu của em</h2><p class="muted">Em có quyền xem, tải về và xóa mọi thứ trang đang lưu. Chi tiết ở <a href="#chinhsach">Chính sách dữ liệu</a>.</p><div class="row-btns"><button class="btn ghost" id="xuat">' + icon('download') + 'Tải dữ liệu về máy</button><button class="btn danger ghost" id="xoa">' + icon('trash') + 'Xóa tài khoản</button></div></section></div>';
    noiHien(main); App.store._baoTT(App.store.trangThai);
    U.$$('[data-th]', main).forEach(function (b) { b.onclick = function () { App.setTheme(b.getAttribute('data-th')); }; });
    U.$('#hs').onsubmit = async function (e) { e.preventDefault(); var x = await coViec(U.$('button[type=submit]', this), 'Đang lưu…', function () { return App.store.updateMe({ fullname: U.$('#hs-n').value, grade: U.$('#hs-g').value, showRank: U.$('#hs-x').checked }); }); if (x) { App.user = x; App.S.learn = {}; U.toast('Đã lưu hồ sơ.', 'ok'); App.refreshShell(); } };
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

  /* ---------- Quản lí tài khoản (chỉ quản trị viên) ---------- */
  App.views.quanli = async function (main, alive) {
    var F = App.S.ql || (App.S.ql = { q: '', lop: 0, trang: 0 }), st = App.store;
    var t = await st.goi('GET', '/v1/ql/tong-quan'); if (!alive()) return;
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Quản lí tài khoản</h1><p class="muted">Quản trị viên chỉ thấy biệt danh, lớp, thời gian hoạt động và số phấn. Trang này không hiện mật khẩu, bài làm hay ghi chú của học sinh.</p></div></header>' +
      '<section class="kpis">' + App.kpi('Tài khoản', t.taiKhoan, 'thêm ' + t.moi7 + ' trong 7 ngày') + App.kpi('Đăng nhập 7 ngày', t.dangNhap7, 'tài khoản') + App.kpi('Học tuần này', t.hocTuan, 'tài khoản có làm bài') + App.kpi('Bài tuần này', t.baiTuan, 'bài làm và bài học') + '</section>' +
      '<div class="filters"><div class="searchbox">' + icon('search') + '<input class="input" id="ql-q" placeholder="Tên đăng nhập hoặc biệt danh" value="' + esc(F.q) + '" aria-label="Tìm tài khoản"></div><select class="input" id="ql-l" aria-label="Lớp">' + App.gradeOptions(F.lop, true) + '</select></div><div id="ql"></div></div>';
    async function tai() {
      var box = U.$('#ql'), j; try { j = await st.goi('GET', '/v1/ql/nguoi-dung?q=' + encodeURIComponent(F.q) + '&lop=' + F.lop + '&trang=' + F.trang); } catch (e) { App.fail(e); return; } if (!alive() || !box) return;
      box.innerHTML = '<div class="table-wrap"><table class="table"><thead><tr><th>Biệt danh</th><th>Tên đăng nhập</th><th>Lớp</th><th class="num">Phấn tuần</th><th>Vào gần nhất</th><th></th></tr></thead><tbody>' + (j.rows.length ? j.rows.map(function (x) { return '<tr><td>' + esc(x.nick) + (x.locked ? ' <span class="pill red">Đã khóa</span>' : '') + (x.role === 'admin' ? ' <span class="pill green">Quản trị</span>' : '') + '</td><td>' + esc(x.username) + '</td><td>' + (x.grade || '') + '</td><td class="num">' + x.xp + '</td><td>' + (x.lastLogin ? esc(U.ago(new Date(x.lastLogin).toISOString())) : '') + '</td><td class="acts">' + (x.role === 'admin' ? '' : ['cap-ma|Cấp mã khôi phục', x.locked ? 'mo|Mở khóa' : 'khoa|Khóa', 'doi-ten|Xóa biệt danh', 'xoa|Xóa'].map(function (v) { v = v.split('|'); return '<button class="linkish small ' + (v[0] === 'xoa' ? 'danger' : '') + '" data-v="' + v[0] + '" data-id="' + esc(x.id) + '" data-n="' + esc(x.username) + '">' + v[1] + '</button>'; }).join(' ')) + '</td></tr>'; }).join('') : '<tr><td colspan="6" class="empty small">Không có tài khoản nào khớp.</td></tr>') + '</tbody></table></div><div class="q-nav">' + (F.trang ? '<button class="btn ghost" id="ql-t">Trang trước</button>' : '<span></span>') + (j.con ? '<button class="btn ghost" id="ql-s">Trang sau</button>' : '') + '</div>';
      var a = U.$('#ql-t'), b = U.$('#ql-s'); if (a) a.onclick = function () { F.trang--; tai(); }; if (b) b.onclick = function () { F.trang++; tai(); };
      U.$$('[data-v]', box).forEach(function (n) { n.onclick = async function () {
        var v = n.getAttribute('data-v'), ten = n.getAttribute('data-n');
        var hoi = { khoa: 'Khóa tài khoản ' + ten + '? Học sinh sẽ bị đăng xuất.', xoa: 'Xóa vĩnh viễn tài khoản ' + ten + ' và toàn bộ dữ liệu? Không khôi phục được.', 'doi-ten': 'Đổi biệt danh của ' + ten + ' thành "Bạn học"?', 'cap-ma': 'Cấp mã khôi phục mới cho ' + ten + '? Mã cũ sẽ hết hiệu lực. Chỉ đưa mã cho đúng chủ tài khoản.' }[v];
        if (hoi && !(await U.confirmBox(hoi, 'Đồng ý', v === 'xoa' || v === 'khoa'))) return;
        try { var r = await st.goi('POST', '/v1/ql/nguoi-dung', { id: n.getAttribute('data-id'), viec: v }); if (r.maKhoiPhuc) U.openModal({ title: 'Mã khôi phục của ' + ten, body: '<p>Đưa mã này cho học sinh, mở mục Quên mật khẩu để đặt mật khẩu mới. Mã chỉ hiện một lần.</p><p class="ma-kp">' + esc(r.maKhoiPhuc) + '</p>' }); else U.toast('Đã xong.', 'ok'); tai(); } catch (e) { App.fail(e); }
      }; });
    }
    var hen; U.$('#ql-q').oninput = function () { F.q = this.value; F.trang = 0; clearTimeout(hen); hen = setTimeout(tai, 300); }; U.$('#ql-l').onchange = function () { F.lop = Number(this.value); F.trang = 0; tai(); };
    tai();
  };
})();
