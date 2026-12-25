/* Bảng Xanh – Giao bài và giao nhiệm vụ: thầy cô giao đề, bài học hoặc nhiệm vụ cho cả lớp hay riêng từng em;
   học sinh làm, tiến độ tự báo về; thầy cô xem bảng tiến độ, ai đã nộp, câu nào sai nhiều. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon;
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function ma(x) { return encodeURIComponent(x); }
  function tenLop(l) { return /^(\d|[A-Za-z]\d)/.test(l) ? 'Lớp ' + l : l; }
  function luc(ms) { var d = new Date(ms), n = new Date(); return U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()) + ' ngày ' + U.pad(d.getDate()) + '/' + U.pad(d.getMonth() + 1) + (d.getFullYear() === n.getFullYear() || Math.abs(d - n) < 9e9 ? '' : '/' + d.getFullYear()); }
  function conLai(han) {
    if (!han) return ''; var d = han - Date.now(); if (d <= 0) return 'Đã quá hạn ' + luc(han);
    var g = Math.floor(d / 3600000); return g < 1 ? 'Còn ' + Math.max(1, Math.floor(d / 60000)) + ' phút' : g < 48 ? 'Còn ' + g + ' giờ' : 'Hạn ' + luc(han);
  }
  /* Các loại nhiệm vụ: [chữ chọn, đơn vị, số gợi ý, chọn được môn?] */
  var NV = { cau: ['Trả lời đúng', 'câu', 30, 1], hoc: ['Học xong', 'bài học mới', 3, 1], tam: ['Đạt từ 8 điểm ở', 'bài luyện tập', 2, 1], ngay: ['Vào học đủ', 'ngày', 5, 0], phan: ['Kiếm được', 'phấn', 200, 0], choi: ['Chơi xong', 'lượt trò chơi', 3, 0], viet: ['Việc khác thầy cô tự ghi', '', 1, 0] };
  function tenNv(v, g) { var k = NV[v.k]; return v.k === 'viet' ? '' : k[0] + ' ' + v.n + ' ' + k[1] + (v.s ? ' ' + (v.k === 'cau' ? '' : 'môn ') + App.subjShort(v.s, g || 6) : ''); }
  function nhom(b) { return b.loai === 'bai' ? 'bài học' : b.loai === 'nv' ? 'nhiệm vụ' : b.so + ' câu'; }
  function bieuTuong(b) { return b.loai === 'bai' ? 'book' : b.loai === 'nv' ? 'star' : 'exam'; }
  function tenHs(h) { return h.ten || h.nick; }
  function khoaTen(h) { var p = tenHs(h).trim().split(/\s+/); return p[p.length - 1] + ' ' + p.join(' '); }
  function xepTen(a, b) { return khoaTen(a).localeCompare(khoaTen(b), 'vi'); }

  /* ---------- Đầu trang và thẻ của một lớp ---------- */
  App.tabLop = function (l, tab) { return '<div class="tabs" role="tablist">' + [['so', 'Sổ lớp', 'users', ''], ['bai', 'Bài và nhiệm vụ', 'exam', '/bai'], ['tiendo', 'Tiến độ', 'chart', '/tiendo'], ['dua', 'Bảng đua', 'trophy', '/dua']].map(function (t) { return '<a class="tab ' + (t[0] === tab ? 'on' : '') + '" href="#lophoc/' + esc(l.id) + t[3] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + icon(t[2]) + t[1] + '</a>'; }).join('') + '</div>'; };
  App.dauLop = function (l, tab) { return '<header class="page-head"><div><a class="sl-ve toi" href="#lophoc">' + icon('left') + 'Tất cả lớp</a><h1>' + esc(tenLop(l.ten)) + '</h1></div></header>' + App.tabLop(l, tab); };

  function monLop(b) { return b.mon ? App.subjShort(b.mon, b.grade) + (b.grade ? ' ' + b.grade : '') : b.grade ? 'Lớp ' + b.grade : ''; }

  /* ---------- Thầy cô: hộp giao bài. o = { loai: 'de', ten, mon, grade, qs, tg }, { loai: 'bai', ten, mon, grade, bai } hoặc { loai: 'nv', ten, mon, grade, nv } ---------- */
  App.moGiao = async function (o) {
    var j; try { j = await goi('GET', '/v1/gv/lop'); } catch (e) { App.fail(e); return; }
    if (!j.lop.length) { if (await U.confirmBox('Thầy cô chưa có lớp nào. Mở lớp trước rồi quay lại giao bài?', 'Mở lớp')) App.go('lophoc'); return; }
    var chon = App.S.lopGiao, d = new Date(Date.now() + 3 * 86400000), p2 = U.pad, mac = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
    var coSan = j.lop.some(function (l) { return l.id === chon; }), khop = j.lop.filter(function (l) { return l.grade === o.grade; });
    var m = U.openModal({ title: o.loai === 'bai' ? 'Giao bài học' : o.loai === 'nv' ? 'Giao nhiệm vụ' : 'Giao đề', body: '<form class="stack" id="gb"><label class="field"><span>' + (o.loai === 'nv' ? 'Nhiệm vụ' : 'Tên bài') + '</span><input class="input" id="gb-t" maxlength="160" required value="' + esc(o.ten) + '"></label>' +
      '<fieldset class="field gb-lop"><legend>Giao cho lớp</legend>' + j.lop.map(function (l) { return '<label class="check"><input type="checkbox" value="' + esc(l.id) + '"' + ((coSan ? l.id === chon : khop.length === 1 ? l.id === khop[0].id : j.lop.length === 1) ? ' checked' : '') + '><span><b>' + esc(tenLop(l.ten)) + '</b>, ' + l.si + ' học sinh</span></label>'; }).join('') + '<button type="button" class="linkish" id="gb-rieng">Chỉ giao cho vài em</button><div id="gb-hs" class="gb-hs" hidden></div></fieldset>' +
      '<div class="row2"><label class="field"><span>Hạn nộp</span><input class="input" type="date" id="gb-n" value="' + mac + '"></label><label class="field"><span>Giờ</span><input class="input" type="time" id="gb-g" value="21:00"></label></div>' +
      (o.loai !== 'de' ? '' : '<div class="row2"><label class="field"><span>Số lượt làm</span><select class="input" id="gb-l"><option value="1">1 lượt</option><option value="2">2 lượt</option><option value="3">3 lượt</option><option value="0" selected>Không giới hạn</option></select></label><label class="field"><span>Thời gian làm (phút)</span><input class="input" id="gb-tg" inputmode="numeric" value="' + (o.tg || 0) + '"></label></div>' +
        '<label class="field"><span>Học sinh xem lời giải</span><select class="input" id="gb-x"><option value="1">Ngay sau khi nộp</option><option value="0">Sau khi hết hạn</option></select></label>') +
      '<label class="field"><span>Lời dặn (không bắt buộc)</span><textarea class="input" id="gb-d" rows="2" maxlength="500" placeholder="' + (o.loai === 'nv' ? 'Ví dụ: Mỗi ngày làm một ít, đừng dồn tới hạn.' : o.loai === 'bai' ? 'Ví dụ: Đọc kĩ phần Lý thuyết rồi làm hết câu luyện tập.' : 'Ví dụ: Làm ra nháp trước, câu 5 chú ý điều kiện.') + '"></textarea></label><p class="err" id="gb-e" role="alert"></p></form>',
      actions: [{ label: 'Để sau', kind: 'ghost' }, { label: o.loai === 'nv' ? 'Giao nhiệm vụ' : 'Giao bài', kind: 'primary', onClick: async function () {
        var lop = $$('.gb-lop > .check input:checked', m.el).map(function (x) { return x.value; }), e = $('#gb-e', m.el), n = $('#gb-n', m.el).value, han = n ? new Date(n + 'T' + ($('#gb-g', m.el).value || '23:59') + ':00').getTime() : 0;
        if (!lop.length) { e.textContent = 'Thầy cô chọn ít nhất một lớp.'; return true; }
        if (han && han < Date.now()) { e.textContent = 'Hạn nộp đang ở trong quá khứ.'; return true; }
        var b = { loai: o.loai, ten: $('#gb-t', m.el).value, mon: o.mon, grade: o.grade, lop: lop, han: han, ghi: $('#gb-d', m.el).value };
        var hs = $$('#gb-hs:not([hidden]) input:checked', m.el).map(function (x) { return x.value; });
        if (!$('#gb-hs', m.el).hidden) { if (!hs.length) { e.textContent = 'Thầy cô chọn ít nhất một học sinh.'; return true; } b.cho = hs; }
        if (o.loai === 'bai') b.bai = o.bai; else if (o.loai === 'nv') b.nv = o.nv; else { b.qs = o.qs.map(function (q) { return { t: q.t, q: q.q, o: q.o, a: q.a, e: q.e, img: q.img }; }); b.lan = Number($('#gb-l', m.el).value); b.tg = parseInt($('#gb-tg', m.el).value, 10) || 0; b.xem = $('#gb-x', m.el).value === '1'; }
        try { await goi('POST', '/v1/gv/giao', b); } catch (er) { e.textContent = er.userMessage || er.message; return true; }
        App.S.lopGiao = null; U.toast('Đã giao cho ' + (b.cho ? b.cho.length + ' học sinh' : lop.length + ' lớp') + '. Các em thấy ngay ở trang chủ.', 'ok'); var toi = 'lophoc/' + lop[0] + '/bai'; if (location.hash === '#' + toi) App.rerender(); else App.go(toi);
      } }] });
    /* Chọn riêng từng em: chỉ khi giao cho đúng một lớp */
    var cx = $$('.gb-lop > .check input', m.el), oHs = $('#gb-hs', m.el), nr = $('#gb-rieng', m.el);
    function lopChon() { return cx.filter(function (x) { return x.checked; }).map(function (x) { return x.value; }); }
    cx.forEach(function (x) { x.onchange = function () { if (!oHs.hidden) { oHs.hidden = true; nr.textContent = 'Chỉ giao cho vài em'; } }; });
    nr.onclick = async function () {
      if (!oHs.hidden) { oHs.hidden = true; nr.textContent = 'Chỉ giao cho vài em'; return; }
      var c = lopChon(); if (c.length !== 1) { $('#gb-e', m.el).textContent = 'Muốn chọn từng em thì thầy cô đánh dấu một lớp thôi.'; return; } $('#gb-e', m.el).textContent = '';
      try { var t = await goi('GET', '/v1/gv/tien-do?lop=' + ma(c[0])); oHs.innerHTML = t.hs.length ? t.hs.sort(xepTen).map(function (h) { return '<label class="check"><input type="checkbox" value="' + esc(h.id) + '"' + ((o.cho || []).indexOf(h.id) >= 0 ? ' checked' : '') + '><span>' + esc(tenHs(h)) + '</span></label>'; }).join('') : '<p class="muted">Lớp chưa có học sinh.</p>'; oHs.hidden = false; nr.textContent = 'Giao cho cả lớp'; } catch (er) { App.fail(er); }
    };
    if (o.cho) nr.click();
  };
  /* Đề từ trang Tạo đề: chỉ giữ câu chấm tự động được */
  App.giaoDe = function (de) {
    var qs = de.qs.filter(function (q) { return q.t === 'mc' || q.t === 'tf' || q.t === 'sa'; }), tl = qs.filter(function (q) { return App.De.dapAn(q).indexOf('?') >= 0; }).length;
    if (tl) { U.toast('Còn ' + tl + ' câu chưa có đáp án nên chưa chấm tự động được.', 'warn'); return; }
    if (!qs.length) { U.toast('Câu sắp xếp và nối cột chỉ dùng cho bản in.', 'warn'); return; }
    if (qs.length < de.qs.length) U.toast((de.qs.length - qs.length) + ' câu sắp xếp, nối cột không đưa vào bài giao online.', 'warn');
    App.moGiao({ loai: 'de', ten: de.ten + (de.mon ? ', ' + de.mon : ''), mon: de.s, grade: de.g, qs: App.De.nhom(qs).reduce(function (a, n) { return a.concat(n.qs); }, []), tg: de.tg });
  };

  /* Chọn việc giao từ trang lớp */
  function chonGiao(l, cho) {
    App.S.lopGiao = l.id; var g = l.grade || App.user.grade || 9, s = 'toan', T = null;
    var m = U.openModal({ title: 'Giao bài cho ' + tenLop(l.ten), body: '<div class="gb-cach"><a class="gb-the" href="#taode" data-close>' + icon('exam') + '<b>Tạo đề từ kho câu hỏi</b><small>Chọn bài, chọn số câu, xem trước rồi giao</small></a><button class="gb-the" id="gb-ngay">' + icon('bolt') + '<b>Đề mới hôm nay</b><small>Đề trang vừa soạn cho lớp ' + g + '</small></button><a class="gb-the" href="#taode/luu" data-close>' + icon('folder') + '<b>Đề đã lưu</b><small>Mở đề cũ rồi bấm Giao cho lớp</small></a></div>' +
      '<section class="stack gb-nv"><h3>Giao nhiệm vụ</h3><div class="gb-cau"><label class="field"><span>Việc cần làm</span><select class="input" id="nv-k">' + Object.keys(NV).map(function (k) { return '<option value="' + k + '">' + NV[k][0] + (NV[k][1] ? ' … ' + NV[k][1] : '') + '</option>'; }).join('') + '</select></label><label class="field" id="nv-so"><span>Số lượng</span><input class="input" id="nv-n" inputmode="numeric" value="30"></label><label class="field" id="nv-mon"><span>Môn</span><select class="input" id="nv-s">' + App.subjOptions('', true, g) + '</select></label></div><label class="field" id="nv-viet" hidden><span>Nội dung</span><input class="input" id="nv-t" maxlength="160" placeholder="Ví dụ: Chép công thức tích phân vào vở"></label><p class="muted small" id="nv-chu">Trang tự đếm từ lúc giao và báo tiến độ về cho thầy cô.</p><div><button class="btn primary" id="nv-giao">Giao nhiệm vụ này</button></div></section>' +
      '<section class="stack"><h3>Giao một bài học</h3><div class="row2"><label class="field"><span>Lớp</span><select class="input" id="gb-g">' + App.gradeOptions(g) + '</select></label><label class="field"><span>Môn</span><select class="input" id="gb-s"></select></label></div><label class="field"><span>Bài</span><select class="input" id="gb-b"></select></label><div><button class="btn primary" id="gb-bai">Giao bài học này</button></div></section>' });
    async function tai() {
      $('#gb-s', m.el).innerHTML = App.subjOptions(s, false, g); s = $('#gb-s', m.el).value; var o = $('#gb-b', m.el); o.innerHTML = '<option>Đang tải…</option>';
      try { T = await App.Lessons.load(g, s); } catch (e) { o.innerHTML = '<option>Chưa tải được danh sách bài</option>'; return; }
      o.innerHTML = T.books.map(function (b) { return b.units.map(function (u) { return '<optgroup label="' + esc(u.t) + '">' + u.lessons.map(function (x) { return '<option value="' + esc(x.id) + '">' + esc((x.n ? x.n + '. ' : '') + x.t) + '</option>'; }).join('') + '</optgroup>'; }).join(''); }).join('');
    }
    $('#gb-g', m.el).onchange = function () { g = Number(this.value); tai(); }; $('#gb-s', m.el).onchange = function () { s = this.value; tai(); };
    $('#gb-bai', m.el).onclick = function () { var o = $('#gb-b', m.el); if (!T || !o.value) return; var ten = o.options[o.selectedIndex].text; m.close(); App.moGiao({ loai: 'bai', cho: cho, bai: o.value, ten: ten + ' (' + App.subjShort(s, g) + ' ' + g + ')', mon: s, grade: g }); };
    $('#gb-ngay', m.el).onclick = function () { m.close(); App.go('demoi/' + g); };
    $$('[data-close]', m.el).forEach(function (a) { a.addEventListener('click', function () { m.close(); }); });
    var nk = $('#nv-k', m.el);
    nk.onchange = function () { var k = NV[nk.value], v = nk.value === 'viet'; $('#nv-so', m.el).hidden = v; $('#nv-mon', m.el).hidden = !k[3]; $('#nv-viet', m.el).hidden = !v; $('#nv-n', m.el).value = k[2]; $('#nv-chu', m.el).textContent = v ? 'Học sinh tự bấm "Em đã làm xong". Thầy cô có thể đánh dấu lại ở mục Tiến độ.' : 'Trang tự đếm từ lúc giao và báo tiến độ về cho thầy cô.'; };
    $('#nv-giao', m.el).onclick = function () {
      var k = nk.value, n = k === 'viet' ? 1 : parseInt($('#nv-n', m.el).value, 10) || 0, s2 = NV[k][3] ? $('#nv-s', m.el).value : '', t = $('#nv-t', m.el).value.trim();
      if (k === 'viet' ? !t : n < 1) { U.toast(k === 'viet' ? 'Thầy cô ghi nội dung nhiệm vụ.' : 'Thầy cô nhập số lượng.', 'warn'); return; }
      var v = { k: k, n: n, s: s2 }; m.close(); App.moGiao({ loai: 'nv', nv: v, ten: k === 'viet' ? t : tenNv(v, l.grade), mon: s2, grade: l.grade, cho: cho });
    };
    tai();
  }
  App.chonGiao = chonGiao;

  /* ---------- Thầy cô: các bài đã giao của một lớp ---------- */
  App.baiCuaLop = async function (main, alive, lop) {
    var j = await goi('GET', '/v1/gv/giao?lop=' + ma(lop)); if (!alive()) return; var l = j.lop, si = j.si;
    main.innerHTML = '<div class="page">' + App.dauLop(l, 'bai') + '<div class="toolbar"><p class="muted">' + (j.bai.length ? 'Bấm vào một bài để xem ai đã xong và câu nào cả lớp hay sai.' : 'Chưa giao bài hay nhiệm vụ nào.') + '</p><div class="row-btns"><button class="btn primary" id="gb-moi">' + icon('plus') + 'Giao bài, giao nhiệm vụ</button></div></div>' +
      (j.bai.length ? '<ul class="gb-ds">' + j.bai.map(function (b) { var het = b.han && b.han < Date.now(); return '<li><a class="gb-dong" href="#lophoc/' + esc(l.id) + '/bai/' + esc(b.id) + '"><span class="gb-ic" style="--c:' + (App.SUBJ_COLOR[b.mon] || 'var(--board)') + '">' + icon(bieuTuong(b)) + '</span><span class="gb-chu"><b>' + esc(b.ten) + '</b><small>' + [monLop(b), nhom(b), b.rieng ? 'riêng ' + b.rieng + ' em' : '', b.han ? (het ? 'đã hết hạn' : conLai(b.han).replace(/^C/, 'c').replace(/^H/, 'h')) : 'không hạn'].filter(Boolean).join(', ') + '</small></span><span class="gb-so"><b>' + b.nop + '/' + (b.rieng || si) + '</b><small>đã xong</small></span><span class="gb-so">' + (b.tb === null ? '<b class="muted">–</b>' : '<b class="score ' + U.scoreClass(b.tb) + '">' + U.num(b.tb, 1) + '</b>') + '<small>điểm TB</small></span></a></li>'; }).join('') + '</ul>'
        : '<section class="card"><h2>Giao bài đầu tiên</h2><ol class="sl-buoc"><li>Bấm <b>Giao bài, giao nhiệm vụ</b>: tạo đề, lấy đề mới hôm nay, giao một bài học hoặc một nhiệm vụ như "đúng 30 câu Toán".</li><li>Chọn cả lớp hay vài em, đặt hạn nộp và lời dặn.</li><li>Học sinh thấy ở trang chủ, làm tới đâu tiến độ về đây tới đó.</li></ol></section>') + '</div>';
    $('#gb-moi').onclick = function () { chonGiao(l); };
  };

  /* ---------- Thầy cô: một bài đã giao ---------- */
  App.motBaiGiao = async function (main, alive, lop, id) {
    var j = await goi('GET', '/v1/gv/giao/xem?id=' + ma(id)); if (!alive()) return; var b = j.bai, l = j.lop; U.mon(b.mon); var ten = tenHs, xep = khoaTen;
    if (b.loai === 'nv') return motNhiemVu(main, j);
    var nop = j.hs.filter(function (h) { return h.lan; }), chua = j.hs.filter(function (h) { return !h.lan; }).sort(function (x, y) { return xep(x).localeCompare(xep(y), 'vi'); }), cd = nop.filter(function (h) { return h.diem !== null; });
    nop.sort(function (x, y) { return (y.diem || 0) - (x.diem || 0) || xep(x).localeCompare(xep(y), 'vi'); });
    var tb = cd.length ? cd.reduce(function (a, h) { return a + h.diem; }, 0) / cd.length : null, dat = cd.filter(function (h) { return h.diem >= 5; }).length;
    var cau = j.qs ? j.qs.map(function (q, i) { var a = cd.filter(function (h) { return h.ct && h.ct[i]; }); return { q: q, i: i, n: a.length, dung: a.reduce(function (t, h) { return t + h.ct[i][1]; }, 0), ct: a.map(function (h) { return h.ct[i][0]; }) }; }) : [];
    main.innerHTML = '<div class="page"><section class="tt-dau sl-dau"><div class="sl-ten"><a class="sl-ve" href="#lophoc/' + esc(l.id) + '/bai">' + icon('left') + 'Bài đã giao, ' + esc(tenLop(l.ten)) + '</a><h1>' + esc(b.ten) + '</h1><p class="muted">' + [monLop(b), b.loai === 'bai' ? 'Bài học' : b.so + ' câu' + (b.tg ? ', ' + b.tg + ' phút' : ''), b.rieng ? 'giao riêng ' + b.rieng + ' em' : '', b.han ? 'hạn ' + luc(b.han) : 'không hạn', b.lan ? b.lan + ' lượt' : ''].filter(Boolean).join(', ') + '</p></div><dl class="tt-so sl-so">' + [['Đã nộp', nop.length + '/' + j.hs.length, chua.length ? 'còn ' + chua.length + ' em' : 'đủ cả lớp'], ['Điểm trung bình', tb === null ? '–' : U.num(tb, 1), cd.length ? 'cao nhất ' + U.num(Math.max.apply(0, cd.map(function (h) { return h.diem; })), 1) : ''], ['Từ 5 điểm', dat, cd.length ? Math.round(dat / cd.length * 100) + '% bài nộp' : ''], ['Nộp trễ', nop.filter(function (h) { return h.tre; }).length, 'sau hạn']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd><small>' + x[2] + '</small></div>'; }).join('') + '</dl></section>' +
      '<div class="toolbar"><p class="muted">' + (b.ghi ? 'Lời dặn: ' + esc(b.ghi) : '') + '</p><div class="row-btns">' + (nop.length ? '<button class="btn ghost" id="gx-xls">' + icon('download') + 'Xuất Excel</button>' : '') + '<button class="btn ghost" id="gx-sua">' + icon('edit') + 'Sửa hạn nộp</button><button class="btn ghost danger" id="gx-xoa">' + icon('trash') + 'Xóa bài</button></div></div>' +
      (chua.length ? '<section class="card"><h2>Chưa nộp (' + chua.length + ')</h2><p class="gx-chua">' + chua.map(function (h) { return '<span>' + esc(ten(h)) + '</span>'; }).join('') + '</p></section>' : '') +
      (nop.length ? '<div class="hoc-ba"><div class="table-wrap"><table class="table"><thead><tr><th class="num">STT</th><th>Học sinh</th><th class="num">Điểm</th><th class="num">Câu đúng</th><th class="num p-an">Thời gian</th><th class="num p-an">Lượt</th><th class="p-an">Nộp lúc</th></tr></thead><tbody>' + nop.map(function (h, i) { return '<tr' + (h.ct ? ' data-hs="' + i + '" class="bam"' : '') + '><td class="num">' + (i + 1) + '</td><td><b>' + esc(ten(h)) + '</b>' + (h.tre ? ' <span class="pill amber">Nộp trễ</span>' : '') + '</td><td class="num">' + (h.diem === null ? '<span class="pill green">Đã học</span>' : '<span class="score ' + U.scoreClass(h.diem) + '">' + U.num(h.diem, 2) + '</span>') + '</td><td class="num">' + (h.so ? h.dung + '/' + h.so : '') + '</td><td class="num p-an">' + (h.tg ? U.dur(h.tg) : '') + '</td><td class="num p-an">' + h.lan + '</td><td class="p-an">' + luc(h.at) + '</td></tr>'; }).join('') + '</tbody></table></div></div>' : '') +
      (cau.length && cd.length ? '<section class="card"><h2>Từng câu cả lớp làm thế nào?</h2><p class="muted">Câu sai nhiều nằm trên đầu, thầy cô chữa trước.</p><ol class="gx-cau">' + cau.slice().sort(function (x, y) { return x.dung / (x.n || 1) - y.dung / (y.n || 1); }).map(function (c) { var pt = c.n ? Math.round(c.dung / c.n * 100) : 0; return '<li><details><summary><span class="gx-so">Câu ' + (c.i + 1) + '</span><span class="bar"><i class="' + (pt < 50 ? 'yeu' : '') + '" style="width:' + pt + '%"></i></span><b>' + pt + '%</b></summary><div class="q-text">' + U.fmt(c.q.q) + '</div>' + (c.q.img ? App.figs([c.q.img]) : '') + (c.q.t === 'mc' ? '<ul class="gx-pa">' + c.q.o.map(function (o, k) { var n = c.ct.filter(function (g) { return g === k; }).length; return '<li class="' + (k === c.q.a ? 'dung' : '') + '"><b>' + 'ABCDEF'[k] + '.</b> <span class="t">' + U.fmt(o) + '</span><small>' + n + ' em chọn</small></li>'; }).join('') + '</ul>' : c.q.t === 'tf' ? '<ul class="gx-pa">' + c.q.o.map(function (o, k) { var n = c.ct.filter(function (g) { return g && g[k] === c.q.a[k]; }).length; return '<li><b>' + 'abcd'[k] + ')</b> <span class="t">' + U.fmt(o) + ' (' + (c.q.a[k] ? 'Đúng' : 'Sai') + ')</span><small>' + n + '/' + c.n + ' em đúng</small></li>'; }).join('') + '</ul>' : '<p class="sa-res">Đáp án: <b>' + esc(c.q.a.join(' hoặc ')) + '</b>. ' + traLoiSai(c) + '</p>') + (c.q.e ? '<div class="explain"><b>Lời giải:</b> ' + U.fmt(c.q.e) + '</div>' : '') + '</details></li>'; }).join('') + '</ol></section>' : '') + '</div>';
    function traLoiSai(c) { var D = {}; c.ct.forEach(function (g) { var k = String(g || '').trim(); if (k && !window.Grade.gradeOne(c.q, k).ok) D[k] = (D[k] || 0) + 1; }); var a = Object.keys(D).sort(function (x, y) { return D[y] - D[x]; }).slice(0, 4); return a.length ? 'Trả lời sai hay gặp: ' + a.map(function (k) { return '<b>' + esc(k) + '</b> (' + D[k] + ' em)'; }).join(', ') + '.' : ''; }
    $$('[data-hs]', main).forEach(function (r) { r.onclick = function () { var h = nop[Number(r.getAttribute('data-hs'))], D = {}; j.qs.forEach(function (q, i) { q.id = 'g' + i; D[q.id] = { ok: h.ct[i][1] === 1, pts: 0, given: h.ct[i][0] }; var x = window.Grade.gradeOne(Object.assign({ s: b.mon }, q), h.ct[i][0]); D[q.id].pts = x.pts; }); U.openModal({ title: ten(h) + ', ' + U.num(h.diem, 2) + ' điểm', wide: true, body: App.reviewList(j.qs, D) }); }; });
    var xl = $('#gx-xls'); if (xl) xl.onclick = function () { xuat(j, nop, chua, ten).catch(App.fail); };
    noiSuaXoa(b, l, nop.length);
  };
  function noiSuaXoa(b, l, soNop) {
    $('#gx-xoa').onclick = async function () { if (!(await U.confirmBox('Xóa "' + b.ten + '"' + (soNop ? ' cùng kết quả của ' + soNop + ' em' : '') + '? Không khôi phục được.', 'Xóa', true))) return; try { await goi('POST', '/v1/gv/giao', { viec: 'xoa', id: b.id }); U.toast('Đã xóa.', 'ok'); App.go('lophoc/' + l.id + '/bai'); } catch (e) { App.fail(e); } };
    $('#gx-sua').onclick = function () {
      var d = new Date(b.han || Date.now() + 86400000), m = U.openModal({ title: 'Sửa bài giao', body: '<div class="stack"><label class="field"><span>Tên bài</span><input class="input" id="gs-t" maxlength="160" value="' + esc(b.ten) + '"></label><div class="row2"><label class="field"><span>Hạn nộp</span><input class="input" type="date" id="gs-n" value="' + App.ngayKey(d) + '"></label><label class="field"><span>Giờ</span><input class="input" type="time" id="gs-g" value="' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()) + '"></label></div>' + (b.loai === 'de' ? '<div class="row2"><label class="field"><span>Số lượt làm (0 là không giới hạn)</span><input class="input" id="gs-l" inputmode="numeric" value="' + b.lan + '"></label><label class="field"><span>Học sinh xem lời giải</span><select class="input" id="gs-x"><option value="1">Ngay sau khi nộp</option><option value="0"' + (b.xem ? '' : ' selected') + '>Sau khi hết hạn</option></select></label></div>' : '') + '<label class="field"><span>Lời dặn</span><textarea class="input" id="gs-d" rows="2" maxlength="500">' + esc(b.ghi) + '</textarea></label></div>',
        actions: [{ label: 'Hủy', kind: 'ghost' }, { label: 'Lưu', kind: 'primary', onClick: async function () { var n = $('#gs-n', m.el).value, x = { viec: 'sua', id: b.id, ten: $('#gs-t', m.el).value, ghi: $('#gs-d', m.el).value, han: n ? new Date(n + 'T' + ($('#gs-g', m.el).value || '23:59') + ':00').getTime() : 0 }; if (b.loai === 'de') { x.lan = parseInt($('#gs-l', m.el).value, 10) || 0; x.xem = $('#gs-x', m.el).value === '1'; } await goi('POST', '/v1/gv/giao', x); U.toast('Đã lưu.', 'ok'); App.rerender(); } }] });
    };
  }
  /* Một nhiệm vụ: tiến độ từng em, thầy cô đánh dấu tay được */
  function motNhiemVu(main, j) {
    var b = j.bai, l = j.lop, n = b.nv.n, ds = j.hs.sort(function (x, y) { return (y.lan - x.lan) || ((y.dung || 0) - (x.dung || 0)) || xepTen(x, y); }), xg = ds.filter(function (h) { return h.lan; }).length, dang = ds.filter(function (h) { return !h.lan && h.dung; }).length;
    main.innerHTML = '<div class="page"><section class="tt-dau sl-dau"><div class="sl-ten"><a class="sl-ve" href="#lophoc/' + esc(l.id) + '/bai">' + icon('left') + 'Bài và nhiệm vụ, ' + esc(tenLop(l.ten)) + '</a><h1>' + esc(b.ten) + '</h1><p class="muted">' + ['Nhiệm vụ', b.rieng ? 'giao riêng ' + b.rieng + ' em' : 'cả lớp', b.han ? 'hạn ' + luc(b.han) : 'không hạn'].join(', ') + '</p></div><dl class="tt-so sl-so">' + [['Đã xong', xg + '/' + ds.length, ds.length ? Math.round(xg / ds.length * 100) + '%' : ''], ['Đang làm', dang, 'đã bắt đầu'], ['Chưa bắt đầu', ds.length - xg - dang, 'cần nhắc']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd><small>' + x[2] + '</small></div>'; }).join('') + '</dl></section>' +
      '<div class="toolbar"><p class="muted">' + (b.ghi ? 'Lời dặn: ' + esc(b.ghi) : b.nv.k === 'viet' ? 'Học sinh tự bấm "Em đã làm xong". Thầy cô đánh dấu lại ở cột cuối.' : 'Trang tự đếm từ bài các em làm sau khi giao.') + '</p><div class="row-btns"><button class="btn ghost" id="gx-sua">' + icon('edit') + 'Sửa hạn</button><button class="btn ghost danger" id="gx-xoa">' + icon('trash') + 'Xóa nhiệm vụ</button></div></div>' +
      (ds.length ? '<div class="hoc-ba"><div class="table-wrap"><table class="table"><thead><tr><th class="num">STT</th><th>Học sinh</th><th>Tiến độ</th><th class="p-an">Cập nhật</th><th>Đánh dấu</th></tr></thead><tbody>' + ds.map(function (h, i) { var co = h.lan ? n : h.dung || 0, pt = Math.round(co / n * 100); return '<tr><td class="num">' + (i + 1) + '</td><td><b>' + esc(tenHs(h)) + '</b>' + (h.tre ? ' <span class="pill amber">Trễ hạn</span>' : '') + '</td><td><span class="nv-td"><span class="bar"><i style="width:' + pt + '%"></i></span><b>' + (n > 1 ? co + '/' + n : h.lan ? 'Xong' : 'Chưa') + '</b></span></td><td class="p-an">' + (h.at ? luc(h.at) : '') + '</td><td><button class="btn sm ghost" data-dd="' + esc(h.id) + '" data-x="' + (h.lan ? 0 : 1) + '">' + (h.lan ? 'Bỏ đánh dấu' : icon('check') + 'Đã xong') + '</button></td></tr>'; }).join('') + '</tbody></table></div></div>' : '<div class="empty">Lớp chưa có học sinh.</div>') + '</div>';
    $$('[data-dd]', main).forEach(function (x) { x.onclick = async function () { x.disabled = true; try { await goi('POST', '/v1/gv/giao', { viec: 'danh-dau', id: b.id, hs: x.getAttribute('data-dd'), xong: x.getAttribute('data-x') === '1' }); App.rerender(); } catch (e) { x.disabled = false; App.fail(e); } }; });
    noiSuaXoa(b, l, xg);
  }

  /* ---------- Bảng tiến độ: mỗi em một dòng, mỗi bài một cột ---------- */
  function o(b, n) {
    if (!n) return b.han && b.han < Date.now() ? ['tre', 'Trễ', 'Quá hạn, chưa làm'] : ['', '–', 'Chưa làm'];
    if (b.loai === 'nv' && !n[2] && !n[4]) return b.han && b.han < Date.now() ? ['tre', 'Trễ', 'Quá hạn, chưa làm'] : ['', '–', 'Chưa làm'];
    if (b.loai === 'nv') return n[2] ? ['xong', '✓', 'Đã xong nhiệm vụ'] : [b.han && b.han < Date.now() ? 'tre' : 'dang', n[4] + '/' + n[5], 'Đang làm'];
    if (n[3] === null) return ['xong', '✓', 'Đã học xong']; return [n[3] >= 8 ? 'xong' : n[3] >= 5 ? 'dat' : 'yeu', U.num(n[3], 1), 'Đã nộp ' + luc(n[7]) + (n[6] ? ', nộp trễ' : '')];
  }
  App.tienDoLop = async function (main, alive, lop) {
    var j = await goi('GET', '/v1/gv/tien-do?lop=' + ma(lop)); if (!alive()) return; var l = j.lop, F = App.S.tdo || (App.S.tdo = { xep: 'ten' }), N = {};
    j.nop.forEach(function (n) { N[n[0] + n[1]] = n; });
    var bai = j.bai.slice(0, 12), hs = j.hs.map(function (h) {
      var duoc = j.bai.filter(function (b) { return !b.cho || b.cho.indexOf(h.id) >= 0; }), xg = duoc.filter(function (b) { var n = N[b.id + h.id]; return n && n[2]; }).length, tre = duoc.filter(function (b) { var n = N[b.id + h.id]; return b.han && b.han < Date.now() && !(n && n[2]); }).length;
      return { h: h, n: duoc.length, xong: xg, tre: tre, pt: duoc.length ? xg / duoc.length : null };
    });
    hs.sort(F.xep === 'ten' ? function (a, b) { return xepTen(a.h, b.h); } : function (a, b) { return (a.pt === null) - (b.pt === null) || a.pt - b.pt || b.tre - a.tre || xepTen(a.h, b.h); });
    var tong = hs.reduce(function (a, x) { return a + x.n; }, 0), xgT = hs.reduce(function (a, x) { return a + x.xong; }, 0), canNhac = hs.filter(function (x) { return x.tre; }).length;
    main.innerHTML = '<div class="page">' + App.dauLop(l, 'tiendo') + (j.bai.length && hs.length ?
      '<dl class="tt-so td-so">' + [['Hoàn thành', (tong ? Math.round(xgT / tong * 100) : 0) + '%', xgT + '/' + tong + ' lượt giao'], ['Xong hết', hs.filter(function (x) { return x.n && x.xong === x.n; }).length, 'học sinh'], ['Có bài trễ hạn', canNhac, canNhac ? 'em cần nhắc' : 'không em nào']].map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd><small>' + x[2] + '</small></div>'; }).join('') + '</dl>' +
      '<div class="toolbar"><div class="seg" role="group" aria-label="Sắp xếp"><button class="seg-btn ' + (F.xep === 'ten' ? 'on' : '') + '" data-xt="ten">Theo tên</button><button class="seg-btn ' + (F.xep === 'ten' ? '' : 'on') + '" data-xt="cham">Chậm nhất trước</button></div><div class="row-btns"><button class="btn primary" id="td-moi">' + icon('plus') + 'Giao thêm</button><button class="btn ghost" id="td-xls">' + icon('download') + 'Xuất Excel</button></div></div>' +
      '<div class="hoc-ba"><div class="table-wrap td-cuon"><table class="table td-bang"><thead><tr><th class="td-ten">Học sinh</th><th>Hoàn thành</th>' + bai.map(function (b) { return '<th class="td-cot"><a href="#lophoc/' + esc(l.id) + '/bai/' + esc(b.id) + '" title="' + esc(b.ten) + '">' + icon(bieuTuong(b)) + '<span>' + esc(b.ten) + '</span></a><small>' + (b.han ? U.dt(b.han).slice(0, 5) : '') + '</small></th>'; }).join('') + '</tr></thead><tbody>' +
      hs.map(function (x) { return '<tr><th scope="row" class="td-ten"><a href="#lophoc/' + esc(l.id) + '/' + esc(x.h.id) + '">' + esc(tenHs(x.h)) + '</a>' + (x.tre ? '<small class="gap">' + x.tre + ' bài trễ</small>' : '') + '</th><td><span class="nv-td"><span class="bar"><i style="width:' + Math.round((x.pt || 0) * 100) + '%"></i></span><b>' + (x.n ? x.xong + '/' + x.n : '–') + '</b></span></td>' + bai.map(function (b) { if (b.cho && b.cho.indexOf(x.h.id) < 0) return '<td class="td-o"></td>'; var k = o(b, N[b.id + x.h.id]); return '<td class="td-o"><span class="td-v ' + k[0] + '" title="' + esc(k[2]) + '">' + k[1] + '</span></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>' +
      '<p class="muted small td-chu"><span class="td-v xong">8,5</span> tốt hoặc đã xong <span class="td-v dat">6,0</span> đạt <span class="td-v yeu">3,5</span> dưới 5 <span class="td-v dang">8/20</span> đang làm <span class="td-v tre">Trễ</span> quá hạn chưa xong' + (j.bai.length > 12 ? '. Bảng hiện 12 bài gần nhất, tệp Excel có đủ ' + j.bai.length + ' bài.' : '') + '</p>'
      : '<section class="card"><h2>' + (hs.length ? 'Chưa có gì để theo dõi' : 'Lớp chưa có học sinh') + '</h2><p>' + (hs.length ? 'Giao một bài hoặc một nhiệm vụ, tiến độ của từng em sẽ hiện ở đây.' : 'Thêm học sinh ở mục Sổ lớp trước nhé.') + '</p><div>' + (hs.length ? '<button class="btn primary" id="td-moi">' + icon('plus') + 'Giao bài, giao nhiệm vụ</button>' : '<a class="btn primary" href="#lophoc/' + esc(l.id) + '">Mở sổ lớp</a>') + '</div></section>') + '</div>';
    var nm = $('#td-moi'); if (nm) nm.onclick = function () { chonGiao(l); };
    $$('[data-xt]', main).forEach(function (x) { x.onclick = function () { F.xep = x.getAttribute('data-xt'); App.rerender(); }; });
    var xl = $('#td-xls'); if (xl) xl.onclick = async function () {
      var hang = [['STT', 'Học sinh', 'Tên đăng nhập', 'Đã xong', 'Được giao', 'Trễ hạn'].concat(j.bai.map(function (b) { return b.ten; }))].concat(hs.map(function (x, i) { return [i + 1, tenHs(x.h), x.h.username, x.xong, x.n, x.tre].concat(j.bai.map(function (b) { if (b.cho && b.cho.indexOf(x.h.id) < 0) return ''; var n = N[b.id + x.h.id]; return !n ? (b.han && b.han < Date.now() ? 'Trễ' : 'Chưa') : b.loai === 'nv' ? (n[2] ? 'Xong' : n[4] + '/' + n[5]) : n[3] === null ? 'Đã học' : n[3]; })); }));
      try { await window.VP.luu('tien-do-' + App.De.tenTep(l.ten) + '-' + App.ngayKey(Date.now()) + '.xlsx', await window.VP.xlsx([{ ten: 'Tiến độ', hang: hang, rong: [6, 26, 18, 9, 9, 9].concat(j.bai.map(function () { return 18; })) }])); } catch (e) { App.fail(e); }
    };
  };
  /* Trang của một học sinh: các bài đã giao cho em đó */
  App.baiCuaHs = async function (el, lop, id) {
    var j; try { j = await goi('GET', '/v1/gv/tien-do?lop=' + ma(lop)); } catch (e) { return; } if (!el.isConnected) return;
    var N = {}; j.nop.forEach(function (n) { if (n[1] === id) N[n[0]] = n; }); var ds = j.bai.filter(function (b) { return !b.cho || b.cho.indexOf(id) >= 0; }), xg = ds.filter(function (b) { return N[b.id] && N[b.id][2]; }).length;
    el.innerHTML = '<div class="card-head"><h2>Bài và nhiệm vụ được giao</h2><span class="muted small">' + (ds.length ? 'xong ' + xg + '/' + ds.length : '') + '</span></div>' + (ds.length ? '<ul class="gb-ds nho">' + ds.slice(0, 12).map(function (b) { var k = o(b, N[b.id]); return '<li><a class="gb-dong" href="#lophoc/' + esc(lop) + '/bai/' + esc(b.id) + '"><span class="gb-ic" style="--c:' + (App.SUBJ_COLOR[b.mon] || 'var(--board)') + '">' + icon(bieuTuong(b)) + '</span><span class="gb-chu"><b>' + esc(b.ten) + '</b><small>' + (b.han ? 'hạn ' + luc(b.han) : 'không hạn') + '</small></span><span class="td-v ' + k[0] + '" title="' + esc(k[2]) + '">' + k[1] + '</span></a></li>'; }).join('') + '</ul>' : '<p class="muted">Chưa giao bài nào cho em này.</p>') + '<div><button class="btn sm ghost" id="hs-giao">' + icon('plus') + 'Giao riêng cho em này</button></div>';
    $('#hs-giao', el).onclick = function () { chonGiao(j.lop, [id]); };
  };
  async function xuat(j, nop, chua, ten) {
    var b = j.bai, dau = ['STT', 'Học sinh', 'Tên đăng nhập', 'Điểm', 'Câu đúng', 'Số câu', 'Lượt làm', 'Nộp lúc', 'Ghi chú'].concat((j.qs || []).map(function (q, i) { return 'Câu ' + (i + 1); }));
    var rows = nop.concat(chua).map(function (h, i) { return [i + 1, ten(h), h.username, h.lan ? h.diem : '', h.lan ? h.dung : '', h.lan ? h.so : '', h.lan, h.at ? luc(h.at) : '', h.lan ? (h.tre ? 'Nộp trễ' : '') : 'Chưa nộp'].concat((j.qs || []).map(function (q, k) { return h.ct && h.ct[k] ? h.ct[k][1] : ''; })); });
    await window.VP.luu('bai-giao-' + App.De.tenTep(b.ten) + '.xlsx', await window.VP.xlsx([{ ten: 'Bài giao', hang: [dau].concat(rows), rong: [6, 26, 18, 8, 9, 8, 9, 17, 11].concat((j.qs || []).map(function () { return 7; })) }]));
  }

  /* ---------- Học sinh: danh sách bài được giao ---------- */
  App.baiGiao = async function (moi) { if (moi || !App._giao || App._giao.u !== App.user.id || Date.now() - App._giao.luc > 120000) App._giao = { u: App.user.id, luc: Date.now(), bai: (await goi('GET', '/v1/bai-giao')).bai }; return App._giao.bai; };
  function xong(b) { return b.da > 0; }
  function het(b) { return b.lan && b.da >= b.lan; }
  function dongHs(b) {
    var tre = b.han && b.han < Date.now(), nut = b.loai === 'nv' ? (xong(b) ? '<span class="pill green">Xong</span>' : b.nv.n === 1 ? '<span class="btn sm primary">Xem</span>' : '<span class="nv-td"><span class="bar"><i style="width:' + Math.round((b.dung || 0) / b.nv.n * 100) + '%"></i></span><b>' + (b.dung || 0) + '/' + b.nv.n + '</b></span>') : xong(b) ? (b.diem === null ? '<span class="pill green">Đã học</span>' : '<span class="score ' + U.scoreClass(b.diem) + '">' + U.num(b.diem, 1) + '</span>') : '<span class="btn sm primary">' + (b.loai === 'bai' ? 'Vào học' : 'Làm bài') + '</span>';
    return '<li><a class="gb-dong" href="#baigiao/' + esc(b.id) + '"><span class="gb-ic" style="--c:' + (App.SUBJ_COLOR[b.mon] || 'var(--board)') + '">' + icon(xong(b) ? 'check' : bieuTuong(b)) + '</span><span class="gb-chu"><b>' + esc(b.ten) + '</b><small>' + esc(tenLop(b.lop)) + (xong(b) ? (b.loai === 'nv' ? ', xong ' : ', nộp ') + luc(b.nop) : b.han ? ', <span class="' + (tre || b.han - Date.now() < 86400000 ? 'gap' : '') + '">' + conLai(b.han).replace(/^C/, 'c').replace(/^H/, 'h').replace(/^Đ/, 'đ') + '</span>' : '') + '</small></span>' + nut + '</a></li>';
  }
  App.oBaiGiao = async function (el) {
    var ds = await App.demNv(); if (!el.isConnected) return; var can = ds.filter(function (b) { return !xong(b) && (!b.han || b.han > Date.now() - 7 * 86400000); }).sort(function (a, b) { return (a.han || 9e15) - (b.han || 9e15); });
    if (!ds.length) return;
    el.insertAdjacentHTML('beforeend', '<section class="card gb-nha"><div class="card-head"><h2>Thầy cô giao</h2><a class="linkish" href="#baigiao">' + (can.length > 3 ? 'Còn ' + can.length + ' việc' : 'Xem tất cả') + '</a></div>' + (can.length ? '<ul class="gb-ds">' + can.slice(0, 3).map(dongHs).join('') + '</ul>' : '<p class="muted">Em đã làm xong hết. Giỏi lắm!</p>') + '</section>');
  };
  App.views.baigiao = async function (main, alive) {
    if (App.isGuest() || App.store.mode !== 'cloud') { App.S.sauVao = 'baigiao' + (App.routeArg ? '/' + App.routeArg : ''); App.showAuth('login', 'hs'); return; }
    if (App.user.gv) { App.go('lophoc'); return; }
    var ds = await App.demNv(true); if (!alive()) return; var id = App.routeArg;
    if (!id) {
      var can = ds.filter(function (b) { return !xong(b); }).sort(function (a, b) { return (a.han || 9e15) - (b.han || 9e15); }), da = ds.filter(xong);
      main.innerHTML = '<div class="page narrow"><header class="page-head"><div><h1>Thầy cô giao cho em</h1><p class="muted">' + (ds.length ? 'Bài tập, bài học và nhiệm vụ của lớp. Làm tới đâu, thầy cô thấy tới đó.' : 'Chưa có bài nào. Em cần vào lớp của thầy cô thì mới nhận được bài.') + '</p></div></header>' + (ds.length ? (can.length ? '<section class="card"><h2>Cần làm (' + can.length + ')</h2><ul class="gb-ds">' + can.map(dongHs).join('') + '</ul></section>' : '') + (da.length ? '<section class="card"><h2>Đã xong (' + da.length + ')</h2><ul class="gb-ds">' + da.map(dongHs).join('') + '</ul></section>' : '') : '<div class="row-btns"><a class="btn primary" href="#thamgia">Vào lớp bằng mã</a></div>') + '</div>'; return;
    }
    var b = ds.find(function (x) { return x.id === id; });
    if (!b) { main.innerHTML = '<div class="page narrow"><section class="card"><h1>Không thấy bài này</h1><p>Bài đã bị xóa, hoặc em chưa ở trong lớp được giao.</p><p><a class="btn primary" href="#baigiao">Xem các bài khác</a></p></section></div>'; return; }
    if (b.loai === 'nv') return trangNv(main, b);
    main.innerHTML = '<div class="page narrow"><section class="bang"><div class="bang-mat"><p class="bang-ngay">' + esc(tenLop(b.lop)) + (b.han ? ', ' + conLai(b.han).replace(/^C/, 'c').replace(/^H/, 'h').replace(/^Đ/, 'đ') : '') + '</p>' + (b.mon ? '<p class="bang-mon">' + esc(monLop(b)) + '</p>' : '') + '<h1 class="bang-bai">' + esc(b.ten) + '</h1><p class="bang-loi">' + (b.loai === 'bai' ? 'Bài học' : b.so + ' câu' + (b.tg ? ', ' + b.tg + ' phút' : ', không giới hạn thời gian')) + '</p></div><div class="bang-mang" aria-hidden="true"><i class="phan trang"></i><i class="phan vang"></i><i class="phan hong"></i><i class="khan"></i></div></section>' +
      '<section class="card">' + (b.ghi ? '<p><b>Thầy cô dặn:</b> ' + esc(b.ghi) + '</p>' : '') + (xong(b) ? '<p>Em đã nộp ' + b.da + ' lượt' + (b.diem === null ? '.' : ', điểm cao nhất <b class="score ' + U.scoreClass(b.diem) + '">' + U.num(b.diem, 2) + '</b>.') + '</p>' : '') +
      (b.loai === 'bai' ? '<p class="muted">Đọc bài, làm câu luyện tập rồi bấm "Đánh dấu đã học". Thầy cô sẽ thấy em học xong.</p>' : '<p class="muted">' + (b.lan ? 'Được làm ' + b.lan + ' lượt, lấy điểm cao nhất.' : 'Làm lại được nhiều lần, lấy điểm cao nhất.') + (b.xem ? ' Nộp xong xem lời giải ngay.' : ' Lời giải mở sau khi hết hạn.') + '</p>') +
      '<div class="row-btns">' + (b.loai === 'bai' ? '<a class="btn primary lg" href="#bai/' + esc(b.de) + '">' + icon('book') + (xong(b) ? 'Xem lại bài học' : 'Vào bài học') + '</a>' : '<button class="btn primary lg" id="bg-lam"' + (het(b) ? ' disabled' : '') + '>' + icon('play') + (het(b) ? 'Đã hết lượt làm' : xong(b) ? 'Làm lại' : 'Bắt đầu làm bài') + '</button>') + '</div></section></div>';
    var n = $('#bg-lam'); if (n) n.onclick = async function () { n.disabled = true; try { var d = await goi('GET', '/v1/bai-giao/de?id=' + ma(b.id)); App.startRun({ mode: 'giao', giaoId: b.id, title: d.ten, qs: d.qs, limit: d.tg * 60, g: d.grade, s: d.mon }); } catch (e) { n.disabled = false; App.fail(e); } };
  };
  /* ---------- Học sinh: nhiệm vụ ---------- */
  function lamGi(v, g) {
    var m = v.s ? { goi: 'learn', lam: function () { App.S.learn = { grade: App.user.grade || g, subj: v.s, book: 0 }; } } : { goi: 'learn' };
    return { cau: [['Làm bài luyện tập', 'quiz', function () { if (v.s) App.S.quizSetup = Object.assign({ b: '', n: 20, types: { mc: true, tf: true, sa: true }, limit: 0 }, { g: App.user.grade || g, s: v.s }); }], ['Đề mới hôm nay', 'demoi']], hoc: [['Mở Học liệu', 'learn', m.lam]], tam: [['Làm bài luyện tập', 'quiz', function () { if (v.s) App.S.quizSetup = Object.assign({ b: '', n: 10, types: { mc: true, tf: true, sa: true }, limit: 0 }, { g: App.user.grade || g, s: v.s }); }]], ngay: [['Vào học', 'home']], phan: [['Làm đề mới hôm nay', 'demoi'], ['Chơi trò chơi', 'trochoi']], choi: [['Mở Trò chơi', 'trochoi']], viet: [] }[v.k];
  }
  function trangNv(main, b) {
    var v = b.nv, co = xong(b) ? v.n : b.dung || 0, viec = lamGi(v, b.grade);
    main.innerHTML = '<div class="page narrow"><section class="bang"><div class="bang-mat"><p class="bang-ngay">' + esc(tenLop(b.lop)) + (b.han ? ', ' + conLai(b.han).replace(/^C/, 'c').replace(/^H/, 'h').replace(/^Đ/, 'đ') : '') + '</p><p class="bang-mon">Nhiệm vụ</p><h1 class="bang-bai">' + esc(b.ten) + '</h1><p class="bang-loi">' + (xong(b) ? 'Em đã hoàn thành!' : v.n > 1 ? 'Được ' + co + '/' + v.n + ' ' + NV[v.k][1] : 'Làm xong nhớ báo thầy cô nhé') + '</p></div><div class="bang-mang" aria-hidden="true"><i class="phan trang"></i><i class="phan vang"></i><i class="phan hong"></i><i class="khan"></i></div></section>' +
      '<section class="card">' + (b.ghi ? '<p><b>Thầy cô dặn:</b> ' + esc(b.ghi) + '</p>' : '') + (v.n > 1 ? '<span class="bar cao"><i style="width:' + Math.round(co / v.n * 100) + '%"></i></span><p class="muted">Trang tự đếm từ lúc thầy cô giao (' + luc(b.at) + ') và báo cho thầy cô.</p>' : '') +
      '<div class="row-btns">' + (v.k === 'viet' ? (xong(b) ? '' : '<button class="btn primary lg" id="nv-xong">' + icon('check') + 'Em đã làm xong</button>') : viec.map(function (x, i) { return '<button class="btn ' + (i ? 'ghost' : 'primary') + ' lg" data-lam="' + i + '">' + x[0] + '</button>'; }).join('')) + '<a class="btn ghost lg" href="#baigiao">Xem việc khác</a></div></section></div>';
    $$('[data-lam]', main).forEach(function (x) { x.onclick = function () { var y = viec[Number(x.getAttribute('data-lam'))]; if (y[2]) y[2](); App.go(y[1]); }; });
    var n = $('#nv-xong'); if (n) n.onclick = async function () { n.disabled = true; try { await goi('POST', '/v1/bai-giao/tien-do', { id: b.id, co: 1 }); App._giao = null; U.toast('Đã báo thầy cô: em làm xong.', 'ok'); App.rerender(); } catch (e) { n.disabled = false; App.fail(e); } };
  }
  /* Đếm nhiệm vụ từ bài đã làm trên máy, chỗ nào tăng thì báo lên máy chủ */
  App.demNv = async function (moi) {
    var ds = await App.baiGiao(moi), hoc = ds.filter(function (b) { return b.loai === 'bai' && !xong(b) && App.isLessonDone(b.de); }), nv = ds.filter(function (b) { return b.loai === 'nv' && !xong(b) && b.nv.k !== 'viet'; });
    for (var h = 0; h < hoc.length; h++) { try { await goi('POST', '/v1/bai-giao/nop', { id: hoc[h].id }); hoc[h].da = 1; hoc[h].nop = Date.now(); } catch (e) { /* lần sau báo lại */ } }
    if (!nv.length) return ds;
    var x = await App.layThanhTich();
    for (var i = 0; i < nv.length; i++) {
      var b = nv[i], v = b.nv, tu = b.at, R = x.res.filter(function (r) { return Date.parse(r.at) >= tu && (!v.s || r.s === v.s); }), P = x.prog.filter(function (p) { return Date.parse(p.at) >= tu; }), co = 0;
      if (v.k === 'cau') R.forEach(function (r) { if (r.kind !== 'game') co += r.correct || 0; });
      else if (v.k === 'hoc') co = P.filter(function (p) { return new RegExp('^L:\\d+-' + (v.s || '[a-z]+') + '-').test(p.key || ''); }).length;
      else if (v.k === 'tam') co = R.filter(function (r) { return r.kind !== 'game' && (r.count || 0) >= 5 && (r.score || 0) >= 8; }).length;
      else if (v.k === 'choi') co = R.filter(function (r) { return r.kind === 'game'; }).length;
      else if (v.k === 'phan') co = R.reduce(function (a, r) { return a + App.phanBai(r); }, 0) + P.reduce(function (a, p) { return a + App.phanHoc(p); }, 0);
      else if (v.k === 'ngay') { var D = {}; R.concat(P).forEach(function (r) { D[App.ngayKey(r.at)] = 1; }); co = Object.keys(D).length; }
      co = Math.min(co, v.n);
      if (co > (b.dung || 0)) { try { var t = await goi('POST', '/v1/bai-giao/tien-do', { id: b.id, co: co }); b.dung = t.co; if (t.xong) { b.da = 1; b.nop = Date.now(); U.toast('Hoàn thành nhiệm vụ: ' + b.ten, 'ok'); } } catch (e) { /* mất mạng: lần sau báo lại */ } }
    }
    return ds;
  };
  var henNv = null;
  document.addEventListener('bx:hoc', function () { if (!App.store || App.store.mode !== 'cloud' || (App.user && App.user.gv)) return; clearTimeout(henNv); henNv = setTimeout(function () { App.demNv().catch(function () { /* mất mạng */ }); }, 2500); });

  /* Nộp bài giao: máy chủ chấm, kết quả cũng ghi vào thành tích của em */
  App.nopGiao = async function (R, giay) {
    var j = await goi('POST', '/v1/bai-giao/nop', { id: R.giaoId, ans: R.ans, tg: giay }); App._giao = null;
    var qs = R.qs.map(function (q, i) { return j.qs ? j.qs[i] : q; }), ct = j.ct.map(function (x, i) { var q = R.qs[i], max = window.Grade.maxPoints(Object.assign({}, q, { s: R.s })); return { qid: q.id, ok: x.ok, pts: Math.round(x.d * max * 100) / 100, given: x.g }; }), duoc = ct.reduce(function (a, d) { return a + d.pts; }, 0);
    var row = { kind: 'practice', title: R.title, g: R.g, s: R.s, score: j.diem, correct: j.dung, count: j.so, earned: Math.round(duoc * 100) / 100, total: R.qs.reduce(function (a, q) { return a + window.Grade.maxPoints(Object.assign({}, q, { s: R.s })); }, 0), duration: giay, detail: ct, giao: R.giaoId };
    try { row = await App.store.create('results', row); } catch (e) { /* điểm đã nộp cho thầy cô, chỉ thiếu bản lưu trên máy */ }
    U.toast(j.tre ? 'Đã nộp cho thầy cô (sau hạn).' : 'Đã nộp cho thầy cô.', 'ok');
    return { row: row, qs: qs, coGiai: !!j.qs };
  };
  /* Bài học được giao: em đánh dấu đã học thì tự báo cho thầy cô */
  document.addEventListener('bx:hoc', function (e) {
    var k = e.detail && e.detail.col === 'progress' && String(e.detail.row.key || '').match(/^L:(.+)$/);
    if (!k || !App.store || App.store.mode !== 'cloud' || (App.user && App.user.gv)) return;
    App.baiGiao().then(function (ds) { ds.filter(function (b) { return b.loai === 'bai' && b.de === k[1] && !xong(b); }).forEach(function (b) { goi('POST', '/v1/bai-giao/nop', { id: b.id }).then(function () { App._giao = null; U.toast('Đã báo thầy cô: em học xong bài này.', 'ok'); }).catch(function () { /* thử lại khi mở lại bài */ }); }); }).catch(function () { /* mất mạng */ });
  });
})();
