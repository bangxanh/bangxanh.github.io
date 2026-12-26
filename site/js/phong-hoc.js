/* Bảng Xanh – Phòng học của lớp.
   Phòng làm đề: thầy cô soạn đề từ các bài học, đặt giờ, bấm bắt đầu; cả lớp cùng làm, hết giờ tự nộp; thầy cô xem trực tiếp ai làm tới đâu.
   Phòng giải trí: thầy cô chọn trò chơi, học sinh vào thi đấu với nhau. Phòng làm đề tính điểm học tập, phòng giải trí tính điểm giải trí.
   Đường dẫn: #lophoc/<lớp>/phong, /phong/moi-de, /phong/moi-choi, /phong/<mã phòng>[/quiz]. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, ON = App.Online, G = App.GB, TT = ['Chờ bắt đầu', 'Đang diễn ra', 'Đã kết thúc'], DE = null;
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function ma(x) { return encodeURIComponent(x); }
  function mon(p) { return p.mon ? App.subjShort(p.mon, p.grade || 6) + (p.grade ? ' ' + p.grade : '') : p.grade ? 'Lớp ' + p.grade : ''; }
  function noi(id, xem, nhan) { return new ON.Phong(async function () { return '/v1/phong/vao?ve=' + (await goi('POST', '/v1/phong/ve', { id: id })).ve; }, '', xem, nhan); }
  function gio(ms) { var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + U.pad(s % 60); }
  function moTa(p) { return p.loai === 'de' ? [mon(p), p.so + ' câu', p.phut + ' phút'].filter(Boolean).join(', ') : [App.tenTro(p.tro), mon(p)].filter(Boolean).join(', '); }

  /* ---------- Danh sách phòng ---------- */
  function the(l, p) { return '<a class="phl-the ' + (p.tt === 1 ? 'dang' : '') + '" href="#lophoc/' + esc(l.id) + '/phong/' + esc(p.id) + '"><span class="phl-ic ' + p.loai + '">' + icon(p.loai === 'de' ? 'exam' : 'game') + '</span><span class="phl-chu"><b>' + esc(p.ten) + '</b><small>' + esc(moTa(p)) + '</small></span><span class="phl-tt"><i></i>' + TT[p.tt] + '</span><span class="btn primary">Vào phòng</span></a>'; }
  function cu(l, p, thay) {
    var phu = p.loai === 'de' ? (thay ? (p.nop || 0) + ' em nộp' + (p.tb !== null && p.tb !== undefined ? ', trung bình ' + U.num(p.tb, 1) : '') : p.da ? '' : 'em không tham gia') : p.kq && p.kq.length ? 'nhất: ' + p.kq[p.kq.length - 1].filter(function (x) { return x[3] === 1; }).map(function (x) { return x[0]; }).slice(0, 3).join(', ') : 'chưa đấu ván nào';
    return '<li><a class="gb-dong" href="#lophoc/' + esc(l.id) + '/phong/' + esc(p.id) + '"><span class="gb-ic" style="--c:' + (p.loai === 'de' ? 'var(--board)' : '#b5522d') + '">' + icon(p.loai === 'de' ? 'exam' : 'game') + '</span><span class="gb-chu"><b>' + esc(p.ten) + '</b><small>' + esc([moTa(p), G.luc(p.at), phu].filter(Boolean).join(', ')) + '</small></span>' + (p.da && p.diem !== null && !thay ? '<span class="score ' + U.scoreClass(p.diem) + '">' + U.num(p.diem, 1) + '</span>' : '') + '</a></li>';
  }
  function dsPhong(l, j) {
    var mo = j.phong.filter(function (p) { return p.tt < 2; }), xong = j.phong.filter(function (p) { return p.tt === 2; });
    return (mo.length ? '<section class="phl-mo">' + mo.map(function (p) { return the(l, p); }).join('') + '</section>' : '') + (xong.length ? '<section class="card"><h2>Phòng đã kết thúc</h2><ul class="gb-ds">' + xong.map(function (p) { return cu(l, p, j.thay); }).join('') + '</ul></section>' : '');
  }
  /* Hai cửa phòng của thầy cô: có ở trang lớp và ở thẻ Phòng học */
  App.cuaPhong = function (lop) {
    return '<div class="phl-moi"><a href="#lophoc/' + esc(lop) + '/phong/moi-de" class="phl-nut de">' + icon('exam') + '<span><b>Mở phòng làm đề</b><small>Chọn bài học, số câu, thời gian. Cả lớp làm cùng lúc, hết giờ tự nộp, thầy cô xem trực tiếp.</small></span></a><a href="#lophoc/' + esc(lop) + '/phong/moi-choi" class="phl-nut choi">' + icon('game') + '<span><b>Mở phòng giải trí</b><small>Chọn một trò chơi theo môn. Học sinh vào thi đấu với nhau, có bảng xếp hạng.</small></span></a></div>';
  };
  App.phongMoGv = async function (el, l) { var j = await goi('GET', '/v1/phong?lop=' + ma(l.id)), mo = j.phong.filter(function (p) { return p.tt < 2; }); if (el && el.isConnected && mo.length) el.insertAdjacentHTML('afterbegin', '<section class="phl-mo">' + mo.map(function (p) { return the(l, p); }).join('') + '</section>'); };
  /* Học sinh: hai cửa phòng của lớp, cửa nào đang mở thì vào được */
  function cuaHs(l, j) {
    function co(k) { return j.phong.some(function (p) { return p.tt < 2 && p.loai === k; }); }
    return '<section class="phl-mo">' + (!co('de') && co('choi') ? ['choi', 'de'] : ['de', 'choi']).map(function (k) {
      var mo = j.phong.filter(function (p) { return p.tt < 2 && p.loai === k; }); if (mo.length) return mo.map(function (p) { return the(l, p); }).join('');
      return '<div class="phl-the dong"><span class="phl-ic ' + k + '">' + icon(k === 'de' ? 'exam' : 'game') + '</span><span class="phl-chu"><b>' + (k === 'de' ? 'Phòng làm đề' : 'Phòng giải trí') + '</b><small>' + (k === 'de' ? 'Thầy cô mở phòng thì cả lớp cùng làm đề, có tính giờ.' : 'Thầy cô mở phòng thì cả lớp thi đấu trò chơi với nhau.') + '</small></span><span class="phl-tt">Chưa mở</span></div>';
    }).join('') + '</section>';
  }
  App.oPhongMo = async function (el, l) { var j = await goi('GET', '/v1/phong?lop=' + ma(l.id)); if (el && el.isConnected) el.innerHTML = cuaHs(l, j); };

  /* ---------- Học sinh ---------- */
  App.phongHs = async function (main, alive, l, lops, sub) {
    if (sub[0]) return motPhong(main, alive, l, sub[0], sub.slice(1), false);
    var j = await goi('GET', '/v1/phong?lop=' + ma(l.id)); if (!alive()) return;
    main.innerHTML = '<div class="page">' + App.dauLopHs(l, lops, 'phong') + cuaHs(l, j) + dsPhong(l, { phong: j.phong.filter(function (p) { return p.tt === 2; }) }) + (j.phong.some(function (p) { return p.tt < 2; }) ? '' : '<p class="muted">Khi thầy cô mở phòng, chuông ở góc trên báo em và trang này tự hiện nút Vào phòng.</p>') + '</div>';
    hoiLai(alive, j);
  };
  /* Đang đứng ở danh sách thì tự cập nhật khi có phòng mới */
  function hoiLai(alive, j) { var cu1 = j.phong.map(function (p) { return p.id + p.tt; }).join(), t = setInterval(async function () { if (!alive()) { clearInterval(t); return; } if (document.hidden) return; try { var m = /^#lophoc\/([^/]+)\/phong$/.exec(location.hash); if (!m) { clearInterval(t); return; } var k = await goi('GET', '/v1/phong?lop=' + m[1]); if (alive() && k.phong.map(function (p) { return p.id + p.tt; }).join() !== cu1) { clearInterval(t); App.rerender(); } } catch (e) { /* mất mạng */ } }, 20000); }

  /* ---------- Thầy cô ---------- */
  App.phongGv = async function (main, alive, lop, sub) {
    if (sub[0] === 'moi-de') return soanDe(main, alive, lop); if (sub[0] === 'moi-choi') return chonTro(main, alive, lop); if (sub[0]) return motPhong(main, alive, { id: lop }, sub[0], sub.slice(1), true);
    var r = await Promise.all([goi('GET', '/v1/phong?lop=' + ma(lop)), goi('GET', '/v1/gv/lop')]), j = r[0], l = r[1].lop.find(function (x) { return x.id === lop; }) || { id: lop, ten: 'Lớp' }; if (!alive()) return;
    main.innerHTML = '<div class="page">' + App.dauLop(l, 'phong') + dsPhong(l, { thay: true, phong: j.phong.filter(function (p) { return p.tt < 2; }) }) +
      App.cuaPhong(lop) +
      dsPhong(l, { thay: true, phong: j.phong.filter(function (p) { return p.tt === 2; }) }) + '</div>';
  };
  function ve(lop) { return '<a class="sl-ve toi" href="#lophoc/' + esc(lop) + '/phong">' + icon('left') + 'Phòng học</a>'; }

  /* ----- Soạn đề từ các bài học ----- */
  async function soanDe(main, alive, lop) {
    var lops = (await goi('GET', '/v1/gv/lop')).lop, l = lops.find(function (x) { return x.id === lop; }) || {}; if (!alive()) return;
    var F = App.S.soanDe && App.S.soanDe.lop === lop ? App.S.soanDe : (App.S.soanDe = { lop: lop, g: l.grade || 9, s: 'toan', bai: {}, n: { mc: 12, tf: 2, sa: 2 }, phut: 15, xem: false, qs: null }), mons = App.DeMoi.monCua(F.g); if (mons.indexOf(F.s) < 0) F.s = mons[0];
    var data = await App.Lessons.load(F.g, F.s); if (!alive()) return; var flat = App.Lessons.flat(data);
    main.innerHTML = '<div class="page">' + ve(lop) + '<header class="page-head"><div><h1>Mở phòng làm đề</h1><p class="muted">Đánh dấu các bài học cần kiểm tra, trang soạn đề kèm đáp án để thầy cô xem lại trước khi mở.</p></div></header><div class="cols wide-left sd-cot"><section class="card"><div class="row2"><label class="field"><span>Lớp</span><select class="input" id="sd-g">' + App.gradeOptions(F.g) + '</select></label><label class="field"><span>Môn</span><select class="input" id="sd-s">' + App.subjOptions(F.s, false, F.g) + '</select></label></div><div class="card-head"><h2>Nội dung bài học</h2><button class="linkish" id="sd-bo">Bỏ chọn hết</button></div><div class="sd-bai">' +
      data.books.map(function (b, bi) { return b.units.map(function (u, ui) { return '<details' + (u.lessons.some(function (x) { return F.bai[x.id]; }) || (!bi && !ui) ? ' open' : '') + '><summary><label><input type="checkbox" data-u="' + bi + '-' + ui + '"' + (u.lessons.every(function (x) { return F.bai[x.id]; }) ? ' checked' : '') + '><b>' + esc(u.t) + '</b></label></summary><ul>' + u.lessons.map(function (x) { return '<li><label><input type="checkbox" data-b="' + esc(x.id) + '"' + (F.bai[x.id] ? ' checked' : '') + '><span>' + esc((x.n ? x.n + '. ' : '') + x.t) + '</span></label></li>'; }).join('') + '</ul></details>'; }).join(''); }).join('') + '</div></section>' +
      '<section class="card sd-dat"><h2>Đề và thời gian</h2><p class="muted" id="sd-dem"></p><div class="sd-so">' + [['mc', 'Nhiều lựa chọn'], ['tf', 'Đúng/Sai'], ['sa', 'Trả lời ngắn']].map(function (t) { return '<label class="field"><span>' + t[1] + '</span><input class="input" type="number" min="0" max="60" data-n="' + t[0] + '" value="' + F.n[t[0]] + '"></label>'; }).join('') + '</div><label class="field"><span>Thời gian làm (phút)</span><input class="input" type="number" min="1" max="180" id="sd-p" value="' + F.phut + '"></label><label class="field"><span>Tên phòng</span><input class="input" id="sd-t" maxlength="120" placeholder="ví dụ: Kiểm tra 15 phút chương I" value="' + esc(F.ten || '') + '"></label><label class="field"><span>Học sinh xem lời giải</span><select class="input" id="sd-x"><option value="0">Khi phòng kết thúc</option><option value="1"' + (F.xem ? ' selected' : '') + '>Ngay sau khi nộp</option></select></label><p class="err" id="sd-e" role="alert"></p><button class="btn ' + (F.qs ? 'ghost' : 'primary') + ' lg" id="sd-soan">' + icon('bolt') + (F.qs ? 'Soạn lại đề khác' : 'Soạn đề') + '</button>' + (F.qs ? '<button class="btn primary lg" id="sd-mo">' + icon('play') + 'Mở phòng cho ' + esc(l.ten ? G.tenLop(l.ten) : 'lớp') + '</button>' : '') + '<p class="muted small">Muốn sửa từng câu, thêm câu tự soạn hoặc dùng đề Word: vào <a href="#taode">Tạo đề</a> rồi bấm Mở phòng làm đề.</p></section></div><div id="sd-de"></div></div>';
    function chon() { return flat.map(function (x) { return x.l.id; }).filter(function (i) { return F.bai[i]; }); }
    async function demCau() { var c = await App.demCau(F.g, F.s, chon()), e = $('#sd-dem'); if (e) e.innerHTML = chon().length ? 'Đã chọn <b>' + chon().length + ' bài</b>. Kho có ' + c.mc + ' câu nhiều lựa chọn, ' + c.tf + ' câu đúng/sai, ' + c.sa + ' câu trả lời ngắn' + (c.mau ? ', thêm ' + c.mau + ' mẫu tự đổi số.' : '.') : 'Chưa chọn bài nào. Để trống thì lấy câu của cả năm học.'; }
    function luu() { F.phut = Number($('#sd-p').value) || 15; F.ten = $('#sd-t').value; F.xem = $('#sd-x').value === '1'; $$('[data-n]', main).forEach(function (i) { F.n[i.dataset.n] = Math.max(0, Math.min(60, Number(i.value) || 0)); }); }
    $('#sd-g').onchange = function () { luu(); F.g = Number(this.value); F.bai = {}; F.qs = null; App.rerender(); }; $('#sd-s').onchange = function () { luu(); F.s = this.value; F.bai = {}; F.qs = null; App.rerender(); }; $('#sd-bo').onclick = function () { luu(); F.bai = {}; App.rerender(); };
    $$('[data-b]', main).forEach(function (x) { x.onchange = function () { if (x.checked) F.bai[x.dataset.b] = 1; else delete F.bai[x.dataset.b]; var d = x.closest('details'); $('[data-u]', d).checked = $$('[data-b]', d).every(function (y) { return y.checked; }); demCau(); }; });
    $$('[data-u]', main).forEach(function (x) { x.onclick = function (e) { e.stopPropagation(); }; x.onchange = function () { $$('[data-b]', x.closest('details')).forEach(function (y) { y.checked = x.checked; if (x.checked) F.bai[y.dataset.b] = 1; else delete F.bai[y.dataset.b]; }); x.closest('details').open = true; demCau(); }; });
    $('#sd-soan').onclick = async function () { luu(); var tong = F.n.mc + F.n.tf + F.n.sa; if (!tong || tong > 100) { $('#sd-e').textContent = 'Đề cần từ 1 đến 100 câu.'; return; } this.disabled = true; try { var bai = chon(); F.qs = await App.soanDe(F.g, F.s, bai.length ? bai : null, F.n); if (!F.qs.length) { F.qs = null; throw new Error('Các bài đã chọn chưa có câu hỏi phù hợp.'); } if (F.qs.length < tong) U.toast('Kho chỉ đủ ' + F.qs.length + '/' + tong + ' câu cho các bài đã chọn.', 'warn'); App.rerender(); setTimeout(function () { var d = $('#sd-de'); if (d) d.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 400); } catch (e) { this.disabled = false; $('#sd-e').textContent = e.userMessage || e.message; } };
    var m = $('#sd-mo'); if (m) m.onclick = async function () { luu(); m.disabled = true; try { var ten = F.ten.trim() || 'Phòng làm đề ' + App.subjShort(F.s, F.g) + ' ' + F.g, r = await goi('POST', '/v1/gv/phong', { lop: lop, loai: 'de', ten: ten, mon: F.s, grade: F.g, phut: F.phut, xem: F.xem, qs: gon(F.qs) }); App.S.soanDe = null; U.toast('Đã mở phòng. Học sinh nhận được thông báo.', 'ok'); App.go('lophoc/' + lop + '/phong/' + r.id); } catch (e) { m.disabled = false; $('#sd-e').textContent = e.userMessage || e.message; } };
    demCau().catch(function () { /* bỏ qua */ }); if (F.qs) veDe($('#sd-de'), F, chon);
  }
  function gon(qs) { return qs.map(function (q) { return { t: q.t, q: q.q, o: q.o, a: q.a, e: q.e, img: q.img }; }); }
  function veDe(el, F, chon) {
    U.mon(F.s); el.innerHTML = '<section class="card"><div class="card-head"><h2>Đề đã soạn (' + F.qs.length + ' câu)</h2><span class="muted small">Đáp án đúng tô xanh. Câu nào chưa ưng thì đổi.</span></div><ol class="sd-cau">' + F.qs.map(function (q, i) { return '<li><div class="q-text">' + U.fmt(q.q) + '</div>' + (q.img ? App.figs([q.img]) : '') + (q.t === 'mc' ? '<ul class="gx-pa">' + q.o.map(function (o, k) { return '<li class="' + (k === q.a ? 'dung' : '') + '"><b>' + 'ABCDEF'[k] + '.</b> <span class="t">' + U.fmt(o) + '</span></li>'; }).join('') + '</ul>' : q.t === 'tf' ? '<ul class="gx-pa">' + q.o.map(function (o, k) { return '<li><b>' + 'abcd'[k] + ')</b> <span class="t">' + U.fmt(o) + '</span><small>' + (q.a[k] ? 'Đúng' : 'Sai') + '</small></li>'; }).join('') + '</ul>' : '<p class="sa-res">Đáp án: <b>' + esc([].concat(q.a).join(' hoặc ')) + '</b></p>') + '<div class="row-gap"><button class="btn sm ghost" data-doi="' + i + '">' + icon('reset') + 'Đổi câu khác</button><button class="btn sm ghost" data-xoa="' + i + '">' + icon('trash') + 'Bỏ câu này</button></div></li>'; }).join('') + '</ol></section>';
    $$('[data-doi]', el).forEach(function (b) { b.onclick = async function () { var i = Number(b.dataset.doi), q = F.qs[i], n = { mc: 0, tf: 0, sa: 0 }; n[q.t] = 1; b.disabled = true; var bai = chon(), x = await App.soanDe(F.g, F.s, bai.length ? bai : null, n, F.qs); if (!x.length) { U.toast('Kho không còn câu khác cùng dạng ở các bài này.', 'warn'); b.disabled = false; return; } F.qs[i] = x[0]; var y = window.scrollY; veDe(el, F, chon); window.scrollTo(0, y); }; });
    $$('[data-xoa]', el).forEach(function (b) { b.onclick = function () { F.qs.splice(Number(b.dataset.xoa), 1); var y = window.scrollY; if (!F.qs.length) { F.qs = null; App.rerender(); return; } veDe(el, F, chon); window.scrollTo(0, y); }; });
  }
  /* Từ trang Tạo đề: mở phòng với đề đang soạn */
  App.moPhongDe = async function (de) {
    var qs = App.De.nhom(de.qs.filter(function (q) { return q.t === 'mc' || q.t === 'tf' || q.t === 'sa'; })).reduce(function (a, n) { return a.concat(n.qs); }, []); if (!qs.length || qs.some(function (q) { return App.De.dapAn(q).indexOf('?') >= 0; })) { U.toast('Mọi câu cần có đáp án và chấm tự động được.', 'warn'); return; }
    var j; try { j = await goi('GET', '/v1/gv/lop'); } catch (e) { App.fail(e); return; } if (!j.lop.length) { U.toast('Thầy cô mở lớp trước đã nhé.', 'warn'); App.go('lophoc'); return; }
    var m = U.openModal({ title: 'Mở phòng làm đề', body: '<div class="stack"><label class="field"><span>Lớp</span><select class="input" id="mp-l">' + j.lop.map(function (l) { return '<option value="' + esc(l.id) + '"' + (l.id === App.S.lopGiao ? ' selected' : '') + '>' + esc(G.tenLop(l.ten)) + ', ' + l.si + ' học sinh</option>'; }).join('') + '</select></label><label class="field"><span>Tên phòng</span><input class="input" id="mp-t" maxlength="120" value="' + esc(de.ten) + '"></label><label class="field"><span>Thời gian làm (phút)</span><input class="input" type="number" min="1" max="180" id="mp-p" value="' + (de.tg || 15) + '"></label><p class="err" id="mp-e" role="alert"></p></div>', actions: [{ label: 'Để sau', kind: 'ghost' }, { label: 'Mở phòng', kind: 'primary', onClick: async function () { try { var lop = $('#mp-l', m.el).value, r = await goi('POST', '/v1/gv/phong', { lop: lop, loai: 'de', ten: $('#mp-t', m.el).value, mon: de.s, grade: de.g, phut: Number($('#mp-p', m.el).value), xem: false, qs: gon(qs) }); App.go('lophoc/' + lop + '/phong/' + r.id); } catch (e) { $('#mp-e', m.el).textContent = e.userMessage || e.message; return true; } } }] });
  };

  /* ----- Chọn trò chơi cho phòng giải trí ----- */
  async function chonTro(main, alive, lop) {
    var lops = (await goi('GET', '/v1/gv/lop')).lop, l = lops.find(function (x) { return x.id === lop; }) || {}; if (!alive()) return; var F = App.S.chonTro || (App.S.chonTro = { g: l.grade || 6, s: 'toan', id: '' }), T = App.TRAN[F.id], mons = App.DeMoi.monCua(F.g); if (mons.indexOf(F.s) < 0) F.s = mons[0]; var O = App.S.chonTroO || (App.S.chonTroO = {});
    var hop = App.troTheoLop(F.g).filter(function (t) { return App.TRAN[t.id]; }), ds = hop.concat(App.TRO.filter(function (t) { return App.TRAN[t.id] && hop.indexOf(t) < 0; }));
    main.innerHTML = '<div class="page">' + ve(lop) + '<header class="page-head"><div><h1>Mở phòng giải trí</h1><p class="muted">Chọn trò chơi cho ' + esc(l.ten ? G.tenLop(l.ten) : 'lớp') + '. Thi đấu được cộng điểm giải trí, em về nhất được nhiều nhất. Các trò hợp với lớp ' + F.g + ' xếp trước.</p></div></header>' + (T ? '<section class="card phl-dat" id="ct-dat"><div class="phl-tranh" style="--c:' + App.TRO.find(function (t) { return t.id === F.id; }).mau + '">' + App.tranhTro(F.id) + '</div><div class="stack"><h2>' + T.ten + '</h2><p>' + T.gioi + '.</p><div class="row2"><label class="field"><span>Lớp</span><select class="input" id="ct-g">' + App.gradeOptions(F.g) + '</select></label>' + (T.mon ? '<label class="field"><span>Môn</span><select class="input" id="ct-s">' + App.subjOptions(F.s, false, F.g) + '</select></label>' : '') + '</div>' + App.TranDau.oChon(T, O[F.id] || (O[F.id] = { n: T.n0, giay: T.g0, kieu: '' })) + '<label class="check"><input type="checkbox" id="ct-x"' + (F.cung ? ' checked' : '') + '><span>Thầy cô cùng thi đấu (bỏ trống thì chỉ chiếu màn hình)</span></label><p class="err" id="ct-e" role="alert"></p><div><button class="btn primary lg" id="ct-mo">' + icon('play') + 'Mở phòng</button></div></div></section>' : '') + '<div class="tro-luoi">' + ds.map(function (t) { return '<button class="tro" data-t="' + t.id + '" style="--c:' + t.mau + '"' + (t.id === F.id ? ' aria-pressed="true"' : '') + '>' + App.tranhTro(t.id) + '<em>' + t.nhan + (hop.indexOf(t) < 0 ? ', ' + App.tamLopTro(t).toLowerCase() : '') + '</em><span><b>' + t.ten + '</b><small>' + t.mo + '</small></span></button>'; }).join('') + '</div></div>';
    $$('[data-t]', main).forEach(function (b) { b.onclick = function () { F.id = b.dataset.t; App.rerender(); }; }); if (!T) return; App.TranDau.noiChon(T, O[F.id], $('#ct-dat'));
    $('#ct-g').onchange = function () { F.g = Number(this.value); App.rerender(); }; var s = $('#ct-s'); if (s) s.onchange = function () { F.s = this.value; }; $('#ct-x').onchange = function () { F.cung = this.checked; };
    $('#ct-mo').onclick = async function () { var b = this; b.disabled = true; try { var cau = await App.TranDau.layDe(T, O[F.id], { g: F.g, s: F.s }); if (!cau) { b.disabled = false; return; } var r = await goi('POST', '/v1/gv/phong', { lop: lop, loai: 'choi', tro: T.tro, ten: T.ten + (T.mon ? ' ' + App.subjShort(F.s, F.g) + ' ' + F.g : ''), mon: T.mon ? F.s : '', grade: F.g, giay: O[F.id].giay, ds: cau }); try { sessionStorage.setItem('bx_cung_' + r.id, F.cung ? '1' : ''); } catch (e) { /* bỏ qua */ } U.toast('Đã mở phòng. Học sinh nhận được thông báo.', 'ok'); App.go('lophoc/' + lop + '/phong/' + r.id); } catch (e) { b.disabled = false; $('#ct-e').textContent = e.userMessage || e.message; } };
  }

  /* ---------- Bên trong một phòng ---------- */
  async function motPhong(main, alive, l, id, sub, thay) {
    var goc = 'lophoc/' + l.id + '/phong/' + id, j; try { j = await goi('GET', '/v1/phong/xem?id=' + ma(id)); } catch (e) { if (alive()) main.innerHTML = '<div class="page narrow"><section class="card"><h1>Không vào được phòng</h1><p>' + esc(e.userMessage || e.message) + '</p><p><a class="btn primary" href="#lophoc/' + esc(l.id) + '/phong">Về phòng học</a></p></section></div>'; return; } if (!alive()) return;
    var p = j.phong; l = { id: l.id, ten: j.lop.ten };
    if (p.loai === 'choi') return phongChoi(main, alive, l, p, thay); if (thay) return deGv(main, alive, l, p); return deHs(main, alive, l, p, goc, sub);
  }
  function thanh(l, p, phai) { return '<div class="lop-thanh"><a href="#lophoc/' + esc(l.id) + '/phong" class="lop-ve">' + icon('left') + '<span><b>' + esc(p.ten) + '</b><small>' + esc(G.tenLop(l.ten)) + ', ' + esc(moTa(p)) + '</small></span></a><span id="lop-td">' + (phai || '') + '</span></div>'; }
  async function dongPhong(p, l) { if (!(await U.confirmBox('Đóng phòng "' + p.ten + '"? Các em đang ở trong phòng sẽ được đưa ra.', 'Đóng phòng', true))) return; try { await goi('POST', '/v1/gv/phong', { viec: 'dong', id: p.id }); App.go('lophoc/' + l.id + '/phong'); } catch (e) { App.fail(e); } }
  function phongChoi(main, alive, l, p, thay) {
    if (p.tt === 2) { main.innerHTML = thanh(l, p, '<span class="pill">Đã kết thúc</span>') + '<div class="page narrow">' + (p.kq && p.kq.length ? p.kq.map(function (v, i) { return '<section class="card"><h2>' + (p.kq.length > 1 ? 'Ván ' + (i + 1) : 'Kết quả') + '</h2><ol class="dt-bang">' + v.map(function (x) { return '<li value="' + x[3] + '">' + esc(x[0]) + ' <span>' + x[1] + ' điểm, đúng ' + x[2] + '</span></li>'; }).join('') + '</ol></section>'; }).join('') : '<section class="card"><p>Phòng đóng khi chưa đấu ván nào.</p></section>') + '</div>'; return; }
    var T = App.TRAN[App.troCuaMa[p.tro]], cung = false; try { cung = sessionStorage.getItem('bx_cung_' + p.id) === '1'; } catch (e) { /* bỏ qua */ }
    main.innerHTML = thanh(l, p, thay ? '<button class="btn sm ghost danger" id="ph-dong">Đóng phòng</button>' : '') + '<div class="page tro-trang"><div id="san" class="san"></div></div>'; var d = $('#ph-dong'); if (d) d.onclick = function () { dongPhong(p, l); };
    App.TranDau.chay($('#san'), { g: p.grade || 6, s: p.mon || 'toan' }, alive, T, { ve: 'lophoc/' + l.id + '/phong', phong: function (nhan) { return noi(p.id, thay && !cung, nhan); } });
  }

  /* ----- Phòng làm đề: kết nối giữ nguyên khi chuyển giữa sảnh chờ và trang làm bài ----- */
  function ket(p, xem) { if (DE && DE.id === p.id) return DE; ngat(); var d = DE = { id: p.id, st: { tt: 'cho', hs: [], so: 0 }, ve: null, da: -1 }; d.P = noi(p.id, xem, function (m) { if (DE === d) nhanDe(d, m); }); return d; }
  function ngat() { if (DE) { DE.P.dong(); clearInterval(DE.nhip); DE = null; } }
  window.addEventListener('hashchange', function () { if (DE && location.hash.indexOf('/phong/' + DE.id) < 0) ngat(); });
  function nhanDe(d, m) {
    var S = d.st; if (m.k === 'mat') { S.mat = true; if (d.ve) d.ve(); return; } S.mat = false;
    if (m.k === 'dong') { S.dong = m.m; if (d.ve) d.ve(); return; }
    if (m.k === 'phong') { S.tt = m.tt; S.nop = m.nop; S.diem = m.diem; S.giao = m.giao; S.han = m.con ? Date.now() + m.con : 0; S.so = m.so; S.daNop = m.daNop; S.tong = m.tong; if (m.hs) S.hs = m.hs; if (m.hang) { S.hang = m.hang; S.trong = m.trong; } S.san = true; chinhGio(d); d.da = -1; if (S.tt === 'het') tuNop(); }
    else if (m.k === 'so') { S.so = m.so; S.daNop = m.daNop; S.tong = m.tong; } else if (m.k === 'hs') S.hs = m.hs;
    else if (m.k === 'td' || m.k === 'roi') { var h = S.hs.find(function (x) { return x.so === m.so; }); if (h) { if (m.k === 'td') h.da = m.da; else h.roi = m.roi; } }
    else if (m.k === 'mo') { S.tt = 'choi'; S.han = Date.now() + m.con; } else if (m.k === 'gio') { S.han = Date.now() + m.con; U.toast((App.laGv() ? 'Đã thêm ' : 'Thầy cô thêm ') + m.them + ' phút.', 'ok'); chinhGio(d); }
    else if (m.k === 'het') { S.tt = 'het'; tuNop(); } else if (m.k === 'hang') { S.hang = m.hang; S.trong = m.trong; S.diem = m.diem; S.nop = 1; }
    if (d.ve) d.ve(m);
  }
  /* Giờ của bài làm luôn theo giờ máy chủ */
  function chinhGio(d) { var R = App.S.run; if (R && R.phong === d.id && !R.result && d.st.han) R.limit = Math.max(1, Math.round((d.st.han - R.t0) / 1000) - 2); }
  function tuNop() { var R = App.S.run; if (R && DE && R.phong === DE.id && !R.result && App.nopNgay) { U.toast('Hết giờ. Bài của em được nộp tự động.', 'warn'); App.nopNgay(); } }
  /* Báo số câu đã làm cho thầy cô, mỗi khi bài làm được lưu */
  var luuCu = App.luuBaiDo; App.luuBaiDo = function (R) { luuCu(R); if (!R || !DE || R.phong !== DE.id) return; var n = R.qs.filter(function (q) { var a = R.ans[q.id]; return Array.isArray(a) ? a.some(function (x) { return x === true || x === false; }) : a !== undefined && a !== null && String(a).trim() !== ''; }).length; if (n !== DE.da && DE.P.gui({ k: 'td', da: n })) DE.da = n; };
  document.addEventListener('visibilitychange', function () { var R = App.S.run; if (document.hidden && DE && R && R.phong === DE.id && !R.result) DE.P.gui({ k: 'roi-the' }); });

  async function deHs(main, alive, l, p, goc, sub) {
    if (sub[0] === 'quiz') {
      if (p.da || p.tt === 2 && !App.S.run) { if (!(App.S.run && App.S.run.phong === p.id)) { location.replace('#' + goc); return; } }
      main.innerHTML = thanh(l, p, '') + '<div id="lop-trong"></div>'; App.routeArg = ''; document.body.setAttribute('data-trang', 'lophoc'); var d0 = ket(p, false); d0.ve = null; await App.views.quiz($('#lop-trong'), alive); chinhGio(d0); return;
    }
    main.innerHTML = thanh(l, p) + '<div class="page narrow"><div id="ph-than"><div class="loading">Đang vào phòng…</div></div></div>'; var el = $('#ph-than'), dangLay = false;
    if (p.tt === 2 && !p.da) { el.innerHTML = '<section class="card"><h1>Phòng đã kết thúc</h1><p>Em không tham gia lần này. Khi thầy cô mở phòng mới, chuông ở góc trên sẽ báo em.</p></section>'; return; }
    if (p.tt === 2) { ketQua(el, { tt: 'het', diem: p.diem, nop: 1 }, p, alive); return; }
    async function vaoLam(d) { if (dangLay) return; dangLay = true; try { if (App.S.run && App.S.run.phong === p.id && !App.S.run.result) { App.go(goc + '/quiz'); return; } var cu1 = App.baiDo(goc); if (cu1) { App.S.run = cu1; chinhGio(d); App.go(goc + '/quiz'); return; } var de = await goi('GET', '/v1/bai-giao/de?id=' + ma(p.giao)); if (!alive()) return; App.vung = { goc: goc }; App.startRun({ mode: 'giao', giaoId: p.giao, phong: p.id, title: de.ten, qs: de.qs, limit: Math.max(5, de.con - 2), g: de.grade, s: de.mon }); } catch (e) { dangLay = false; el.innerHTML = '<section class="card"><p>' + esc(e.userMessage || e.message) + '</p><p><button class="btn primary" id="ph-lai">Thử lại</button></p></section>'; $('#ph-lai').onclick = function () { App.rerender(); }; } }
    var d = ket(p, false); d.ve = function () {
      if (!alive() || !el.isConnected) return; var S = d.st; if (!S.san) return; if (S.dong) { el.innerHTML = '<section class="card"><p>' + esc(S.dong) + '</p></section>'; return; }
      if (S.nop || p.da) { if (p.da && !S.nop) { S.nop = 1; S.diem = p.diem; } ketQua(el, S, p, alive); return; } if (S.tt === 'choi') { vaoLam(d); return; }
      if (S.tt === 'het') { el.innerHTML = '<section class="card"><h1>Phòng đã kết thúc</h1><p>Em chưa kịp nộp bài.</p></section>'; return; }
      el.innerHTML = '<section class="ph-cho"><p class="ph-cho-ten">' + esc(p.ten) + '</p><p class="ph-cho-so"><b>' + p.so + '</b> câu <b>' + p.phut + '</b> phút</p><p class="ph-cho-dau">' + (S.mat ? 'Đang nối lại…' : 'Chờ thầy cô bấm bắt đầu') + '<i></i><i></i><i></i></p><p>' + (S.so > 1 ? 'Đang có ' + S.so + ' bạn trong phòng.' : 'Em là người vào đầu tiên.') + '</p></section><section class="card"><h2>Trước khi làm</h2><ul class="ph-luat"><li>Thầy cô bấm bắt đầu thì đề tự hiện ra, đồng hồ chạy chung cho cả lớp.</li><li>Hết giờ, bài tự nộp. Mỗi em làm một lượt.</li><li>Lỡ thoát ra thì vào lại phòng, bài đang làm vẫn còn.</li><li>Thầy cô thấy em làm tới câu mấy và rời trang bao nhiêu lần.</li></ul></section>';
    }; d.ve();
  }
  async function ketQua(el, S, p, alive) {
    var het = S.tt === 'het'; el.innerHTML = '<section class="ph-cho"><p class="ph-cho-ten">' + (het ? 'Phòng đã kết thúc' : 'Em đã nộp bài') + '</p><p class="ph-diem">' + U.num(S.diem || 0, 2) + '<small>/10</small></p>' + (S.hang ? '<p>Em đứng thứ <b>' + S.hang + '</b> trên ' + S.trong + ' bạn đã nộp.</p>' : '') + (het ? '' : '<p>' + (S.daNop || 0) + '/' + (S.tong || 0) + ' bạn đã nộp. Lời giải mở khi phòng kết thúc.</p>') + '</section><div id="ph-giai"></div>'; if (!het) return;
    try { var x = await goi('GET', '/v1/bai-giao/xem?id=' + ma(p.giao)), D = {}; if (!alive() || !$('#ph-giai')) return; x.qs.forEach(function (q, i) { var c = x.ct[i]; if (c) D[q.id] = { qid: q.id, ok: c.ok, pts: Math.round(c.d * window.Grade.maxPoints(q) * 100) / 100, given: c.g }; }); U.mon(x.mon); $('#ph-giai').innerHTML = '<section class="card"><h2>Xem lại bài làm</h2>' + App.reviewList(x.qs, D) + '</section>'; } catch (e) { var g = $('#ph-giai'); if (g) { g.innerHTML = '<div class="callout">' + esc(e.userMessage || e.message) + '</div>'; if (!S.thu) { S.thu = 1; setTimeout(function () { if (alive()) ketQua(el, S, p, alive); }, 62000); } } }
  }

  /* ----- Bàn điều khiển của thầy cô ----- */
  async function deGv(main, alive, l, p) {
    if (p.tt === 2) { ngat(); location.replace('#lophoc/' + l.id + '/bai/' + p.giao); return; }
    var j = await goi('GET', '/v1/gv/tien-do?lop=' + ma(l.id)); if (!alive()) return; var T = {}; j.hs.forEach(function (h) { T[h.id] = h.ten || h.nick; }); var d = ket(p, true), nhip = null;
    main.innerHTML = thanh(l, p, '<button class="btn sm ghost danger" id="ph-dong">Đóng phòng</button>') + '<div class="page"><section class="ph-bang"><div id="ph-dh"></div><div class="row-btns" id="ph-nut"></div></section><div id="ph-hs"></div></div>'; $('#ph-dong').onclick = function () { dongPhong(p, l); };
    function nut() {
      var S = d.st, e = $('#ph-nut'); if (!e) return; e.innerHTML = S.tt === 'cho' ? '<button class="btn chalk lg" id="ph-bd">' + icon('play') + 'Bắt đầu tính giờ</button>' : S.tt === 'choi' ? '<button class="btn vien" data-them="5">Thêm 5 phút</button><button class="btn vien" data-them="1">Thêm 1 phút</button><button class="btn vien" id="ph-kt">Kết thúc ngay</button>' : '<a class="btn chalk lg" href="#lophoc/' + esc(l.id) + '/bai/' + esc(p.giao) + '">' + icon('chart') + 'Xem thống kê từng câu</a><a class="btn vien" href="#lophoc/' + esc(l.id) + '/phong/moi-de">Mở phòng khác</a>';
      var b = $('#ph-bd'); if (b) b.onclick = async function () { if (!S.hs.some(function (h) { return h.noi; }) && !(await U.confirmBox('Chưa có em nào trong phòng. Vẫn bắt đầu tính giờ?', 'Bắt đầu'))) return; b.disabled = true; d.P.gui({ k: 'bat-dau' }); };
      $$('[data-them]', e).forEach(function (x) { x.onclick = function () { d.P.gui({ k: 'them', phut: Number(x.dataset.them) }); }; }); var k = $('#ph-kt'); if (k) k.onclick = async function () { var con = S.hs.filter(function (h) { return !h.nop; }).length; if (await U.confirmBox('Kết thúc ngay?' + (con ? ' Bài của ' + con + ' em đang làm sẽ được nộp tự động.' : ''), 'Kết thúc', true)) d.P.gui({ k: 'ket-thuc' }); };
    }
    function dh() { var S = d.st, e = $('#ph-dh'); if (!e || !alive()) { clearInterval(nhip); return; } var c = S.han - Date.now(); e.innerHTML = S.tt === 'cho' ? '<b>' + p.phut + ':00</b><span>' + (S.mat ? 'Đang nối lại…' : 'Chờ bắt đầu, ' + S.hs.filter(function (h) { return h.noi; }).length + '/' + j.hs.length + ' em đã vào') + '</span>' : S.tt === 'choi' ? '<b class="' + (c < 60000 ? 'gap' : '') + '">' + gio(c) + '</b><span>' + S.hs.filter(function (h) { return h.nop; }).length + '/' + S.hs.length + ' em đã nộp' + (S.mat ? ', đang nối lại…' : '') + '</span>' : '<b>Hết giờ</b><span>' + S.hs.filter(function (h) { return h.nop; }).length + ' em đã nộp bài</span>'; }
    function hs() {
      var S = d.st, e = $('#ph-hs'); if (!e) return; var co = {}; S.hs.forEach(function (h) { co[h.id] = 1; }); var vang = j.hs.filter(function (h) { return !co[h.id]; }), ds = S.hs.slice().sort(function (a, b) { return b.nop - a.nop || (b.diem || 0) - (a.diem || 0) || b.da - a.da || String(T[a.id]).localeCompare(String(T[b.id]), 'vi'); });
      e.innerHTML = (ds.length ? '<ul class="ph-luoi">' + ds.map(function (h) { return '<li class="' + (h.nop ? 'nop' : h.noi ? '' : 'mat') + '"><b>' + esc(T[h.id] || h.ten) + '</b>' + (S.tt === 'cho' ? '<small>' + (h.noi ? 'Đã sẵn sàng' : 'Vừa rời phòng') + '</small>' : h.nop ? '<span class="score ' + U.scoreClass(h.diem || 0) + '">' + U.num(h.diem || 0, 2) + '</span><small>đúng ' + (h.dung || 0) + '/' + p.so + '</small>' : '<span class="bar"><i style="width:' + Math.round(h.da / p.so * 100) + '%"></i></span><small>' + (h.noi ? 'đã làm ' + h.da + '/' + p.so : 'mất kết nối, đã làm ' + h.da + '/' + p.so) + '</small>') + (h.roi ? '<em>rời trang ' + h.roi + ' lần</em>' : '') + '</li>'; }).join('') + '</ul>' : '<section class="card"><p>Chưa có em nào vào. Các em nhận thông báo ở chuông, bấm vào là tới phòng này.</p></section>') + (vang.length ? '<section class="card"><h2>Chưa vào phòng (' + vang.length + ')</h2><p class="gx-chua">' + vang.map(function (h) { return '<span>' + esc(h.ten || h.nick) + '</span>'; }).join('') + '</p></section>' : '');
    }
    var tt = ''; d.ve = function () { if (!alive() || !$('#ph-hs')) return; if (d.st.dong) { U.toast(d.st.dong, 'warn'); App.go('lophoc/' + l.id + '/phong'); return; } if (tt !== d.st.tt) { tt = d.st.tt; nut(); } dh(); hs(); }; nhip = setInterval(dh, 1000); d.ve();
  }
})();
