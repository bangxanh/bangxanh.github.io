/* Bảng Xanh – trang Tạo đề và Trộn đề (#taode, #taode/tron, #taode/luu). */
(function () {
  'use strict';
  var App = window.App, U = window.UI, De = App.De, VP = window.VP, D = App.D, esc = U.esc, fmt = U.fmt, icon = U.icon, $ = U.$, $$ = U.$$;
  var KIEU = De.KIEU, TEN = De.TEN, KHOA = 'bangxanh_de', stt = 1;
  /* Cấu trúc đề thi tốt nghiệp THPT từ năm 2025 */
  function mauDe(g, s, ten) {
    var m = [['15 phút', { mc: 6, tf: 1, sa: 3 }, 15], ['45 phút', { mc: 12, tf: 2, sa: 6 }, 45]];
    if (g >= 10) {
      if (s === 'toan') m.push(['Cấu trúc thi tốt nghiệp', { mc: 12, tf: 4, sa: 6 }, 90]);
      else if (/Vật lí|Hóa|Sinh|Địa/.test(ten)) m.push(['Cấu trúc thi tốt nghiệp', { mc: 18, tf: 4, sa: 6 }, 50]);
      else if (/Lịch sử|kinh tế/.test(ten)) m.push(['Cấu trúc thi tốt nghiệp', { mc: 24, tf: 4, sa: 0 }, 50]);
      else if (s === 'anh') m = [['15 phút', { mc: 12 }, 15], ['Chỉ trắc nghiệm', { mc: 30 }, 45]];
    }
    if (g <= 5) m = [['Phiếu 10 câu', { mc: 5, sa: 3, ord: 1, match: 1 }, 20], ['Phiếu 20 câu', { mc: 10, tf: 1, sa: 6, ord: 1, match: 2 }, 40]];
    return m;
  }

  /* ---------- Đề đã lưu (trên máy này) ---------- */
  function dsLuu() { try { var a = JSON.parse(localStorage.getItem(KHOA) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return App._deLuu || []; } }
  function ghiLuu(a) { App._deLuu = a; try { localStorage.setItem(KHOA, JSON.stringify(a.slice(0, 60))); return true; } catch (e) { U.toast('Bộ nhớ trình duyệt đã đầy, chưa lưu được đề.', 'bad'); return false; } }
  function gon(de) { var c = Object.assign({}, de); c.qs = de.qs.map(function (q) { var y = Object.assign({}, q); delete y._k; return y; }); delete c.kho; return c; }

  function moi() {
    var g = App.user.grade || 12;
    return { g: g, s: 'toan', sach: 0, bai: null, so: Object.assign({ mc: 0, tf: 0, sa: 0, ord: 0, match: 0 }, mauDe(g, 'toan', '')[1][1]), tg: mauDe(g, 'toan', '')[1][2], de: null, xuat: { so: 4, dau: '101', cau: true, pa: true, y: false, giai: true } };
  }
  function trangThai() { return App.S.taode || (App.S.taode = moi()); }
  function gan(q) { return Object.assign({}, q, { _k: 'k' + stt++ }); }

  /* Kho câu hỏi của các bài đang chọn */
  async function layKho(T) {
    var data = await App.Lessons.load(T.g, T.s), sach = data.books[T.sach] || data.books[0] || { units: [], title: '' }, kho = [], bai = [];
    sach.units.forEach(function (u) { u.lessons.forEach(function (l) { bai.push(l.id); if (T.bai && !T.bai[l.id]) return; (l.qs || []).forEach(function (q) { kho.push(q); }); if (App.Sinh) App.Sinh.theoBai(l.id).forEach(function (q) { kho.push(q); }); }); });
    if (!T.bai) { var phan = App.partKey(sach.title); (D.questions || []).forEach(function (q) { if (q.g === T.g && q.s === T.s && (data.books.length < 2 || q.b === phan)) kho.push(q); }); }
    return { data: data, sach: sach, kho: kho, bai: bai };
  }
  /* Lấy n câu, rải đều các bài */
  function boc(kho, t, n, bo) {
    var theo = {}, ra = [], co = {};
    (bo || []).forEach(function (q) { co[q.id] = 1; co[q.q] = 1; });
    U.shuffle(kho.filter(function (q) { return q.t === t && !co[q.id]; })).forEach(function (q) { var k = q.lesson || 'chung'; (theo[k] = theo[k] || []).push(q); });
    var ks = U.shuffle(Object.keys(theo)), du = [], soMau = {};
    function nhan(q) { var c = q.q + '|' + (q.o || []).join('|'); if (!co[c]) { co[c] = 1; ra.push(q); } }
    /* Mỗi mẫu tự sinh lấy nhiều nhất hai câu, thiếu mới lấy thêm */
    while (ra.length < n && ks.length) { ks = ks.filter(function (k) { if (ra.length >= n) return true; var q = theo[k].pop(); if (!q) return false; var m = /^S:/.test(q.id || '') ? q.id.split(':')[1] : ''; if (m && soMau[m] >= 2) du.push(q); else { if (m) soMau[m] = (soMau[m] || 0) + 1; nhan(q); } return theo[k].length > 0; }); }
    while (ra.length < n && du.length) nhan(du.pop());
    return ra;
  }

  App.views.taode = async function (main, alive) {
    var tab = App.routeArg === 'tron' ? 'tron' : App.routeArg === 'luu' ? 'luu' : 'kho', n = dsLuu().length;
    document.title = (tab === 'tron' ? 'Trộn đề trắc nghiệm từ Word' : 'Tạo đề trắc nghiệm') + ' | Bảng Xanh';
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>' + (tab === 'tron' ? 'Trộn đề từ tệp Word' : tab === 'luu' ? 'Đề đã lưu' : 'Tạo đề') + '</h1><p class="muted">' + (tab === 'tron' ? 'Đưa đề .docx của thầy cô vào, nhận lại nhiều mã đề kèm đáp án. Công thức MathType, hình vẽ, bảng biểu giữ nguyên. Tệp chỉ xử lí trên máy này.' : tab === 'luu' ? 'Các đề thầy cô đã lưu trên trình duyệt này.' : 'Chọn bài, chọn số câu, xem trước rồi xuất Word, in ra giấy hoặc gửi đường dẫn cho học sinh làm online.') + '</p></div></header>' +
      '<div class="tabs" role="tablist"><a class="tab ' + (tab === 'kho' ? 'on' : '') + '" href="#taode">' + icon('exam') + 'Tạo đề từ kho câu hỏi</a><a class="tab ' + (tab === 'tron' ? 'on' : '') + '" href="#taode/tron">' + icon('tron') + 'Trộn đề từ Word</a><a class="tab ' + (tab === 'luu' ? 'on' : '') + '" href="#taode/luu">' + icon('folder') + 'Đề đã lưu' + (n ? ' (' + n + ')' : '') + '</a></div><div id="td-than" class="stack"></div></div>';
    var el = $('#td-than', main);
    if (tab === 'tron') return App.TronWord.ve(el, alive);
    if (tab === 'luu') return veLuu(el);
    var T = trangThai(); U.mon(T.s);
    return T.de ? veDe(el, T, alive) : veChon(el, T, alive);
  };

  /* ---------- Bước 1: chọn bài và cấu trúc ---------- */
  async function veChon(el, T, alive) {
    el.innerHTML = '<div class="loading">Đang mở kho câu hỏi…</div>';
    var K = await layKho(T); if (!alive()) return;
    var books = K.data.books, mon = App.SUBJ_KEYS.filter(function (s) { return ((D.curriculum[String(T.g)] || {})[s] || []).length; });
    var dem = {}; KIEU.forEach(function (t) { dem[t] = K.kho.filter(function (q) { return q.t === t; }).length; });
    var N = K.bai.length, q4 = function (k) { return Math.round(N * k / 4); }, KY = [['Cả năm', 0, N], ['Giữa kì I', 0, q4(1)], ['Cuối kì I', 0, q4(2)], ['Giữa kì II', q4(2), q4(3)], ['Cuối kì II', q4(2), N]];
    var chon = function (id) { return !T.bai || !!T.bai[id]; }, soBai = K.bai.filter(chon).length;
    function laKy(k) { var a = K.bai.slice(k[1], k[2]); return k[0] === 'Cả năm' ? !T.bai : T.bai && a.length === soBai && a.every(chon); }
    var mau = mauDe(T.g, T.s, K.sach.title), tong = KIEU.reduce(function (a, t) { return a + Math.min(T.so[t] || 0, dem[t]); }, 0);
    el.innerHTML = '<nav class="chon-lop" aria-label="Chọn lớp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return '<button class="' + (x === T.g ? 'on' : '') + '" data-g="' + x + '"><span>Lớp </span>' + x + '</button>'; }).join('') + '</nav>' +
      '<div class="chips">' + mon.map(function (s) { return '<button class="chip ' + (s === T.s ? 'on' : '') + '" data-s="' + s + '">' + esc(App.subjShort(s, T.g)) + '</button>'; }).join('') + (books.length > 1 ? '<i class="ngan"></i>' + books.map(function (b, i) { return '<button class="chip ' + (i === T.sach ? 'on' : '') + '" data-sach="' + i + '">' + esc(b.title) + '</button>'; }).join('') : '') + '</div>' +
      '<div class="cols wide-left td-cols"><section class="card"><div class="card-head"><h2>Phạm vi kiến thức</h2><span class="muted small">' + soBai + '/' + N + ' bài</span></div><div class="chips">' + KY.map(function (k, i) { return '<button class="chip ' + (laKy(k) ? 'on' : '') + '" data-ky="' + i + '">' + k[0] + '</button>'; }).join('') + '</div>' +
      '<div class="td-cay">' + K.sach.units.filter(function (u) { return u.lessons.length; }).map(function (u, i) {
        var co = u.lessons.filter(function (l) { return chon(l.id); }).length;
        return '<details' + (co && co < u.lessons.length ? ' open' : '') + '><summary><input type="checkbox" data-ch="' + i + '"' + (co === u.lessons.length ? ' checked' : '') + ' aria-label="Chọn cả chương"><span>' + esc(u.t) + '</span><small>' + co + '/' + u.lessons.length + '</small></summary>' + u.lessons.map(function (l) { return '<label><input type="checkbox" data-bai="' + esc(l.id) + '"' + (chon(l.id) ? ' checked' : '') + '><span>' + esc((l.n ? l.n + '. ' : '') + l.t) + '</span><small>' + ((l.qs || []).length + (App.Sinh ? App.Sinh.dem(l.id) : 0)) + ' câu</small></label>'; }).join('') + '</details>';
      }).join('') + '</div></section>' +
      '<section class="card td-ct"><h2>Cấu trúc đề</h2><div class="chips">' + mau.map(function (m, i) { return '<button class="chip" data-mau="' + i + '">' + m[0] + '</button>'; }).join('') + '</div>' +
      KIEU.filter(function (t) { return dem[t]; }).map(function (t) { return '<div class="td-so"><span><b>' + TEN[t] + '</b><small>có ' + dem[t] + ' câu</small></span><span class="buoc"><button data-bot="' + t + '" aria-label="Bớt câu ' + TEN[t] + '">−</button><input inputmode="numeric" data-so="' + t + '" value="' + Math.min(T.so[t] || 0, dem[t]) + '" aria-label="Số câu ' + TEN[t] + '"><button data-them="' + t + '" aria-label="Thêm câu ' + TEN[t] + '">+</button></span></div>'; }).join('') +
      '<div class="td-so"><span><b>Thời gian</b><small>phút, để 0 nếu không giới hạn</small></span><span class="buoc"><button data-tgb="-5" aria-label="Bớt 5 phút">−</button><input inputmode="numeric" id="td-tg" value="' + T.tg + '" aria-label="Thời gian làm bài"><button data-tgb="5" aria-label="Thêm 5 phút">+</button></span></div>' +
      (App.Sinh && App.Sinh.co(T.g, T.s) ? '<p class="muted small">Kho có thêm các câu tự sinh: mỗi lần tạo đề ra số liệu, dữ kiện khác nên không lo trùng đề.</p>' : '') +
      '<button class="btn primary lg block" id="td-tao"' + (tong ? '' : ' disabled') + '>' + icon('exam') + 'Tạo đề ' + tong + ' câu</button><button class="btn ghost block" id="td-tu">' + icon('edit') + 'Tự gõ hoặc dán đề của mình</button></section></div>';
    var lai = function () { veChon(el, T, alive); };
    function doiMau() { var m = mauDe(T.g, T.s, books[T.sach] ? books[T.sach].title : ''); T.so = Object.assign({ mc: 0, tf: 0, sa: 0, ord: 0, match: 0 }, m[Math.min(1, m.length - 1)][1]); T.tg = m[Math.min(1, m.length - 1)][2]; }
    $$('[data-g]', el).forEach(function (b) { b.onclick = function () { T.g = Number(b.dataset.g); T.bai = null; T.sach = 0; if (!((D.curriculum[String(T.g)] || {})[T.s] || []).length) T.s = 'toan'; doiMau(); lai(); }; });
    $$('[data-s]', el).forEach(function (b) { b.onclick = function () { T.s = b.dataset.s; T.bai = null; T.sach = 0; doiMau(); lai(); }; });
    $$('[data-sach]', el).forEach(function (b) { b.onclick = function () { T.sach = Number(b.dataset.sach); T.bai = null; doiMau(); lai(); }; });
    $$('[data-ky]', el).forEach(function (b) { b.onclick = function () { var k = KY[Number(b.dataset.ky)]; if (k[0] === 'Cả năm') T.bai = null; else { T.bai = {}; K.bai.slice(k[1], k[2]).forEach(function (id) { T.bai[id] = 1; }); } lai(); }; });
    function datBai(ids, bat) { if (!T.bai) { T.bai = {}; K.bai.forEach(function (id) { T.bai[id] = 1; }); } ids.forEach(function (id) { if (bat) T.bai[id] = 1; else delete T.bai[id]; }); if (K.bai.every(function (id) { return T.bai[id]; })) T.bai = null; }
    var mo = function () { return $$('.td-cay details', el).map(function (d) { return d.open; }); };
    async function laiGiuMo() { var m = mo(), y = $('.td-cay', el).scrollTop; await veChon(el, T, alive); $$('.td-cay details', el).forEach(function (d, i) { d.open = m[i]; }); var c = $('.td-cay', el); if (c) c.scrollTop = y; }
    var us = K.sach.units.filter(function (u) { return u.lessons.length; });
    $$('[data-ch]', el).forEach(function (c) { var u = us[Number(c.dataset.ch)], co = u.lessons.filter(function (l) { return chon(l.id); }).length; c.indeterminate = co > 0 && co < u.lessons.length; c.onclick = function (e) { e.stopPropagation(); }; c.onchange = function () { datBai(u.lessons.map(function (l) { return l.id; }), c.checked); laiGiuMo(); }; });
    $$('[data-bai]', el).forEach(function (c) { c.onchange = function () { datBai([c.dataset.bai], c.checked); laiGiuMo(); }; });
    $$('[data-mau]', el).forEach(function (b) { b.onclick = function () { var m = mau[Number(b.dataset.mau)]; T.so = Object.assign({ mc: 0, tf: 0, sa: 0, ord: 0, match: 0 }, m[1]); T.tg = m[2]; laiGiuMo(); }; });
    function dat(t, v) { T.so[t] = Math.max(0, Math.min(dem[t], v || 0)); laiGiuMo(); }
    $$('[data-bot]', el).forEach(function (b) { b.onclick = function () { dat(b.dataset.bot, (T.so[b.dataset.bot] || 0) - 1); }; });
    $$('[data-them]', el).forEach(function (b) { b.onclick = function () { dat(b.dataset.them, Math.min(T.so[b.dataset.them] || 0, dem[b.dataset.them]) + 1); }; });
    $$('[data-so]', el).forEach(function (i) { i.onchange = function () { dat(i.dataset.so, parseInt(i.value, 10)); }; });
    $('#td-tg', el).onchange = function () { T.tg = Math.max(0, Math.min(300, parseInt(this.value, 10) || 0)); this.value = T.tg; };
    $$('[data-tgb]', el).forEach(function (b) { b.onclick = function () { T.tg = Math.max(0, Math.min(300, T.tg + Number(b.dataset.tgb))); $('#td-tg', el).value = T.tg; }; });
    $('#td-tao', el).onclick = function () {
      var qs = []; KIEU.forEach(function (t) { if (dem[t]) qs = qs.concat(boc(K.kho, t, T.so[t] || 0)); });
      if (!qs.length) return;
      T.de = { id: 'd' + Date.now(), ten: tenDe(T, KY, laKy), mon: books.length > 1 ? K.sach.title : App.subjShort(T.s, T.g) + ' ' + T.g, so: '', truong: '', tg: T.tg, g: T.g, s: T.s, co: 12, tron: true, qs: qs.map(gan) };
      try { var h = JSON.parse(localStorage.getItem('bx_dau_de') || '{}'); T.de.so = h.so || ''; T.de.truong = h.truong || ''; } catch (e) { /* bỏ qua */ }
      App.rerender();
    };
    $('#td-tu', el).onclick = function () { T.de = { id: 'd' + Date.now(), ten: 'ĐỀ KIỂM TRA', mon: books.length > 1 ? K.sach.title : App.subjShort(T.s, T.g) + ' ' + T.g, so: '', truong: '', tg: T.tg, g: T.g, s: T.s, co: 12, tron: true, qs: [] }; T.moGo = true; App.rerender(); };
  }
  function tenDe(T, KY, laKy) { for (var i = 1; i < KY.length; i++) if (laKy(KY[i])) return ['', 'KIỂM TRA GIỮA HỌC KÌ I', 'KIỂM TRA CUỐI HỌC KÌ I', 'KIỂM TRA GIỮA HỌC KÌ II', 'KIỂM TRA CUỐI HỌC KÌ II'][i]; return T.tg <= 20 && T.tg ? 'KIỂM TRA ' + T.tg + ' PHÚT' : T.bai ? 'ĐỀ KIỂM TRA' : 'ĐỀ ÔN TẬP CẢ NĂM'; }

  /* ---------- Bước 2: xem, sửa và xuất đề ---------- */
  async function veDe(el, T, alive) {
    var de = T.de, X = T.xuat, K = null;
    function ve() {
      var ns = De.nhom(de.qs), thieu = de.qs.filter(function (q) { return De.dapAn(q).indexOf('?') >= 0; }).length;
      el.innerHTML = '<div class="td-hai"><div class="td-giay"><div class="row-gap td-tren"><button class="btn ghost sm" id="td-ve">' + icon('left') + 'Chọn lại bài</button><button class="btn ghost sm" id="td-go">' + icon('edit') + 'Thêm câu của mình</button>' + KIEU.map(function (t) { return ns.some(function (n) { return n.t === t; }) ? '<button class="btn ghost sm" data-themk="' + t + '">' + icon('plus') + TEN[t] + '</button>' : ''; }).join('') + '</div>' +
        '<article class="paper thi" id="td-to">' + (de.qs.length ? De.deHtml(de, { ma: '', qs: de.qs }, function (q) { return (/^T/.test(q.id) || q.sua ? '' : '<button data-doi="' + q._k + '" title="Đổi câu khác">' + icon('reset') + 'Đổi câu</button>') + '<button data-sua="' + q._k + '">' + icon('edit') + 'Sửa</button><button data-xoa="' + q._k + '" aria-label="Xóa câu này">' + icon('trash') + 'Xóa</button>'; }) : '<p class="t-trong">Đề chưa có câu nào. Bấm "Thêm câu của mình" để gõ hoặc dán đề.</p>') + '</article></div>' +
        '<aside class="td-phai"><section class="card"><h2>Tiêu đề</h2><label class="field"><span>Tên đề</span><input class="input" data-f="ten" value="' + esc(de.ten) + '"></label><label class="field"><span>Môn</span><input class="input" data-f="mon" value="' + esc(de.mon) + '"></label><label class="field"><span>Trường hoặc trung tâm</span><input class="input" data-f="truong" value="' + esc(de.truong) + '" placeholder="Ví dụ: TRƯỜNG THPT NGUYỄN TRÃI"></label><label class="field"><span>Cơ quan quản lí</span><input class="input" data-f="so" value="' + esc(de.so) + '" placeholder="Ví dụ: SỞ GD&amp;ĐT HÀ NỘI"></label><div class="row2"><label class="field"><span>Thời gian (phút)</span><input class="input" inputmode="numeric" data-f="tg" value="' + de.tg + '"></label><label class="field"><span>Cỡ chữ Word</span><select class="input" data-f="co">' + [11, 12, 13].map(function (c) { return '<option' + (de.co === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label></div></section>' +
        '<section class="card"><h2>Trộn mã đề</h2><div class="row2"><label class="field"><span>Số mã đề</span><input class="input" inputmode="numeric" id="x-so" value="' + X.so + '"></label><label class="field"><span>Mã đầu tiên</span><input class="input" inputmode="numeric" id="x-dau" value="' + esc(X.dau) + '"></label></div>' +
        [['cau', 'Trộn thứ tự câu trong từng phần'], ['pa', 'Trộn phương án A, B, C, D'], ['y', 'Trộn các ý a, b, c, d của câu Đúng/Sai'], ['giai', 'Kèm lời giải từng mã đề']].map(function (c) { return '<label class="check"><input type="checkbox" data-x="' + c[0] + '"' + (X[c[0]] ? ' checked' : '') + '> ' + c[1] + '</label>'; }).join('') +
        (thieu ? '<p class="callout warn">Còn ' + thieu + ' câu chưa có đáp án. Bấm Sửa ở câu đó để điền.</p>' : '') +
        '<button class="btn primary block lg" id="x-word"' + (de.qs.length ? '' : ' disabled') + '>' + icon('download') + 'Tải Word và đáp án</button><button class="btn ghost block" id="x-in"' + (de.qs.length ? '' : ' disabled') + '>' + icon('file') + 'In hoặc lưu PDF</button></section>' +
        '<section class="card"><h2>Giao cho học sinh</h2>' + (App.laGv() ? '<button class="btn primary block" id="x-giao"' + (de.qs.length ? '' : ' disabled') + '>' + icon('users') + 'Giao cho lớp của tôi</button><button class="btn ghost block" id="x-phong"' + (de.qs.length ? '' : ' disabled') + '>' + icon('play') + 'Mở phòng làm đề</button><p class="muted small">Hoặc gửi đường dẫn, học sinh không cần tài khoản:</p>' : '<p class="muted small">Học sinh mở đường dẫn là làm được ngay trên điện thoại, chấm điểm và chữa bài tự động.</p>') + '<button class="btn ' + (App.laGv() ? 'ghost' : 'primary') + ' block" id="x-link"' + (de.qs.length ? '' : ' disabled') + '>' + icon('share') + 'Lấy đường dẫn làm online</button><div class="row-gap"><button class="btn ghost" id="x-thu"' + (de.qs.length ? '' : ' disabled') + '>' + icon('play') + 'Làm thử</button><button class="btn ghost" id="x-luu"' + (de.qs.length ? '' : ' disabled') + '>' + icon('folder') + 'Lưu đề</button></div></section></aside></div>';
      noiNut();
    }
    async function kho() { if (!K) K = await layKho({ g: de.g, s: de.s, sach: T.g === de.g && T.s === de.s ? T.sach : 0, bai: T.g === de.g && T.s === de.s ? T.bai : null }); return K.kho; }
    function tim(k) { return de.qs.findIndex(function (q) { return q._k === k; }); }
    function giuCho(f) { var y = window.scrollY; f(); window.scrollTo(0, y); }
    function noiNut() {
      $('#td-ve', el).onclick = async function () { if (de.qs.some(function (q) { return /^T/.test(q.id) || q.sua; }) && !dsLuu().some(function (x) { return x.id === de.id; }) && !(await U.confirmBox('Đề có câu thầy cô tự soạn mà chưa lưu. Bỏ đề này để chọn lại?', 'Bỏ đề', true))) return; T.de = null; App.rerender(); };
      $('#td-go', el).onclick = moGo;
      $$('[data-themk]', el).forEach(function (b) { b.onclick = async function () { var q = boc(await kho(), b.dataset.themk, 1, de.qs)[0]; if (!q) { U.toast('Đã dùng hết câu ' + TEN[b.dataset.themk].toLowerCase() + ' trong phạm vi này.', 'warn'); return; } de.qs.push(gan(q)); giuCho(ve); U.toast('Đã thêm 1 câu vào cuối phần ' + TEN[q.t].toLowerCase() + '.', 'ok'); }; });
      $$('[data-doi]', el).forEach(function (b) { b.onclick = async function () { var i = tim(b.dataset.doi), q = boc(await kho(), de.qs[i].t, 1, de.qs)[0]; if (!q) { U.toast('Kho không còn câu khác cùng dạng trong phạm vi này.', 'warn'); return; } de.qs[i] = gan(q); giuCho(ve); }; });
      $$('[data-xoa]', el).forEach(function (b) { b.onclick = function () { de.qs.splice(tim(b.dataset.xoa), 1); giuCho(ve); }; });
      $$('[data-sua]', el).forEach(function (b) { b.onclick = function () { suaCau(tim(b.dataset.sua)); }; });
      $$('[data-f]', el).forEach(function (i) { i.onchange = function () { var f = i.dataset.f; de[f] = f === 'tg' ? Math.max(0, Math.min(300, parseInt(i.value, 10) || 0)) : f === 'co' ? Number(i.value) : i.value.trim(); if (f === 'so' || f === 'truong') try { localStorage.setItem('bx_dau_de', JSON.stringify({ so: de.so, truong: de.truong })); } catch (e) { /* bỏ qua */ } giuCho(ve); }; });
      $('#x-so', el).onchange = function () { X.so = Math.max(1, Math.min(24, parseInt(this.value, 10) || 1)); this.value = X.so; };
      $('#x-dau', el).onchange = function () { X.dau = (this.value.replace(/\D/g, '') || '101').slice(0, 6); this.value = X.dau; };
      $$('[data-x]', el).forEach(function (c) { c.onchange = function () { X[c.dataset.x] = c.checked; }; });
      function ma() { X.so = Math.max(1, Math.min(24, parseInt($('#x-so', el).value, 10) || 1)); return De.cacMa(de, X); }
      $('#x-word', el).onclick = async function () { var b = this; b.disabled = true; b.innerHTML = icon('hourglass') + 'Đang tạo tệp…'; try { await De.taiWord(de, ma(), X); U.toast('Đã tạo xong ' + X.so + ' mã đề. Mở tệp .zip để lấy đề và đáp án.', 'ok'); } catch (e) { App.fail(e); } b.disabled = false; b.innerHTML = icon('download') + 'Tải Word và đáp án'; };
      $('#x-in', el).onclick = function () { App.S.inDe = { de: gon(de), ds: ma(), giai: X.giai }; App.go('inde'); };
      $('#x-thu', el).onclick = function () { var qs = De.nhom(de.qs).filter(function (n) { return n.t === 'mc' || n.t === 'tf' || n.t === 'sa'; }).reduce(function (a, n) { return a.concat(n.qs); }, []); if (!qs.length) { U.toast('Đề chưa có câu làm được online.', 'warn'); return; } App.startRun({ mode: 'practice', title: de.ten + ', ' + de.mon, qs: qs, limit: de.tg * 60, g: de.g, s: de.s }); };
      $('#x-luu', el).onclick = function () { var a = dsLuu().filter(function (x) { return x.id !== de.id; }); if (ghiLuu([Object.assign(gon(de), { luc: Date.now() })].concat(a))) U.toast('Đã lưu đề trên trình duyệt này.', 'ok'); };
      $('#x-link', el).onclick = guiLink;
      var xg = $('#x-giao', el); if (xg) xg.onclick = function () { App.giaoDe(de); }; var xp = $('#x-phong', el); if (xp) xp.onclick = function () { App.moPhongDe(de); };
    }
    async function guiLink() {
      var bo = de.qs.filter(function (q) { return q.t === 'ord' || q.t === 'match'; }).length, tl = de.qs.filter(function (q) { return De.dapAn(q).indexOf('?') >= 0; }).length;
      if (tl) { U.toast('Còn ' + tl + ' câu chưa có đáp án nên chưa chấm tự động được.', 'warn'); return; }
      if (bo === de.qs.length) { U.toast('Câu sắp xếp và nối cột chỉ dùng cho bản in.', 'warn'); return; }
      var url = App.diaChiTrang() + '#de/' + await De.maHoa(de), nuc = 'Các em làm bài: ' + de.ten + ', ' + de.mon + (de.tg ? ' (' + de.tg + ' phút)' : '') + '. Bấm vào đường dẫn, làm xong bấm "Gửi kết quả cho thầy cô".';
      var m = U.openModal({ title: 'Giao đề cho học sinh', body: '<p>Gửi đường dẫn này vào nhóm Zalo, Messenger của lớp. Cả đề nằm trong đường dẫn nên không hết hạn.</p>' + (bo ? '<p class="callout">' + bo + ' câu sắp xếp, nối cột chỉ có ở bản in, không đưa vào bản online.</p>' : '') + (url.length > 7000 ? '<p class="callout warn">Đề có nhiều câu tự soạn nên đường dẫn dài ' + url.length.toLocaleString('vi-VN') + ' kí tự, một số ứng dụng có thể cắt mất. Thầy cô nên thử mở lại trước khi gửi cả lớp.</p>' : '') + '<textarea class="input mono" rows="3" readonly id="lk">' + esc(url) + '</textarea><div class="row-gap"><button class="btn primary" id="lk-chep">' + icon('copy') + 'Chép đường dẫn</button><button class="btn ghost" id="lk-gui">' + icon('share') + 'Gửi</button><button class="btn ghost" id="lk-qr"' + (url.length > 1800 ? ' disabled title="Đề dài quá, mã QR sẽ khó quét"' : '') + '>Hiện mã QR để chiếu lên bảng</button></div><div id="lk-ma" class="lk-ma"></div>' });
      $('#lk-chep', m.el).onclick = function () { U.copyText(nuc + '\n' + url); };
      $('#lk-gui', m.el).onclick = function () { App.chiaSe({ title: de.ten, text: nuc, url: url }); };
      $('#lk-qr', m.el).onclick = async function () { try { $('#lk-ma', m.el).innerHTML = await App.maQR(url); } catch (e) { U.toast('Chưa tạo được mã QR.', 'bad'); } };
    }
    /* Sửa một câu bằng ô chữ, cùng cách viết với phần tự gõ */
    function suaCau(i) {
      var q = de.qs[i]; if (q.t === 'ord' || q.t === 'match') { U.toast('Câu sắp xếp, nối cột chưa sửa được, thầy cô bấm Đổi câu.', 'warn'); return; }
      var vb = 'Câu 1. ' + q.q + '\n' + (q.t === 'mc' ? q.o.map(function (o, k) { return (k === q.a ? '*' : '') + De.CHU[k] + '. ' + o; }).join('\n') : q.t === 'tf' ? q.o.map(function (o, k) { return 'abcd'[k] + ') ' + o + (q.a[k] === null ? '' : q.a[k] ? ' (Đ)' : ' (S)'); }).join('\n') : 'Đáp án: ' + (q.a || []).join(' hoặc ')) + (q.e ? '\nLời giải: ' + q.e : '');
      var m = U.openModal({ title: 'Sửa câu hỏi', wide: true, body: '<p class="muted small">Đánh dấu * trước phương án đúng. Câu Đúng/Sai ghi (Đ) hoặc (S) cuối mỗi ý. Mũ gõ x^{2}, chỉ số dưới gõ x_{1}.</p><textarea class="input" rows="12" id="sc">' + esc(vb) + '</textarea>', actions: [{ label: 'Hủy', kind: 'ghost' }, { label: 'Lưu câu này', kind: 'primary', onClick: function () { var r = De.docDe($('#sc', m.el).value, de.g, de.s); if (!r.qs.length || r.loi.length) { U.toast(r.loi[0] || 'Chưa đọc được câu hỏi.', 'bad'); return true; } var c = r.qs[0]; if (q.img && c.q) c.img = q.img; c.sua = true; de.qs[i] = gan(c); giuCho(ve); } }] });
    }
    function moGo() {
      var m = U.openModal({ title: 'Thêm câu của mình', wide: true, body: '<p>Gõ hoặc dán từ Word theo mẫu dưới đây, bao nhiêu câu cũng được. Nếu đề có MathType hoặc hình vẽ, dùng <a href="#taode/tron" data-close>Trộn đề từ Word</a> để giữ nguyên.</p><textarea class="input" rows="14" id="go" placeholder="' + esc('Câu 1. Đạo hàm của hàm số y = x^{2} là\nA. x\n*B. 2x\nC. x^{2}\nD. 2\nLời giải: (x^{2})\' = 2x.\n\nCâu 2. Cho hàm số y = x^{3} − 3x.\na) y\' = 3x^{2} − 3. (Đ)\nb) Hàm số đồng biến trên ℝ. (S)\nc) Hàm số có hai điểm cực trị. (Đ)\nd) Giá trị cực đại bằng −2. (S)\n\nCâu 3. Phương trình x + 5 = 8 có nghiệm x bằng bao nhiêu?\nĐáp án: 3') + '"></textarea><div class="row-gap"><button class="linkish" id="go-mau">Điền thử mẫu</button><span class="muted small">Dấu * đứng trước phương án đúng, hoặc để bảng "Đáp án" 1A 2B… ở cuối.</span></div><div id="go-kq"></div>',
        actions: [{ label: 'Đóng', kind: 'ghost' }, { label: 'Thêm vào đề', kind: 'primary', onClick: function () { var r = De.docDe($('#go', m.el).value, de.g, de.s), tot = r.qs.filter(function (q) { return q.q && (q.t !== 'mc' || q.o.length > 1) && (q.t !== 'tf' || q.o.length === 4); }); if (!tot.length) { $('#go-kq', m.el).innerHTML = '<p class="callout warn">Chưa thấy câu nào. Mỗi câu cần bắt đầu bằng "Câu 1.", "Câu 2."…</p>'; return true; } de.qs = de.qs.concat(tot.map(gan)); ve(); U.toast('Đã thêm ' + tot.length + ' câu.' + (r.loi.length ? ' Còn ' + r.loi.length + ' chỗ cần xem lại.' : ''), r.loi.length ? 'warn' : 'ok'); } }] });
      var o = $('#go', m.el), kq = $('#go-kq', m.el);
      $('#go-mau', m.el).onclick = function () { o.value = o.placeholder; xem(); };
      function xem() { if (!o.value.trim()) { kq.innerHTML = ''; return; } var r = De.docDe(o.value, de.g, de.s), n = De.nhom(r.qs).map(function (x) { return x.qs.length + ' câu ' + TEN[x.t].toLowerCase(); }).join(', '); kq.innerHTML = '<p class="callout' + (r.loi.length ? ' warn' : '') + '">' + (r.qs.length ? 'Đọc được ' + n + '.' : 'Chưa thấy câu nào.') + (r.loi.length ? '<br>' + r.loi.slice(0, 5).map(esc).join('<br>') : '') + '</p>'; }
      var h; o.oninput = function () { clearTimeout(h); h = setTimeout(xem, 250); };
    }
    ve();
    if (T.moGo) { T.moGo = false; moGo(); }
  }

  /* ---------- Đề đã lưu ---------- */
  function veLuu(el) {
    var a = dsLuu();
    el.innerHTML = a.length ? '<div class="doclist">' + a.map(function (d, i) { return '<article class="doc"><span class="doc-ic">' + icon('exam') + '</span><div class="doc-main"><h3>' + esc(d.ten) + '</h3><p class="muted small">' + esc(d.mon) + ', ' + d.qs.length + ' câu' + (d.tg ? ', ' + d.tg + ' phút' : '') + ', lưu ' + esc(U.dt(d.luc, true)) + '</p></div><div class="doc-act row-gap"><button class="btn primary sm" data-mo="' + i + '">Mở</button><button class="icon-btn danger" data-xl="' + i + '" aria-label="Xóa đề này">' + icon('trash') + '</button></div></article>'; }).join('') + '</div><p class="muted small">Đề lưu trên trình duyệt này. Xóa dữ liệu duyệt web sẽ mất đề, thầy cô nên tải bản Word để giữ lâu dài.</p>' : '<div class="empty">Chưa có đề nào được lưu. Tạo một đề rồi bấm "Lưu đề".</div>';
    $$('[data-mo]', el).forEach(function (b) { b.onclick = function () { var d = a[Number(b.dataset.mo)], T = trangThai(); T.de = Object.assign({}, d, { qs: d.qs.map(gan) }); T.g = d.g || T.g; T.s = d.s || T.s; T.sach = 0; T.bai = null; App.go('taode'); }; });
    $$('[data-xl]', el).forEach(function (b) { b.onclick = async function () { if (await U.confirmBox('Xóa đề "' + a[Number(b.dataset.xl)].ten + '"?', 'Xóa', true)) { a.splice(Number(b.dataset.xl), 1); ghiLuu(a); App.rerender(); } }; });
  }

  /* Mở một đề có sẵn (ví dụ đề mới mỗi ngày) trong trang Tạo đề để sửa, in, tải Word */
  App.moTrongTaoDe = function (d) { var T = trangThai(), dau = {}; try { dau = JSON.parse(localStorage.getItem('bx_dau_de') || '{}'); } catch (e) { /* bỏ qua */ } T.de = { id: 'd' + Date.now().toString(36), ten: d.ten, mon: d.mon, g: d.g, s: d.s, tg: d.tg, co: 12, so: dau.so || '', truong: dau.truong || '', qs: d.qs.map(function (q) { return gan(/~|^V:/.test(q.id) ? Object.assign({}, q, { sua: true }) : q); }) }; T.g = d.g; T.s = d.s; T.sach = 0; T.bai = null; App.go('taode'); };

  /* ---------- Bản in: #inde ---------- */
  App.views.inde = async function (main) {
    var X = App.S.inDe; if (!X) { App.go('taode'); return; } U.mon(X.de.s);
    main.innerHTML = '<div class="page print-page"><div class="print-bar no-print"><button class="btn ghost" id="pr-back">' + icon('left') + 'Quay lại</button><button class="btn primary" id="pr-go">' + icon('download') + 'In hoặc lưu PDF</button><span class="muted small">Trong hộp thoại in, chọn "Lưu dưới dạng PDF" để có tệp PDF.</span></div>' +
      X.ds.map(function (v, i) { return '<article class="paper thi' + (i ? ' p-sang' : '') + '">' + De.deHtml(X.de, v) + '</article>'; }).join('') +
      '<article class="paper thi p-sang"><h1>Đáp án</h1><p>' + esc(X.de.ten) + ', ' + esc(X.de.mon) + '</p>' + De.bangDapAn(X.ds) + '</article>' + (X.giai ? X.ds.map(function (v) { return '<article class="paper thi p-sang"><h1>Lời giải mã đề ' + esc(v.ma) + '</h1>' + De.loiGiaiHtml(v) + '</article>'; }).join('') : '') + '</div>';
    $('#pr-back', main).onclick = function () { App.go('taode'); };
    $('#pr-go', main).onclick = function () { window.print(); };
  };

  /* Mã QR: chỉ tải thư viện khi cần */
  App.maQR = function (chuoi) {
    return new Promise(function (ok, loi) {
      function ve() { var q = window.qrcode(0, 'L'); q.addData(chuoi); q.make(); var n = q.getModuleCount(), d = ''; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + 2) + ' ' + (r + 2) + 'h1v1h-1z'; ok('<svg viewBox="0 0 ' + (n + 4) + ' ' + (n + 4) + '" shape-rendering="crispEdges" role="img" aria-label="Mã QR mở đề"><rect width="100%" height="100%" fill="#fff"/><path fill="#0f2a1e" d="' + d + '"/></svg>'); }
      if (window.qrcode) return ve();
      var s = document.createElement('script'); s.src = 'js/qrcode.js'; s.onload = function () { try { ve(); } catch (e) { loi(e); } }; s.onerror = loi; document.head.appendChild(s);
    });
  };
})();
