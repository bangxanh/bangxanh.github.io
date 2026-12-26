/* Bảng Xanh – khu Trò chơi (#trochoi, #trochoi/<mã>): câu hỏi lấy từ kho của đúng lớp, đúng môn. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, D = App.D, esc = U.esc, fmt = U.fmt, icon = U.icon, $ = U.$, $$ = U.$$;
  var CHU = ['A', 'B', 'C', 'D'];
  var TRO = [
    { id: 'dua-thuyen', tu: 1, den: 12, m: 'moi', ten: 'Đua thuyền rồng', mo: 'Trả lời đúng và nhanh để thuyền lướt lên trước. Đua online tới 45 bạn, hoặc đua với máy.', mon: 1, on: 1, nhan: 'Mọi môn', mau: '#0b7f8f' },
    { id: 'rung-chuong', tu: 1, den: 12, m: 'moi', ten: 'Rung chuông vàng', mo: 'Trả lời sai là dừng cuộc chơi. Ai trụ lại cuối cùng thì rung chuông vàng.', mon: 1, on: 1, nhan: 'Mọi môn', mau: '#a8761a' },
    { id: 'dau-tinh-nham', tu: 1, den: 12, m: 'toan', ten: 'Đấu tính nhẩm', mo: 'Cùng một loạt phép tính, ai đúng nhiều hơn thì thắng. Mỗi lớp một độ khó.', on: 1, nhan: 'Toán', mau: '#3d63b8' },
    { id: 'xep-chu', tu: 2, den: 12, m: 'anh', ten: 'Xếp chữ thành từ', mo: 'Nhìn nghĩa, xếp các chữ cái thành từ tiếng Anh đúng với bài đang học.', on: 1, nhan: 'Tiếng Anh', mau: '#a8407c' },
    { id: 'tuc-ngu', tu: 2, den: 12, m: 'van', ten: 'Xếp câu tục ngữ', mo: 'Ghép các mảnh thành câu tục ngữ, ca dao đúng.', on: 1, nhan: 'Ngữ văn', mau: '#b5522d' },
    { id: 'ai-viet', tu: 6, den: 12, m: 'van', ten: 'Ai viết tác phẩm này?', mo: 'Nối tác phẩm với tác giả, từ Dế Mèn tới Truyện Kiều.', on: 1, nhan: 'Ngữ văn', mau: '#8a3f5c' },
    { id: 'dong-thoi-gian', tu: 4, den: 12, m: 'sudia', ten: 'Dòng thời gian', mo: 'Xếp các sự kiện lịch sử từ sớm nhất đến muộn nhất.', on: 1, nhan: 'Lịch sử', mau: '#8a5a2b' },
    { id: 'ban-do', tu: 4, den: 12, m: 'sudia', ten: 'Tìm trên bản đồ', mo: 'Bấm đúng chỗ trên bản đồ Việt Nam và thế giới. Càng gần càng nhiều điểm.', on: 1, nhan: 'Địa lí', mau: '#2d7d6b' },
    { id: 'ban-dich', tu: 8, den: 12, m: 'khtn', ten: 'Bắn trúng đích', mo: 'Chọn góc bắn để đạn rơi đúng cờ, theo đúng chuyển động ném xiên.', on: 1, nhan: 'Vật lí', mau: '#4d5f6e' },
    { id: 'can-bang', tu: 8, den: 12, m: 'khtn', ten: 'Cân bằng phương trình', mo: 'Tìm hệ số đúng cho phương trình hóa học, từ lớp 8 đến lớp 12.', on: 1, nhan: 'Hóa học', mau: '#6a4fa3' },
    { id: 'phan-nhom', tu: 1, den: 12, m: 'khtn', ten: 'Phân nhóm sinh vật', mo: 'Xếp con vật, cây cối, bộ phận cơ thể, món ăn vào đúng nhóm.', on: 1, nhan: 'Sinh học', mau: '#3f7f34' },
    { id: 'ca-ro', tu: 1, den: 12, m: 'co', ten: 'Cờ ca-rô', mo: 'Năm quân liền một hàng là thắng. Chơi online với bạn, hai người một máy, hoặc với máy.', on: 1, co: 1, nhan: 'Tư duy', mau: '#2f6fb8' },
    { id: 'o-an-quan', tu: 2, den: 12, m: 'co', ten: 'Ô ăn quan', mo: 'Trò chơi dân gian: rải sỏi, tính trước vài bước để ăn quan. Online, hai người hoặc với máy.', on: 1, co: 1, nhan: 'Tư duy', mau: '#a8652a' },
    { id: 'leo-nui', tu: 1, den: 12, m: 'mot', ten: 'Leo đỉnh Fansipan', mo: 'Trả lời đúng 12 câu để cắm cờ trên đỉnh. Có 3 dây an toàn và 3 quyền trợ giúp.', mon: 1, mau: '#2b7fb8' },
    { id: 'dung-sai', tu: 2, den: 12, m: 'mot', ten: 'Đúng hay sai 60 giây', mo: 'Đọc nhanh, bấm nhanh. Đúng liền 5 câu được thêm giờ.', mon: 1, mau: '#2f8f5b' },
    { id: 'mua-tinh', tu: 1, den: 9, m: 'mot', ten: 'Mưa phép tính', mo: 'Gõ kết quả trước khi giọt mưa chạm đất. Càng chơi mưa càng nhanh.', mau: '#4a5fc1' },
    { id: 'lat-the', tu: 1, den: 12, m: 'mot', ten: 'Lật thẻ tìm cặp', mo: 'Nhớ vị trí và lật hai thẻ đi với nhau: từ và nghĩa, phép tính và kết quả.', mon: 1, mau: '#b8486b' },
    { id: 'doan-tu', tu: 3, den: 12, m: 'mot', ten: 'Bông hoa chữ cái', mo: 'Đoán từ Tiếng Anh theo nghĩa. Đoán sai một chữ, hoa rụng một cánh.', mau: '#2f8f5b' },
    { id: 'keo-co', tu: 1, den: 12, m: 'doi', ten: 'Kéo co hai đội', mo: 'Hai đội cùng trả lời trên một màn hình. Đúng thì kéo dây về phía mình.', mon: 1, lop: 1, mau: '#c4622d' },
    { id: 'o-bi-mat', tu: 2, den: 12, m: 'doi', ten: 'Ô số bí mật', mo: 'Các đội lần lượt mở ô, có ô thưởng và ô mất lượt. Hợp để ôn bài cả lớp.', mon: 1, lop: 1, mau: '#7a4fb0' },
    { id: 'vong-quay', tu: 1, den: 12, m: 'doi', ten: 'Vòng quay gọi tên', mo: 'Quay ngẫu nhiên một bạn lên bảng, hoặc chia nhóm trong một lần bấm.', lop: 1, mau: '#c79a1e' },
    { id: 'nuoc-rut', tu: 1, den: 12, m: 'moi', ten: 'Nước rút kiến thức', mo: 'Cùng một loạt câu, ai làm đúng nhiều hơn trong 90 giây thì thắng.', mon: 1, on: 1, nhan: 'Mọi môn', mau: '#b5522d' },
    { id: 'dem-nhanh', tu: 1, den: 2, m: 'toan', ten: 'Đếm nhanh', mo: 'Nhìn tranh, đếm thật nhanh rồi chọn số.', on: 1, nhan: 'Toán', mau: '#2f8f5b' },
    { id: 'dong-ho', tu: 2, den: 5, m: 'toan', ten: 'Đồng hồ điểm giờ', mo: 'Nhìn kim ngắn, kim dài rồi chọn đúng giờ.', on: 1, nhan: 'Toán', mau: '#2b6f9e' },
    { id: 'phan-so', tu: 3, den: 7, m: 'toan', ten: 'Phân số bằng hình', mo: 'Phần tô màu bằng phân số nào?', on: 1, nhan: 'Toán', mau: '#b5522d' },
    { id: 'so-sanh', tu: 1, den: 9, m: 'toan', ten: 'So sánh nhanh', mo: 'Bấm dấu >, = hoặc < thật nhanh. Từ số tự nhiên tới căn bậc hai.', on: 1, nhan: 'Toán', mau: '#7a4fb0' },
    { id: 'day-so', tu: 1, den: 12, m: 'toan', ten: 'Dãy số bí ẩn', mo: 'Tìm quy luật rồi chọn số tiếp theo của dãy.', on: 1, nhan: 'Toán', mau: '#33527d' },
    { id: 'do-goc', tu: 4, den: 9, m: 'toan', ten: 'Ước lượng góc', mo: 'Nhìn góc rồi đoán số đo. Càng gần càng nhiều điểm.', on: 1, nhan: 'Toán', mau: '#3d63b8' },
    { id: 'nghe-tu', tu: 1, den: 12, m: 'anh', ten: 'Nghe và chọn', mo: 'Nghe từ tiếng Anh rồi chọn đúng từ, đúng nghĩa.', on: 1, nhan: 'Tiếng Anh', mau: '#8a2f5a' },
    { id: 'noi-tu', tu: 1, den: 12, m: 'anh', ten: 'Nối từ với nghĩa', mo: 'Nối bốn từ tiếng Anh của lớp em với nghĩa tiếng Việt.', on: 1, nhan: 'Tiếng Anh', mau: '#1f6b46' },
    { id: 'xep-cau', tu: 2, den: 12, m: 'anh', ten: 'Xếp câu tiếng Anh', mo: 'Sắp các từ thành câu đúng theo ngữ pháp đang học.', on: 1, nhan: 'Tiếng Anh', mau: '#8a6410' },
    { id: 'vua-tieng-viet', tu: 2, den: 12, m: 'van', ten: 'Vua tiếng Việt', mo: 'Đọc gợi ý, ghép các chữ cái bị xáo thành từ đúng.', on: 1, nhan: 'Tiếng Việt', mau: '#7d1f2b' },
    { id: 'bat-loi', tu: 1, den: 9, m: 'van', ten: 'Bắt lỗi chính tả', mo: 'Chữ nào viết đúng, chữ nào viết sai? Lớp 1 thì tìm vần, tìm âm.', on: 1, nhan: 'Tiếng Việt', mau: '#2a5a7d' },
    { id: 'doan-nam', tu: 5, den: 12, m: 'sudia', ten: 'Đoán năm lịch sử', mo: 'Kéo mốc tới đúng năm xảy ra sự kiện.', on: 1, nhan: 'Lịch sử', mau: '#8a5a2b' },
    { id: 'co-nuoc', tu: 1, den: 12, m: 'sudia', ten: 'Nhìn cờ đoán nước', mo: '31 quốc kì, chọn đúng tên nước.', on: 1, nhan: 'Địa lí', mau: '#2b7f9e' },
    { id: 'thu-do', tu: 5, den: 12, m: 'sudia', ten: 'Nối nước với thủ đô', mo: 'Nối bốn nước với đúng thủ đô.', on: 1, nhan: 'Địa lí', mau: '#3c5596' },
    { id: 'chuoi-thuc-an', tu: 3, den: 12, m: 'khtn', ten: 'Chuỗi thức ăn, vòng đời', mo: 'Cỏ, châu chấu, ếch, rắn… Bấm đúng thứ tự ai ăn ai, ai lớn lên thành gì.', on: 1, nhan: 'Sinh học', mau: '#3f7f34' },
    { id: 'don-bay', tu: 4, den: 9, m: 'khtn', ten: 'Đòn bẩy thăng bằng', mo: 'Đặt quả cân vào vạch nào để đòn bẩy nằm ngang?', on: 1, nhan: 'Vật lí', mau: '#7c5030' },
    { id: 'guong', tu: 7, den: 12, m: 'khtn', ten: 'Tia sáng và gương', mo: 'Xoay tia phản xạ theo đúng định luật phản xạ ánh sáng.', on: 1, nhan: 'Vật lí', mau: '#22334d' },
    { id: 'lap-cong-thuc', tu: 7, den: 12, m: 'khtn', ten: 'Lập công thức hóa học', mo: 'Biết hóa trị, chọn chỉ số để có công thức đúng.', on: 1, nhan: 'Hóa học', mau: '#6a4fa3' },
    { id: 'nguyen-to', tu: 7, den: 12, m: 'khtn', ten: 'Nối kí hiệu nguyên tố', mo: 'H, Na, Fe là nguyên tố nào? Tên gọi theo sách mới.', on: 1, nhan: 'Hóa học', mau: '#20545c' },
    { id: 'co-vua', tu: 3, den: 12, m: 'co', ten: 'Cờ vua', mo: 'Chơi với máy ba mức, hai bạn một máy, hoặc mở phòng online.', on: 1, co: 1, nhan: 'Tư duy', mau: '#6e4a26' },
    { id: 'co-lat', tu: 2, den: 12, m: 'co', ten: 'Cờ lật', mo: 'Kẹp quân bạn giữa hai quân mình để lật thành màu của mình.', on: 1, co: 1, nhan: 'Tư duy', mau: '#1f6b46' },
    { id: 'bon-quan', tu: 1, den: 12, m: 'co', ten: 'Bốn quân thẳng hàng', mo: 'Thả quân vào cột, ai có bốn quân liền nhau trước thì thắng.', on: 1, co: 1, nhan: 'Tư duy', mau: '#2a5fa8' },
    { id: 'sudoku', tu: 1, den: 12, m: 'mot', ten: 'Sudoku', mo: 'Bàn 4 × 4, 6 × 6, 9 × 9. Mỗi lần một đề mới, chỉ có một lời giải.', nhan: 'Tư duy', mau: '#33604a' },
    { id: 'ghep-so', tu: 2, den: 12, m: 'mot', ten: 'Ghép số 2048', mo: 'Dồn các ô, hai số giống nhau thì cộng lại. Tới được 2048 không?', nhan: 'Tư duy', mau: '#a8652a' }
  ];
  var don = null; // dọn đồng hồ của trò đang chơi khi rời trang
  window.addEventListener('hashchange', function () { if (don) { var f = don; don = null; f(); } });

  /* ---------- Âm thanh ngắn tự tạo ---------- */
  var ac = null, tat = false; try { tat = localStorage.getItem('bx_tat_tieng') === '1'; } catch (e) { /* bỏ qua */ }
  function am(kieu) {
    if (tat) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      var not = { dung: [[660, 0, .09], [880, .09, .16]], sai: [[220, 0, .12], [165, .12, .2]], lat: [[520, 0, .05]], quay: [[900, 0, .025]], thang: [[523, 0, .12], [659, .12, .12], [784, .24, .12], [1047, .36, .34]] }[kieu] || [];
      not.forEach(function (n) { var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + n[1]; o.type = kieu === 'sai' ? 'triangle' : 'sine'; o.frequency.value = n[0]; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + n[2]); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + n[2] + .03); });
    } catch (e) { /* máy không phát được */ }
  }
  function phaoGiay(el) { var h = '', m = ['#f2cf63', '#ef7d6b', '#6cc5e8', '#8fd19e', '#fff']; for (var i = 0; i < 36; i++) h += '<i style="left:' + Math.random() * 100 + '%;background:' + m[i % 5] + ';animation-delay:' + (Math.random() * .7).toFixed(2) + 's;transform:rotate(' + Math.round(Math.random() * 360) + 'deg)"></i>'; var d = document.createElement('div'); d.className = 'phao'; d.innerHTML = h; el.appendChild(d); setTimeout(function () { d.remove(); }, 3800); }

  /* ---------- Kho câu hỏi ---------- */
  function cauHinh() { return App.S.tro || (App.S.tro = { g: App.user.grade || 5, s: 'toan' }); }
  function monCo(g) { return App.SUBJ_KEYS.filter(function (s) { return ((D.curriculum[String(g)] || {})[s] || []).length; }); }
  async function layCau(g, s) {
    var data = await App.Lessons.load(g, s), co = {}, ds = App.Lessons.allQuestions(data).concat((D.questions || []).filter(function (q) { return q.g === g && q.s === s; }));
    if (App.Sinh) App.mauTheo(App.Lessons.flat(data).map(function (x) { return { id: x.l.id }; }), Math.random).forEach(function (m) { if (m.t === 'mc') for (var i = 0; i < 6; i++) { var q = App.Sinh.dung(m.m, 1 + Math.floor(Math.random() * 99998), m.b); if (q) ds.push(q); } });
    ds = ds.filter(function (q) { if (q.t !== 'mc' || q.o.length < 2 || q.o.length > 4 || co[q.q + q.o.join()]) return false; co[q.q + q.o.join()] = 1; return true; });
    var gonN = ds.filter(function (q) { return q.q.length <= 130 && q.o.every(function (o) { return o.length <= 48; }); });
    ds = U.shuffle(gonN.length >= 16 ? gonN : ds);
    return ds.map(function (q) { if (App.De.giuThuTu(q.o)) return q; var p = U.shuffle(q.o.map(function (_, i) { return i; })); return Object.assign({}, q, { o: p.map(function (k) { return q.o[k]; }), a: p.indexOf(q.a) }); });
  }
  /* Lấy câu lần lượt, hết thì xáo lại */
  function nguon(ds) { var i = 0, a = ds.slice(); return function () { if (i >= a.length) { a = U.shuffle(a); i = 0; } return a[i++]; }; }
  var CAP12 = [['(x^{n})\'', 'n·x^{n−1}'], ['(sin x)\'', 'cos x'], ['(cos x)\'', '−sin x'], ['(ln x)\'', '1/x'], ['(e^{x})\'', 'e^{x}'], ['(tan x)\'', '1/cos²x'], ['∫ cos x dx', 'sin x + C'], ['∫ sin x dx', '−cos x + C'], ['∫ x dx', 'x²/2 + C'], ['∫ dx', 'x + C'], ['(√x)\'', '1/(2√x)'], ['∫ e^{x} dx', 'e^{x} + C'], ['(1/x)\'', '−1/x²'], ['(uv)\'', 'u\'v + uv\''], ['∫ 1/x dx', 'ln|x| + C']];
  async function layCap(g, s) {
    if (g === 12 && s === 'toan') return U.shuffle(CAP12.map(function (c) { return { o: c[0], r: c[1] }; }));
    var data = await App.Lessons.load(g, s), ds = []; App.Lessons.flat(data).forEach(function (x) { (x.l.qs || []).forEach(function (q) { if (q.t === 'match' && q.o.every(function (o, k) { return o.length <= 42 && q.r[k].length <= 46; })) ds.push(q); }); });
    var co = {}, ra = []; U.shuffle(ds).forEach(function (q) { q.o.forEach(function (o, k) { var a = U.plain(o), b = U.plain(q.r[k]); if (co[a] || co[b] || a === b) return; co[a] = co[b] = 1; ra.push({ o: o, r: q.r[k] }); }); });
    return ra;
  }
  /* them: { hang, nguoi } khi chơi online, { thang: 5 | 10 | 15 } khi thắng máy */
  async function luuKq(ten, dung, tong, t0, them) {
    if (!tong) return; var c = cauHinh();
    var row = Object.assign({ kind: 'game', title: 'Trò chơi: ' + ten, g: c.g, s: '', score: Math.round(dung / tong * 1000) / 100, correct: dung, count: tong, duration: Math.round((Date.now() - t0) / 1000) }, them || {}), gt = App.tinhDiem('results', row).gt;
    if (!App.isAdmin()) setTimeout(function () { var e = $('[data-gt]'); if (e) { e.hidden = !gt; e.textContent = '+' + gt + ' điểm giải trí'; } else if (gt) U.toast('+' + gt + ' điểm giải trí', 'ok'); }, 0);
    try { await App.store.create('results', row); if (App.capNhatPhan) App.capNhatPhan(); } catch (e) { /* không lưu được thì vẫn chơi tiếp */ }
  }
  function kyLuc(id, v, thap) { var k = 'bx_kl_' + id, c = null; try { c = localStorage.getItem(k); c = c === null ? null : Number(c); if (v !== undefined && (c === null || (thap ? v < c : v > c))) { localStorage.setItem(k, v); return { moi: c !== null, v: v }; } } catch (e) { /* bỏ qua */ } return { moi: false, v: c }; }

  /* ---------- Tranh ---------- */
  var TRANH = {
    'rung-chuong': '<rect width="320" height="180" fill="#5a3d12"/><path d="M160 0L40 180h240z" fill="#8a5f1c"/><path d="M160 0L100 180h120z" fill="#b98427"/><g transform="translate(160 84)"><path d="M-46 40c8-8 8-24 10-44C-33-32-20-50 0-50s33 18 36 46c2 20 2 36 10 44z" fill="#f6cf52" stroke="#a8761a" stroke-width="4"/><circle cy="-56" r="8" fill="none" stroke="#a8761a" stroke-width="5"/><circle cy="50" r="10" fill="#a8761a"/><path d="M-22-6c2-16 8-26 16-32" stroke="#fff6d0" stroke-width="6" fill="none" stroke-linecap="round"/></g><path d="M84 66c-10 14-10 34 0 48M66 54c-16 22-16 50 0 72M236 66c10 14 10 34 0 48M254 54c16 22 16 50 0 72" fill="none" stroke="#f6cf52" stroke-width="6" stroke-linecap="round"/>',
    'dau-tinh-nham': '<rect width="320" height="180" fill="#cfdcf5"/><g font-family="Patrick Hand,sans-serif" text-anchor="middle"><rect x="26" y="26" width="120" height="86" rx="14" fill="#fff" stroke="#3d63b8" stroke-width="5"/><text x="86" y="84" font-size="42" fill="#27437f">7 × 8</text><rect x="174" y="26" width="120" height="86" rx="14" fill="#fff" stroke="#c4622d" stroke-width="5"/><text x="234" y="84" font-size="42" fill="#8f3f16">7 × 8</text></g><path d="M150 132l20-34-4 26h14l-22 38 4-30z" fill="#f2c33b" stroke="#8a6410" stroke-width="3" stroke-linejoin="round"/><path d="M26 148h108M186 148h108" stroke="#9db3e0" stroke-width="12" stroke-linecap="round"/><path d="M26 148h82" stroke="#3d63b8" stroke-width="12" stroke-linecap="round"/><path d="M186 148h58" stroke="#c4622d" stroke-width="12" stroke-linecap="round"/>',
    'xep-chu': '<rect width="320" height="180" fill="#f3d3e6"/><g font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="34" text-anchor="middle" fill="#5d1e44"><g transform="translate(62 62) rotate(-9)"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="#fff"/><text y="12">s</text></g><g transform="translate(130 46) rotate(7)"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="#fff"/><text y="12">h</text></g><g transform="translate(196 60) rotate(-5)"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="#fff"/><text y="12">c</text></g><g transform="translate(262 48) rotate(10)"><rect x="-27" y="-27" width="54" height="54" rx="10" fill="#fff"/><text y="12">l</text></g></g><g fill="none" stroke="#a8407c" stroke-width="5" stroke-linecap="round"><path d="M34 146h34M80 146h34M126 146h34M172 146h34M218 146h34M264 146h26"/></g><g font-family="Be Vietnam Pro,sans-serif" font-weight="700" font-size="30" text-anchor="middle" fill="#a8407c"><text x="51" y="136">s</text><text x="97" y="136">c</text><text x="143" y="136">h</text></g>',
    'tuc-ngu': '<rect width="320" height="180" fill="#f7dcc4"/><g fill="#fffaf0" stroke="#b5522d" stroke-width="4" stroke-linejoin="round"><path d="M28 34h92l12 18-12 18H28z"/><path d="M146 34h134v36H146l12-18z"/><path d="M28 102h118l12 18-12 18H28z"/><path d="M172 102h108v36H172l12-18z"/></g><g font-family="Patrick Hand,sans-serif" font-size="24" fill="#7a3216" text-anchor="middle"><text x="74" y="60">Có công</text><text x="218" y="60">mài sắt,</text><text x="86" y="128">có ngày</text><text x="230" y="128">nên kim.</text></g>',
    'ai-viet': '<rect width="320" height="180" fill="#ead0db"/><g transform="translate(96 92) rotate(-6)"><path d="M-62-52h58c4 0 6 3 6 7v98c0-4-3-6-6-6h-58zM66-52H8c-4 0-6 3-6 7v98c0-4 3-6 6-6h58z" fill="#fffaf3" stroke="#8a3f5c" stroke-width="4"/><path d="M-50-34h38M-50-18h38M-50-2h28M16-34h38M16-18h38M16-2h28" stroke="#cda3b4" stroke-width="5" stroke-linecap="round"/></g><path d="M196 146c10-56 38-92 86-112-8 46-32 78-72 92z" fill="#8a3f5c"/><path d="M194 152c14-44 40-76 72-100" stroke="#f3dbe5" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M178 158h84" stroke="#5e2740" stroke-width="5" stroke-linecap="round"/>',
    'dong-thoi-gian': '<rect width="320" height="180" fill="#efdcc0"/><path d="M20 104h280" stroke="#8a5a2b" stroke-width="8" stroke-linecap="round"/><path d="M292 90l16 14-16 14z" fill="#8a5a2b"/><g fill="#fff8ea" stroke="#8a5a2b" stroke-width="5"><circle cx="62" cy="104" r="14"/><circle cx="142" cy="104" r="14"/><circle cx="224" cy="104" r="14"/></g><g font-family="Patrick Hand,sans-serif" font-size="30" text-anchor="middle" fill="#6b3f17"><text x="62" y="152">938</text><text x="142" y="152">1010</text><text x="224" y="152">1945</text></g><path d="M44 78c6-22 30-22 36 0zM120 78V54l22-14 22 14v24zM208 78V34h4l34 10-34 12v22z" fill="#c0392b"/>',
    'ban-do': '<rect width="320" height="180" fill="#a9dcd6"/><path d="M130 6c22 2 48 8 52 22-10 12-22 18-20 32 10 16 28 26 30 46 0 20-14 34-32 48-8 8-18 14-24 12 2-10 12-18 18-28 10-16 12-30 0-44-12-16-28-26-26-42 0-14-20-20-22-32 6-10 14-14 24-14z" fill="#f2e3b6" stroke="#2d7d6b" stroke-width="4" stroke-linejoin="round"/><g fill="#f2e3b6" stroke="#2d7d6b" stroke-width="2"><circle cx="238" cy="70" r="4"/><circle cx="248" cy="78" r="3"/><circle cx="256" cy="130" r="4"/><circle cx="268" cy="124" r="3"/><circle cx="246" cy="140" r="3"/></g><path d="M186 84c-12 0-20 8-20 19 0 13 20 28 20 28s20-15 20-28c0-11-8-19-20-19z" fill="#d4452f" stroke="#fff" stroke-width="3"/><circle cx="186" cy="103" r="7" fill="#fff"/>',
    'ban-dich': '<rect width="320" height="180" fill="#cfdbe4"/><path d="M0 142h320v38H0z" fill="#8fa56f"/><path d="M52 136C104 20 196 14 262 138" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="3 13" stroke-linecap="round"/><circle cx="200" cy="52" r="10" fill="#33424e"/><g transform="translate(44 140) rotate(-48)"><rect x="-12" y="-13" width="66" height="26" rx="10" fill="#33424e"/></g><circle cx="42" cy="142" r="18" fill="#6b4a2a" stroke="#3e2a16" stroke-width="4"/><ellipse cx="264" cy="146" rx="32" ry="10" fill="#fff"/><ellipse cx="264" cy="146" rx="18" ry="6" fill="#d4452f"/><path d="M264 146V92" stroke="#6b4a2a" stroke-width="5"/><path d="M264 92l34 12-34 12z" fill="#d4452f"/>',
    'can-bang': '<rect width="320" height="180" fill="#dcd2f0"/><path d="M160 34v106M118 146h84" stroke="#4a3580" stroke-width="7" stroke-linecap="round"/><path d="M66 56l188-10" stroke="#4a3580" stroke-width="7" stroke-linecap="round"/><path d="M34 104h64a32 18 0 0 1-64 0zM222 94h64a32 18 0 0 1-64 0z" fill="#6a4fa3"/><path d="M66 58L38 104M66 58l28 46M254 48l-28 46M254 48l28 46" stroke="#4a3580" stroke-width="3"/><g fill="#e4572e"><circle cx="58" cy="90" r="13"/></g><g fill="#fff"><circle cx="78" cy="94" r="9"/></g><g><circle cx="246" cy="80" r="13" fill="#e4572e"/><circle cx="234" cy="70" r="8" fill="#fff"/><circle cx="260" cy="70" r="8" fill="#fff"/></g>',
    'phan-nhom': '<rect width="320" height="180" fill="#d3e8c8"/><g fill="none" stroke="#3f7f34" stroke-width="5"><path d="M34 100h76v52a10 10 0 0 1-10 10H44a10 10 0 0 1-10-10zM122 100h76v52a10 10 0 0 1-10 10h-56a10 10 0 0 1-10-10zM210 100h76v52a10 10 0 0 1-10 10h-56a10 10 0 0 1-10-10z" fill="#fff"/></g><path d="M44 60c14-18 38-18 50 0-12 18-36 18-50 0zM94 60l16-12v24z" fill="#3a78b8"/><circle cx="58" cy="57" r="3" fill="#fff"/><path d="M160 86V54M160 62c-18 0-24-12-24-22 16 0 24 8 24 22zM160 56c0-16 10-24 26-24 0 14-8 24-26 24z" stroke="#3f7f34" stroke-width="4" fill="#5fae4e"/><path d="M226 74c0-20 14-30 30-26l14-12-2 18c6 14-4 30-22 30-12 0-20-4-20-10z" fill="#d98a2b"/><circle cx="256" cy="58" r="3.500" fill="#33261c"/>',
    'dua-thuyen': '<rect width="320" height="180" fill="#bfe6ea"/><path d="M0 62q40-16 80 0t80 0 80 0 80 0v118H0z" fill="#2a9aa8"/><path d="M0 104q40-12 80 0t80 0 80 0 80 0v76H0z" fill="#157f8d"/><path d="M0 146q40-10 80 0t80 0 80 0 80 0v34H0z" fill="#0d6673"/><g transform="translate(38 40) scale(1.150)"><path d="M8 25c26 11 72 11 94 0l7-13c4-6 9-5 9 0-1 9-10 24-22 27-20 5-56 5-76 0C11 36 7 31 8 25z" fill="#c0392b"/><path d="M104 14c1-8 8-12 13-8l-4 4 6 3c-2 5-9 6-15 1z" fill="#f2cf63"/><path d="M18 31h78" stroke="#f2cf63" stroke-width="2.200" stroke-dasharray="5 5"/><g fill="#33261c"><circle cx="30" cy="14" r="5"/><circle cx="50" cy="14" r="5"/><circle cx="70" cy="14" r="5"/><path d="M24 27c0-7 3-9 6-9s6 2 6 9zM44 27c0-7 3-9 6-9s6 2 6 9zM64 27c0-7 3-9 6-9s6 2 6 9z"/></g><path d="M36 22l-10 20M56 22l-10 20M76 22l-10 20" stroke="#8a5a34" stroke-width="2.600" stroke-linecap="round"/></g><g transform="translate(128 96) scale(1.150)"><path d="M8 25c26 11 72 11 94 0l7-13c4-6 9-5 9 0-1 9-10 24-22 27-20 5-56 5-76 0C11 36 7 31 8 25z" fill="#e8b440"/><path d="M104 14c1-8 8-12 13-8l-4 4 6 3c-2 5-9 6-15 1z" fill="#c0392b"/><path d="M18 31h78" stroke="#fff" stroke-width="2.200" stroke-dasharray="5 5"/><g fill="#33261c"><circle cx="30" cy="14" r="5"/><circle cx="50" cy="14" r="5"/><circle cx="70" cy="14" r="5"/><path d="M24 27c0-7 3-9 6-9s6 2 6 9zM44 27c0-7 3-9 6-9s6 2 6 9zM64 27c0-7 3-9 6-9s6 2 6 9z"/></g><path d="M36 22l-10 20M56 22l-10 20M76 22l-10 20" stroke="#8a5a34" stroke-width="2.600" stroke-linecap="round"/></g>',
    'ca-ro': '<rect width="320" height="180" fill="#f6f1df"/><path d="M0 30h320M0 66h320M0 102h320M0 138h320M0 174h320M34 0v180M70 0v180M106 0v180M142 0v180M178 0v180M214 0v180M250 0v180M286 0v180" stroke="#a9c3dd" stroke-width="2"/><g fill="none" stroke-width="7" stroke-linecap="round"><path d="M42 146l20 20m0-20-20 20M78 110l20 20m0-20-20 20M114 74l20 20m0-20-20 20M150 38l20 20m0-20-20 20M186 2l20 20m0-20-20 20" stroke="#2563b0"/><g stroke="#d4452f"><circle cx="124" cy="120" r="10"/><circle cx="160" cy="84" r="10"/><circle cx="196" cy="84" r="10"/><circle cx="232" cy="120" r="10"/></g></g><path d="M46 162L204 4" stroke="#e8b440" stroke-width="5" opacity=".75"/>',
    'o-an-quan': '<rect width="320" height="180" fill="#d9b784"/><path d="M78 34h164v112H78a56 56 0 0 1 0-112zM242 34a56 56 0 0 1 0 112" fill="#e9cfa3" stroke="#7a4a22" stroke-width="5"/><path d="M78 34v112M242 34v112M78 90h164M111 34v112M144 34v112M177 34v112M210 34v112" stroke="#7a4a22" stroke-width="4"/><g fill="#5b6b73"><ellipse cx="54" cy="90" rx="16" ry="21"/><ellipse cx="268" cy="90" rx="16" ry="21"/></g><g fill="#8a3f2b"><circle cx="90" cy="55" r="5"/><circle cx="100" cy="64" r="5"/><circle cx="92" cy="72" r="5"/><circle cx="122" cy="56" r="5"/><circle cx="133" cy="66" r="5"/><circle cx="190" cy="58" r="5"/><circle cx="198" cy="70" r="5"/><circle cx="224" cy="60" r="5"/><circle cx="93" cy="118" r="5"/><circle cx="126" cy="112" r="5"/><circle cx="132" cy="125" r="5"/><circle cx="160" cy="116" r="5"/><circle cx="194" cy="112" r="5"/><circle cx="188" cy="126" r="5"/><circle cx="226" cy="118" r="5"/></g>',
    'dung-sai': '<rect width="320" height="180" fill="#cfe9cf"/><g transform="rotate(-9 108 92)"><rect x="52" y="34" width="112" height="112" rx="18" fill="#2f8f5b"/><path d="M80 92l21 22 38-44" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></g><g transform="rotate(8 214 94)"><rect x="160" y="38" width="108" height="108" rx="18" fill="#c94a3b"/><path d="M190 68l48 48m0-48l-48 48" stroke="#fff" stroke-width="14" stroke-linecap="round"/></g><g transform="translate(160 150)"><circle r="21" fill="#fff" stroke="#33443a" stroke-width="4"/><path d="M0-12V0l8 6" fill="none" stroke="#33443a" stroke-width="4" stroke-linecap="round"/></g>',
    'leo-nui': '<rect width="320" height="180" fill="#9fd4ee"/><circle cx="262" cy="38" r="17" fill="#ffe9a3"/><path d="M0 128 60 74l40 30 46-52 60 62 40-26 74 52v40H0z" fill="#79b4d3"/><path d="M50 180 168 34l118 146z" fill="#2f7d5b"/><path d="M168 34l118 146H196l-14-58 12-30-30-22z" fill="#256349"/><path d="M168 34l-27 33 13 7 10-8 9 12 12-8 9 9z" fill="#fff"/><path d="M96 172c44-6 62-14 48-30s34-20 30-40 0-24-6-36" fill="none" stroke="#f4e3b5" stroke-width="5" stroke-dasharray="9 7" stroke-linecap="round"/><path d="M168 36V8" stroke="#5a3a22" stroke-width="3"/><path d="M169 8h26l-7 8 7 8h-26z" fill="#e23b2e"/><path d="m180 12 1.500 3.200 3.400.4-2.500 2.300.7 3.400-3.100-1.700-3.100 1.700.7-3.400-2.500-2.300 3.400-.4z" fill="#ffd94a"/>',
    'mua-tinh': '<rect width="320" height="180" fill="#30408f"/><g fill="#5566bd"><ellipse cx="82" cy="24" rx="70" ry="26"/><ellipse cx="226" cy="18" rx="86" ry="27"/></g><g fill="#8fc7f4"><path id="gt" d="M64 52c14 20 21 30 21 42a21 21 0 0 1-42 0c0-12 7-22 21-42z"/><path d="M160 66c16 23 24 34 24 48a24 24 0 0 1-48 0c0-14 8-25 24-48z"/><path d="M252 44c14 20 21 30 21 42a21 21 0 0 1-42 0c0-12 7-22 21-42z"/></g><g fill="#1d2a66" font-family="Patrick Hand,cursive" font-size="20" text-anchor="middle"><text x="64" y="102">7×8</text><text x="160" y="124" font-size="23">36:4</text><text x="252" y="94">9+5</text></g><path d="M0 180v-22q160-16 320 0v22z" fill="#3e7f55"/>',
    'lat-the': '<rect width="320" height="180" fill="#e58aa6"/><g transform="rotate(-8 100 95)"><rect x="56" y="34" width="84" height="116" rx="12" fill="#fff"/><text x="98" y="102" text-anchor="middle" font-family="Patrick Hand,cursive" font-size="30" fill="#8a2f4d">book</text></g><g transform="rotate(7 220 95)"><rect x="180" y="34" width="84" height="116" rx="12" fill="#8a2f4d"/><rect x="189" y="43" width="66" height="98" rx="7" fill="none" stroke="#f2b7c8" stroke-width="3"/><text x="222" y="108" text-anchor="middle" font-family="Patrick Hand,cursive" font-size="46" fill="#ffd9e4">?</text></g>',
    'doan-tu': '<rect width="320" height="180" fill="#bfe3c3"/><path d="M160 180V96" stroke="#2f8f5b" stroke-width="8"/><path d="M160 148c-30 4-44-10-48-28 24-2 42 8 48 28zM160 138c26 2 42-10 46-30-24 0-40 10-46 30z" fill="#2f8f5b"/><g transform="translate(160 66)" fill="#f6f2ff"><ellipse cy="-32" rx="15" ry="22"/><ellipse cy="-32" rx="15" ry="22" transform="rotate(45)"/><ellipse cy="-32" rx="15" ry="22" transform="rotate(90)"/><ellipse cy="-32" rx="15" ry="22" transform="rotate(180)"/><ellipse cy="-32" rx="15" ry="22" transform="rotate(225)"/><ellipse cy="-32" rx="15" ry="22" transform="rotate(270)"/><ellipse cy="-32" rx="15" ry="22" transform="rotate(315)"/><circle r="17" fill="#f2b632"/></g><ellipse cx="232" cy="140" rx="15" ry="21" fill="#f6f2ff" transform="rotate(64 232 140)"/><g font-family="Patrick Hand,cursive" font-size="28" fill="#1d5a3a"><text x="28" y="52">s c h</text><text x="28" y="84">_ _ l</text></g>',
    'keo-co': '<rect width="320" height="180" fill="#f3c98b"/><path d="M0 132h320v48H0z" fill="#7fae5c"/><path d="M34 98q126 10 252 0" fill="none" stroke="#8b5a2b" stroke-width="7"/><path d="M160 84v36" stroke="#d4312b" stroke-width="6"/><path d="M160 84l16 7-16 7z" fill="#d4312b"/><g id="nguoi"><g fill="#d4452f"><circle cx="58" cy="70" r="13"/><path d="M48 86h20l6 34-9 26h-9l2-24-14 22h-10l10-30z"/><circle cx="102" cy="72" r="13"/><path d="M92 88h20l6 32-9 26h-9l2-24-14 22H78l10-30z"/></g><g fill="#2a62b5"><circle cx="262" cy="70" r="13"/><path d="M272 86h-20l-6 34 9 26h9l-2-24 14 22h10l-10-30z"/><circle cx="218" cy="72" r="13"/><path d="M228 88h-20l-6 32 9 26h9l-2-24 14 22h10l-10-30z"/></g></g>',
    'o-bi-mat': '<rect width="320" height="180" fill="#5b3a8c"/><g fill="#8a65c4"><rect x="34" y="22" width="56" height="40" rx="8"/><rect x="100" y="22" width="56" height="40" rx="8"/><rect x="166" y="22" width="56" height="40" rx="8"/><rect x="34" y="70" width="56" height="40" rx="8"/><rect x="166" y="70" width="56" height="40" rx="8"/><rect x="232" y="70" width="56" height="40" rx="8"/><rect x="34" y="118" width="56" height="40" rx="8"/><rect x="100" y="118" width="56" height="40" rx="8"/><rect x="232" y="118" width="56" height="40" rx="8"/></g><g fill="#f2cf63"><rect x="232" y="22" width="56" height="40" rx="8"/><rect x="100" y="70" width="56" height="40" rx="8"/></g><rect x="166" y="118" width="56" height="40" rx="8" fill="#ef7d6b"/><g font-family="Patrick Hand,cursive" font-size="25" text-anchor="middle" fill="#fff"><text x="62" y="51">1</text><text x="128" y="51">2</text><text x="194" y="51">3</text><text x="62" y="99">5</text><text x="194" y="99">7</text><text x="260" y="99">8</text><text x="62" y="147">9</text><text x="128" y="147">10</text><text x="194" y="147">!</text><text x="260" y="147">12</text></g><g font-family="Patrick Hand,cursive" font-size="22" text-anchor="middle" fill="#4a3205"><text x="260" y="50">+20</text><text x="128" y="98">×2</text></g>',
    'vong-quay': '<rect width="320" height="180" fill="#fbe7a8"/><g transform="translate(160 92)"><circle r="78" fill="#7c5030"/><path d="M0 0V-72A72 72 0 0 1 62.400-36z" fill="#d4452f"/><path d="M0 0l62.400-36a72 72 0 0 1 0 72z" fill="#f2cf63"/><path d="M0 0l62.400 36A72 72 0 0 1 0 72z" fill="#2f8f5b"/><path d="M0 0v72a72 72 0 0 1-62.400-36z" fill="#2a62b5"/><path d="M0 0l-62.400 36a72 72 0 0 1 0-72z" fill="#ef9a3d"/><path d="M0 0l-62.400-36A72 72 0 0 1 0-72z" fill="#8a65c4"/><circle r="12" fill="#fff"/></g><path d="M160 26l-11-20h22z" fill="#2b2b2b"/>'
  };
  if (window.TRANH_TRO) Object.assign(TRANH, window.TRANH_TRO);
  function tranh(id) { return '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + TRANH[id] + '</svg>'; }

  /* ---------- Sảnh trò chơi ---------- */
  App.views.trochoi = async function (main, alive) {
    if (don) { don(); don = null; }
    var id = String(App.routeArg || ''), t = TRO.find(function (x) { return x.id === id; }), c = cauHinh();
    if (t) return moTro(main, alive, t, c);
    document.title = 'Trò chơi học tập | Bảng Xanh';
    if (monCo(c.g).indexOf(c.s) < 0) c.s = 'toan';
    var hop = theoLop(c.g), khac = TRO.filter(function (x) { return hop.indexOf(x) < 0; }), khoi = c.g <= 5 ? 'Tiểu học' : c.g <= 9 ? 'THCS' : 'THPT';
    function nhom(m, ten, phu) { var ds = hop.filter(function (x) { return x.m === m; }); return ds.length ? '<section><h2 class="muc">' + ten + '</h2>' + (phu || '') + '<div class="tro-luoi">' + ds.map(the).join('') + '</div></section>' : ''; }
    function the(x) { return '<a class="tro" href="#trochoi/' + x.id + '" style="--c:' + x.mau + '">' + tranh(x.id) + '<em>' + (x.on ? 'Online, ' + tamLop(x).toLowerCase() : tamLop(x)) + '</em><span><b>' + x.ten + '</b><small>' + x.mo + '</small></span></a>'; }
    main.innerHTML = '<div class="page"><header class="page-head"><div><h1>Trò chơi</h1><p class="muted">' + TRO.length + ' trò, xếp theo từng lớp. Chơi được <b>điểm giải trí</b>, mỗi trò một cách cộng điểm. <button class="linkish" id="tro-diem">Xem cách cộng điểm</button></p></div></header>' +
      '<nav class="chon-lop" aria-label="Chọn lớp">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (x) { return '<button class="' + (x === c.g ? 'on' : '') + '" data-g="' + x + '"><span>Lớp </span>' + x + '</button>'; }).join('') + '</nav>' +
      '<p class="tro-khoi"><b>Lớp ' + c.g + '</b> (' + khoi + ') có <b>' + hop.length + ' trò</b> hợp với em, trong đó ' + hop.filter(function (x) { return x.on; }).length + ' trò chơi online được với bạn. Trò nào cũng chơi được với máy.</p>' +
      (App.coPhong && App.coPhong() ? '<form class="vao-phong" id="vp"><label for="vp-m">Bạn đã mở phòng? Gõ mã phòng</label><input class="input lg" id="vp-m" inputmode="numeric" maxlength="7" autocomplete="off" placeholder="6 chữ số"><button class="btn primary" type="submit">Vào phòng</button><p class="err" id="vp-e" role="alert"></p></form>' : '') +
      nhom('moi', 'Thi đấu mọi môn', '<div class="tro-mon"><span>Câu hỏi lấy từ môn</span><div class="chips">' + monCo(c.g).map(function (s) { return '<button class="chip ' + (s === c.s ? 'on' : '') + '" data-s="' + s + '">' + esc(App.subjShort(s, c.g)) + '</button>'; }).join('') + '</div></div>') +
      nhom('toan', 'Toán học') + nhom('anh', 'Tiếng Anh') + nhom('van', c.g <= 5 ? 'Tiếng Việt' : 'Ngữ văn, tiếng Việt') + nhom('sudia', 'Lịch sử, Địa lí') + nhom('khtn', c.g <= 5 ? 'Khoa học' : 'Vật lí, Hóa học, Sinh học') + nhom('co', 'Cờ và tư duy') + nhom('mot', 'Chơi một mình', '<p class="muted tro-nhac">Leo núi, Đúng hay sai, Lật thẻ lấy câu hỏi từ môn đã chọn ở trên.</p>') + nhom('doi', 'Hai đội, cả lớp', '<p class="muted tro-nhac">Thầy cô chiếu lên màn hình lớn hoặc dùng bảng tương tác.</p>') +
      (khac.length ? '<details class="tro-khac"><summary>Trò của lớp khác (' + khac.length + ')</summary><div class="tro-luoi">' + khac.map(the).join('') + '</div></details>' : '') + '</div>';
    $('#tro-diem', main).onclick = function () { App.cachTinhDiem(true); };
    var vp = $('#vp', main); if (vp) vp.onsubmit = async function (e) { e.preventDefault(); var b = $('button', vp); b.disabled = true; $('#vp-e').textContent = ''; try { await App.vaoPhong($('#vp-m').value); } catch (er) { $('#vp-e').textContent = er.userMessage || er.message; } b.disabled = false; };
    $$('[data-g]', main).forEach(function (b) { b.onclick = function () { c.g = Number(b.dataset.g); if (monCo(c.g).indexOf(c.s) < 0) c.s = 'toan'; App.rerender(); }; });
    $$('[data-s]', main).forEach(function (b) { b.onclick = function () { c.s = b.dataset.s; $$('[data-s]', main).forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
  };
  async function moTro(main, alive, t, c) {
    document.title = t.ten + ' | Bảng Xanh';
    main.innerHTML = '<div class="page tro-trang" style="--c:' + t.mau + '"><header class="tro-dau"><a class="btn ghost sm" href="#trochoi">' + icon('left') + 'Trò chơi</a><h1>' + t.ten + '</h1>' + (t.mon ? '<span class="badge soft">' + esc(App.subjShort(c.s, c.g)) + ' lớp ' + c.g + '</span>' : t.id === 'vong-quay' || t.co ? '' : '<span class="badge soft">Lớp ' + c.g + '</span>') + '<span class="tro-nut"><button class="icon-btn" id="tr-am" aria-label="Bật hoặc tắt âm thanh">' + icon(tat ? 'tattieng' : 'speaker') + '</button><button class="icon-btn" id="tr-to" aria-label="Phóng to toàn màn hình">' + icon('phong') + '</button></span></header><div id="san" class="san"><div class="loading">Đang chuẩn bị câu hỏi…</div></div></div>';
    $('#tr-am', main).onclick = function () { tat = !tat; try { localStorage.setItem('bx_tat_tieng', tat ? '1' : '0'); } catch (e) { /* bỏ qua */ } this.innerHTML = icon(tat ? 'tattieng' : 'speaker'); };
    var tp = $('#tr-to', main); if (!document.documentElement.requestFullscreen) tp.remove(); else tp.onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(function () { /* máy không cho */ }); };
    try { await CHOI[t.id]($('#san', main), c, alive, t); } catch (e) { if (alive()) $('#san', main).innerHTML = '<div class="empty">Chưa mở được trò chơi này. Em thử lại sau nhé.</div>'; console.error(e); }
  }
  function ketThuc(san, o) {
    san.innerHTML = '<section class="kt-tro"><p class="kt-to">' + o.tieude + '</p><p class="kt-so">' + o.so + '</p><p class="kt-diem" data-gt hidden></p><p class="muted">' + o.loi + '</p><div class="row-gap"><button class="btn primary lg" id="kt-lai">' + icon('reset') + 'Chơi lại</button><a class="btn ghost lg" href="#trochoi">Chọn trò khác</a></div>' + (o.them || '') + '</section>';
    $('#kt-lai', san).onclick = o.lai; if (o.vui) { phaoGiay(san); am('thang'); }
  }
  function thieuCau(san, n, can, loi) { if (n >= can) return false; san.innerHTML = '<div class="empty">' + loi + '<br><a class="btn primary" href="#trochoi">Chọn môn khác</a></div>'; return true; }
  function doiMoi(ms, f, alive) { return setTimeout(function () { if (alive()) f(); }, ms); }

  var CHOI = {};
  /* Dùng chung cho các trò ở choi-online.js */
  App.KhuTro = { CHOI: CHOI, layCau: layCau, nguon: nguon, luuKq: luuKq, kyLuc: kyLuc, am: am, phaoGiay: phaoGiay, ketThuc: ketThuc, thieuCau: thieuCau, don: function (f) { var cu = don; don = function () { if (cu) cu(); f(); }; } };

  /* ===== 1. Leo đỉnh Fansipan ===== */
  CHOI['leo-nui'] = async function (san, c, alive) {
    var ds = await layCau(c.g, c.s); if (!alive()) return; if (thieuCau(san, ds.length, 12, 'Môn này chưa đủ câu ngắn cho trò leo núi.')) return;
    var D12 = [[150, 372], [236, 356], [318, 344], [392, 326], [452, 300], [404, 272], [352, 250], [398, 224], [452, 204], [492, 178], [470, 146], [452, 112], [454, 74]];
    function batDau() {
      var lay = nguon(ds), nac = 0, day = 3, dung = 0, sai = 0, t0 = Date.now(), quyen = { nam: 1, doi: 1, gio: 1 }, q, con, dong, khoa = false;
      san.innerHTML = '<div class="nui"><svg viewBox="0 0 900 400" role="img" aria-label="Ngọn núi và người leo"><defs><linearGradient id="n-troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb0dd"/><stop offset="1" stop-color="#d9f0f7"/></linearGradient></defs><rect width="900" height="400" fill="url(#n-troi)"/><circle cx="770" cy="70" r="34" fill="#ffeeb0"/><path d="M0 290 90 190l70 60 90-120 110 120 60-50 90 80 120-150 110 130 60-50 100 90v110H0z" fill="#a5cfe2"/><path d="M0 330 130 240l90 60 80-50 90 70h220l90-80 90 50 110-40v150H0z" fill="#7bb3a4"/><path d="M60 400 250 300l70-70 60-40 72-130 60 90 60 40 70 90 180 120z" fill="#2f7d5b"/><path d="M452 60l60 90 60 40 70 90 180 120H520l30-110-40-60 14-50-40-40z" fill="#256349"/><path d="M452 60l-40 72 18 6 14-10 14 16 16-12 20 6z" fill="#fff"/><g fill="#1f5a42"><path d="M170 372l14-34 14 34zM206 366l16-40 16 40zM640 380l16-44 16 44zM690 386l13-34 13 34zM740 392l15-38 15 38z"/></g><path d="M' + D12.map(function (p) { return p.join(' '); }).join('L') + '" fill="none" stroke="#f4e3b5" stroke-width="6" stroke-linejoin="round" stroke-dasharray="4 11" stroke-linecap="round"/>' + D12.slice(1, 12).map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" class="moc" data-moc="' + (i + 1) + '"/>'; }).join('') + '<path d="M454 74V24" stroke="#5a3a22" stroke-width="4"/><g class="co"><path d="M456 24h44l-10 13 10 13h-44z" fill="#e23b2e"/><path d="m473 29 2.300 5 5.500.6-4.100 3.700 1.100 5.400-4.800-2.700-4.800 2.700 1.100-5.400-4.100-3.700 5.500-.6z" fill="#ffd94a"/></g><g class="nguoi-leo" id="n-ng"><ellipse cy="3" rx="13" ry="4" fill="rgba(0,0,0,.25)"/><rect x="-15" y="-34" width="11" height="19" rx="4" fill="#d4452f"/><path d="M-8-16h14l3 17H2l-3-9-3 9h-6z" fill="#1d3b63"/><rect x="-8" y="-35" width="15" height="21" rx="6" fill="#f2b632"/><circle cx="0" cy="-43" r="9" fill="#f6cfa3"/><path d="M-10-45a10 10 0 0 1 20 0z" fill="#1f5640"/><path d="M6-30l12-7" stroke="#f6cfa3" stroke-width="5" stroke-linecap="round"/><path d="M18-46V0" stroke="#7c5030" stroke-width="3"/></g></svg>' +
        '<div class="nui-tt"><span id="n-day" aria-label="Dây an toàn"></span><b id="n-nac"></b></div></div><section class="qcard" id="n-cau"></section>';
      function veTT() { $('#n-day', san).innerHTML = [1, 2, 3].map(function (i) { return '<i class="day ' + (i > day ? 'mat' : '') + '"></i>'; }).join('') + '<span>' + day + ' dây an toàn</span>'; $('#n-nac', san).textContent = 'Nấc ' + nac + '/12'; $('#n-ng', san).style.transform = 'translate(' + D12[nac][0] + 'px,' + D12[nac][1] + 'px)'; $$('.moc', san).forEach(function (m) { m.classList.toggle('qua', Number(m.dataset.moc) <= nac); }); }
      function cauMoi() { q = lay(); con = 45; khoa = false; veCau(); }
      function veCau() {
        $('#n-cau', san).innerHTML = '<div class="dh"><i id="n-dh"></i></div><div class="q-text">' + fmt(q.q) + '</div>' + (q.img ? App.figs([q.img]) : '') + '<div class="opts hai">' + q.o.map(function (o, k) { return '<button class="opt" data-k="' + k + '"><span class="opt-l">' + CHU[k] + '</span><span>' + fmt(o) + '</span></button>'; }).join('') + '</div><div class="row-gap" id="n-giup"><button class="btn ghost sm" data-g="nam"' + (quyen.nam && q.o.length > 2 ? '' : ' disabled') + '>Bỏ 2 đáp án sai</button><button class="btn ghost sm" data-g="doi"' + (quyen.doi ? '' : ' disabled') + '>Đổi câu khác</button><button class="btn ghost sm" data-g="gio"' + (quyen.gio ? '' : ' disabled') + '>Thêm 30 giây</button></div>';
        $$('[data-k]', san).forEach(function (b) { b.onclick = function () { tra(Number(b.dataset.k)); }; });
        $$('[data-g]', san).forEach(function (b) { b.onclick = function () { if (khoa) return; var g = b.dataset.g; quyen[g] = 0; b.disabled = true; if (g === 'doi') cauMoi(); else if (g === 'gio') con += 30; else U.shuffle(q.o.map(function (_, i) { return i; }).filter(function (i) { return i !== q.a; })).slice(0, Math.min(2, q.o.length - 2 || 1)).forEach(function (i) { $('[data-k="' + i + '"]', san).disabled = true; $('[data-k="' + i + '"]', san).classList.add('an'); }); }; });
      }
      function tra(k) {
        if (khoa) return; khoa = true; var ok = k === q.a; $$('[data-k]', san).forEach(function (b) { var i = Number(b.dataset.k); b.disabled = true; if (i === q.a) b.classList.add('right'); else if (i === k) b.classList.add('wrong'); });
        if (ok) { dung++; nac++; am('dung'); veTT(); if (nac >= 12) return doiMoi(1300, xong, alive); doiMoi(1000, cauMoi, alive); }
        else { sai++; day--; am('sai'); veTT(); $('#n-giup', san).innerHTML = '<div class="explain"><b>' + (k < 0 ? 'Hết giờ.' : 'Chưa đúng.') + ' Đáp án ' + CHU[q.a] + '.</b> ' + fmt(q.e || '') + '</div><button class="btn primary" id="n-tiep">' + (day ? 'Leo tiếp' : 'Xem kết quả') + '</button>'; $('#n-tiep', san).onclick = day ? cauMoi : xong; $('#n-tiep', san).focus(); }
      }
      function xong() { clearInterval(dong); var kl = kyLuc('nui_' + c.g + c.s, nac); luuKq('Leo đỉnh Fansipan', dung, dung + sai, t0, { thang: nac >= 12 ? 15 : 0 }); ketThuc(san, { tieude: nac >= 12 ? 'Em đã cắm cờ trên đỉnh Fansipan!' : 'Hết dây an toàn rồi', so: 'Nấc ' + nac + '/12', loi: 'Đúng ' + dung + ', sai ' + sai + ' câu.' + (kl.moi ? ' Kỉ lục mới của em!' : kl.v ? ' Kỉ lục của em: nấc ' + kl.v + '.' : ''), vui: nac >= 12, lai: batDau }); }
      dong = setInterval(function () { if (!alive() || !$('#n-dh', san)) return; if (khoa) return; con -= .25; var i = $('#n-dh', san); i.style.width = Math.max(0, Math.min(100, con / 45 * 100)) + '%'; i.classList.toggle('gap', con < 10); if (con <= 0) tra(-1); }, 250);
      don = function () { clearInterval(dong); };
      veTT(); cauMoi();
    }
    batDau();
  };

  /* ===== 2. Mưa phép tính ===== */
  CHOI['mua-tinh'] = async function (san, c, alive) {
    var MUC = ['Lớp 1', 'Lớp 2', 'Lớp 3', 'Lớp 4', 'Lớp 5', 'THCS trở lên'], muc = Math.min(6, Math.max(1, c.g));
    function chon() {
      var kl = kyLuc('mua_' + muc);
      san.innerHTML = '<section class="kt-tro"><p class="kt-to">Chọn mức phép tính</p><div class="chips giua">' + MUC.map(function (m, i) { return '<button class="chip ' + (i + 1 === muc ? 'on' : '') + '" data-m="' + (i + 1) + '">' + m + '</button>'; }).join('') + '</div><p class="muted">Gõ đúng kết quả là giọt mưa vỡ, không cần bấm Enter. Để lọt 3 giọt thì dừng.' + (kl.v ? ' Kỉ lục mức này: ' + kl.v + ' giọt.' : '') + '</p><button class="btn primary lg" id="m-choi">' + icon('play') + 'Bắt đầu</button></section>';
      $$('[data-m]', san).forEach(function (b) { b.onclick = function () { muc = Number(b.dataset.m); chon(); }; }); $('#m-choi', san).onclick = choi;
    }
    function choi() {
      var giot = [], diem = 0, lot = 0, t0 = Date.now(), truoc = performance.now(), cho = 0, raf, go = '', cao, het = false;
      san.innerHTML = '<div class="mua"><div class="mua-troi" id="m-troi"><div class="mua-tt"><b id="m-diem">0</b><span id="m-o"></span></div><div class="mua-dat"></div></div><div class="mua-go"><output id="m-go" aria-live="off"></output><div class="phim">' + ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', ',', 'Xóa'].map(function (k) { return '<button data-p="' + k + '" style="--o:' + ('1234567890−,'.indexOf(k) + 1 || 20) + '"' + (k === 'Xóa' ? ' class="rong"' : '') + '>' + k + '</button>'; }).join('') + '</div></div></div>';
      var troi = $('#m-troi', san); cao = troi.clientHeight - 34;
      function tt() { $('#m-diem', san).textContent = diem; $('#m-o', san).innerHTML = [1, 2, 3].map(function (i) { return '<i class="o-du ' + (i > 3 - lot ? 'mat' : '') + '"></i>'; }).join(''); $('#m-go', san).textContent = go || ' '; }
      function them() {
        var p, i = 0; do { p = App.phepTinh(muc); } while (i++ < 20 && giot.some(function (g) { return g.kq === p[1]; }));
        var el = document.createElement('div'); el.className = 'giot'; el.innerHTML = '<span>' + esc(p[0]) + '</span>'; troi.appendChild(el);
        var r = el.offsetWidth, w = troi.clientWidth, x = 0; for (i = 0; i < 12; i++) { x = 8 + Math.random() * Math.max(0, w - r - 16); if (!giot.some(function (g) { return g.y < 90 && Math.abs(g.x - x) < r + 6; })) break; }
        giot.push({ el: el, kq: p[1], x: x, y: -el.offsetHeight, v: 20 + Math.random() * 8 });
      }
      function chay(t) {
        if (!alive() || het) return; var dt = Math.min(.06, (t - truoc) / 1000); truoc = t; var nhanh = 1 + diem * .028, W = Math.max(1, 460 / Math.max(260, cao));
        cho -= dt; if (cho <= 0 && giot.length < 7) { them(); cho = Math.max(1.25, 3.4 - diem * .05); }
        giot = giot.filter(function (g) { g.y += g.v * nhanh * dt / W; g.el.style.transform = 'translate(' + g.x.toFixed(1) + 'px,' + g.y.toFixed(1) + 'px)'; if (g.y + g.el.offsetHeight < cao) return true; g.el.classList.add('vo'); setTimeout(function () { g.el.remove(); }, 260); lot++; am('sai'); tt(); return false; });
        if (lot >= 3) { het = true; return doiMoi(500, xong, alive); } raf = requestAnimationFrame(chay);
      }
      function bam(k) {
        if (het) return; if (k === 'Xóa') go = ''; else if (k === '⌫') go = go.slice(0, -1); else if (go.length < 7) go += k; var v = parseFloat(go.replace('−', '-').replace(',', '.'));
        var g = !isNaN(v) && giot.slice().sort(function (a, b) { return b.y - a.y; }).find(function (x) { return Math.abs(x.kq - v) < 1e-9; });
        /* Chờ thêm chữ số nếu còn giọt khác bắt đầu bằng dãy đang gõ */
        if (g) { giot.splice(giot.indexOf(g), 1); g.el.classList.add('trung'); setTimeout(function () { g.el.remove(); }, 260); diem++; go = ''; am('dung'); } tt();
      }
      function phim(e) { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-back')) return; if (/^\d$/.test(e.key)) bam(e.key); else if (e.key === '-') bam('−'); else if (e.key === ',' || e.key === '.') bam(','); else if (e.key === 'Backspace') bam('⌫'); else if (e.key === 'Escape' || e.key === 'Delete') bam('Xóa'); else return; e.preventDefault(); }
      function xong() { dungLai(); var kl = kyLuc('mua_' + muc, diem); luuKq('Mưa phép tính', diem, diem + lot, t0); ketThuc(san, { tieude: diem >= 40 ? 'Tính nhanh như gió!' : diem >= 15 ? 'Giỏi lắm!' : 'Tạnh mưa rồi', so: diem + ' giọt', loi: 'Mức ' + MUC[muc - 1] + '.' + (kl.moi ? ' Kỉ lục mới của em!' : kl.v ? ' Kỉ lục của em: ' + kl.v + ' giọt.' : ''), vui: diem >= 15, lai: chon }); }
      function dungLai() { het = true; cancelAnimationFrame(raf); document.removeEventListener('keydown', phim); }
      document.addEventListener('keydown', phim); don = dungLai;
      $$('[data-p]', san).forEach(function (b) { b.onpointerdown = function (e) { e.preventDefault(); bam(b.dataset.p); }; });
      tt(); raf = requestAnimationFrame(chay);
    }
    chon();
  };

  /* ===== 3. Lật thẻ tìm cặp ===== */
  CHOI['lat-the'] = async function (san, c, alive) {
    var kho = await layCap(c.g, c.s); if (!alive()) return; if (thieuCau(san, kho.length, 6, 'Môn này chưa có đủ cặp để lật thẻ.')) return;
    var soCap = 6;
    function batDau() {
      var n = Math.min(soCap, kho.length), cap = U.shuffle(kho).slice(0, n), the = [], mo = [], xong = 0, luot = 0, t0 = Date.now(), khoa = false;
      cap.forEach(function (x, i) { the.push({ c: i, t: x.o }, { c: i, t: x.r }); }); the = U.shuffle(the);
      san.innerHTML = '<div class="row-gap lt-tt"><div class="seg">' + [6, 8, 10].filter(function (x) { return x <= kho.length; }).map(function (x) { return '<button class="seg-btn ' + (x === soCap ? 'on' : '') + '" data-n="' + x + '">' + x + ' cặp</button>'; }).join('') + '</div><span class="muted">Đã tìm <b id="l-x">0</b>/' + n + ' cặp, <b id="l-l">0</b> lượt lật</span></div><div class="lt-luoi n' + n + '">' + the.map(function (x, i) { return '<button class="the-lat" data-i="' + i + '" aria-label="Thẻ ' + (i + 1) + '"><span class="lt-sau">?</span><span class="lt-truoc' + (x.t.length > 22 ? ' nho' : '') + '"><b class="ltn">' + fmt(x.t) + '</b></span></button>'; }).join('') + '</div>';
      $$('[data-n]', san).forEach(function (b) { b.onclick = function () { soCap = Number(b.dataset.n); batDau(); }; });
      $$('.the-lat', san).forEach(function (b) {
        b.onclick = function () {
          if (khoa || b.classList.contains('mo')) return; var i = Number(b.dataset.i); b.classList.add('mo'); b.setAttribute('aria-label', the[i].t); am('lat'); mo.push(b); if (mo.length < 2) return;
          luot++; $('#l-l', san).textContent = luot; var a = mo[0], d = mo[1]; mo = [];
          if (the[a.dataset.i].c === the[d.dataset.i].c) { a.classList.add('cap'); d.classList.add('cap'); xong++; $('#l-x', san).textContent = xong; setTimeout(function () { am('dung'); }, 160); if (xong === n) doiMoi(900, het, alive); }
          else { khoa = true; doiMoi(1100, function () { [a, d].forEach(function (z) { z.classList.remove('mo'); z.setAttribute('aria-label', 'Thẻ ' + (Number(z.dataset.i) + 1)); }); khoa = false; }, alive); }
        };
      });
      function het() { var kl = kyLuc('the_' + n, luot, true), giay = Math.round((Date.now() - t0) / 1000); luuKq('Lật thẻ tìm cặp', n, Math.max(n, luot), t0, { thang: luot <= n * 1.6 ? 5 : 0 }); ketThuc(san, { tieude: luot <= n * 1.6 ? 'Trí nhớ tuyệt vời!' : 'Đã tìm đủ các cặp', so: luot + ' lượt lật', loi: 'Trong ' + U.dur(giay) + '.' + (kl.moi ? ' Kỉ lục mới của em!' : kl.v ? ' Ít lượt nhất: ' + kl.v + '.' : ''), vui: true, lai: batDau, them: '<ul class="cap-ds">' + cap.map(function (x) { return '<li><b>' + fmt(x.o) + '</b><span>' + fmt(x.r) + '</span></li>'; }).join('') + '</ul>' }); }
    }
    batDau();
  };

  /* ===== 4. Bông hoa chữ cái ===== */
  CHOI['doan-tu'] = async function (san, c, alive) {
    var ds = [], co = {}, gs = [c.g, c.g - 1, c.g + 1].filter(function (x) { return x >= 1 && x <= 12; });
    function nhan(a, b) { a = String(a).replace(/\*\*/g, '').trim().toLowerCase(); if (/^[a-z][a-z' -]{2,14}$/.test(a) && !/^(unit|the)\b/.test(a) && !co[a] && /[À-ỹa-z]/i.test(b)) { co[a] = 1; ds.push([a, String(b).replace(/\*\*/g, '')]); } }
    for (var i = 0; i < gs.length && ds.length < 24; i++) { (D.vocab[String(gs[i])] || []).forEach(function (w) { nhan(w[0], w[1]); }); App.Lessons.flat(await App.Lessons.load(gs[i], 'anh')).forEach(function (x) { (x.l.qs || []).forEach(function (q) { if (q.t === 'match' && /nghĩa/i.test(q.q)) q.o.forEach(function (o, k) { nhan(o, q.r[k]); }); }); }); }
    if (!alive()) return; if (thieuCau(san, ds.length, 6, 'Lớp này chưa đủ từ vựng.')) return;
    function batDau() {
      var tu = U.shuffle(ds).slice(0, 6), v = 0, dung = 0, t0 = Date.now(), w, thu, canh, het;
      function moi() { w = tu[v]; thu = {}; canh = 8; het = false; ve(); }
      function du() { return w[0].split('').every(function (ch) { return !/[a-z]/.test(ch) || thu[ch]; }); }
      function ve() {
        var c2 = ''; for (var k = 0; k < 8; k++) c2 += '<ellipse cx="0" cy="-52" rx="24" ry="35" transform="rotate(' + (k * 45) + ')" class="canh' + (k >= canh ? ' rung' : '') + '"/>';
        san.innerHTML = '<div class="hoa-tro"><svg viewBox="-130 -110 260 290" aria-label="Bông hoa còn ' + canh + ' cánh" role="img"><path d="M0 20c4 60-6 100 0 160" stroke="#2f8f5b" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0 110c-40 4-60-14-66-40 34-2 58 12 66 40zM2 90c36 4 58-12 64-40-34 0-56 12-64 40z" fill="#2f8f5b"/>' + c2 + '<circle r="27" fill="#f2b632"/><g fill="#5a3a06"><circle cx="-9" cy="-4" r="3.200"/><circle cx="9" cy="-4" r="3.200"/></g><path d="' + (canh > 3 ? 'M-9 7q9 9 18 0' : 'M-9 12q9-9 18 0') + '" stroke="#5a3a06" stroke-width="3" fill="none" stroke-linecap="round"/></svg>' +
          '<div class="hoa-chu"><p class="muted">Từ ' + (v + 1) + '/6, còn ' + canh + ' cánh hoa</p><p class="hoa-nghia">' + esc(w[1]) + '</p><p class="hoa-o" aria-label="Từ cần đoán">' + w[0].split(' ').map(function (tu) { return '<span class="tu">' + tu.split('').map(function (ch) { return /[a-z]/.test(ch) ? '<b class="' + (thu[ch] ? 'co' : het ? 'lo' : '') + '">' + (thu[ch] || het ? ch : '') + '</b>' : '<b class="co">' + ch + '</b>'; }).join('') + '</span>'; }).join('') + '</p>' +
          (het ? '<p class="' + (canh ? 'ok-text' : 'err') + '">' + (canh ? 'Chính xác!' : 'Hoa rụng hết cánh rồi. Từ đó là ' + esc(w[0]) + '.') + '</p><div class="row-gap"><button class="btn ghost" id="h-nghe">' + icon('speaker') + 'Nghe phát âm</button><button class="btn primary" id="h-tiep">' + (v < 5 ? 'Từ tiếp theo' : 'Xem kết quả') + '</button></div>' :
            '<div class="bp">' + 'abcdefghijklmnopqrstuvwxyz'.split('').map(function (ch) { return '<button data-c="' + ch + '"' + (thu[ch] !== undefined ? ' disabled class="' + (thu[ch] ? 'co' : 'khong') + '"' : '') + '>' + ch + '</button>'; }).join('') + '</div>') + '</div></div>';
        $$('[data-c]', san).forEach(function (b) { b.onclick = function () { doan(b.dataset.c); }; });
        if (het) { $('#h-tiep', san).onclick = tiep; $('#h-tiep', san).focus(); $('#h-nghe', san).onclick = noi; }
      }
      function noi() { try { var u = new SpeechSynthesisUtterance(w[0]); u.lang = 'en-US'; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { U.toast('Trình duyệt này không đọc được phát âm.', 'warn'); } }
      function doan(ch) { if (het || thu[ch] !== undefined) return; var ok = w[0].indexOf(ch) >= 0; thu[ch] = ok; if (ok) { am(du() ? 'dung' : 'lat'); if (du()) { het = true; dung++; } } else { canh--; am('sai'); if (!canh) het = true; } ve(); }
      function tiep() { if (v < 5) { v++; moi(); return; } boPhim(); var kl = kyLuc('hoa_' + c.g, dung); luuKq('Bông hoa chữ cái', dung, 6, t0, { thang: dung === 6 ? 6 : 0 }); ketThuc(san, { tieude: dung === 6 ? 'Đoán trúng cả 6 từ!' : dung >= 4 ? 'Vốn từ khá lắm' : 'Ôn thêm từ vựng nhé', so: dung + '/6 từ', loi: 'Từ vựng Tiếng Anh lớp ' + c.g + '.' + (kl.moi ? ' Kỉ lục mới của em!' : ''), vui: dung >= 4, lai: batDau, them: '<ul class="cap-ds">' + tu.map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul>' }); }
      function phim(e) { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-back')) return; var k = e.key.toLowerCase(); if (/^[a-z]$/.test(k)) doan(k); }
      function boPhim() { document.removeEventListener('keydown', phim); }
      boPhim(); document.addEventListener('keydown', phim); don = boPhim; moi();
    }
    batDau();
  };

  /* ===== 5. Kéo co hai đội ===== */
  CHOI['keo-co'] = async function (san, c, alive) {
    var ds = await layCau(c.g, c.s), kieu = ds.length >= 20 ? 'cau' : 'tinh', PHIM = ['1234', '7890']; if (!alive()) return;
    function tinh() { var p = App.phepTinh(Math.min(6, Math.max(1, c.g))), co = {}, o = [p[1]], i = 0, buoc = p[1] % 1 ? .1 : 1; co[p[1]] = 1; while (o.length < 4 && i++ < 60) { var x = Math.round((p[1] + (Math.floor(Math.random() * 11) - 5) * buoc * (Math.abs(p[1]) > 60 && Math.random() < .5 ? 10 : 1)) * 1000) / 1000; if (!co[x] && (x >= 0 || p[1] < 0 || c.g >= 6)) { co[x] = 1; o.push(x); } } o = U.shuffle(o); return { q: p[0] + ' = ?', o: o.map(function (x) { return String(x).replace('.', ',').replace('-', '−'); }), a: o.indexOf(p[1]) }; }
    function chon() {
      san.innerHTML = '<section class="kt-tro"><p class="kt-to">Hai đội sẵn sàng chưa?</p><div class="chips giua">' + (ds.length >= 20 ? '<button class="chip ' + (kieu === 'cau' ? 'on' : '') + '" data-k="cau">Câu hỏi ' + esc(App.subjShort(c.s, c.g)) + ' ' + c.g + '</button>' : '') + '<button class="chip ' + (kieu === 'tinh' ? 'on' : '') + '" data-k="tinh">Tính nhẩm nhanh</button></div><p class="muted">Trả lời đúng thì kéo dây về phía đội mình, sai phải chờ 3 giây. Đội nào kéo được cờ qua vạch trước là thắng.<br>Dùng bàn phím: đội Đỏ bấm 1 2 3 4, đội Xanh bấm 7 8 9 0.</p><button class="btn primary lg" id="k-choi">' + icon('play') + 'Bắt đầu</button></section>';
      $$('[data-k]', san).forEach(function (b) { b.onclick = function () { kieu = b.dataset.k; chon(); }; }); $('#k-choi', san).onclick = choi;
    }
    function nguoi(x, mau, lat) { return '<g transform="translate(' + x + ' 0)' + (lat ? ' scale(-1 1)' : '') + '" fill="' + mau + '"><circle cx="0" cy="62" r="15" fill="#f6cfa3"/><path d="M-15 59a15 15 0 0 1 30 0z"/><path d="M-14 80h26l8 38-12 40H-4l4-32-20 30h-14l14-40z"/><path d="M6 88l36 8" stroke="#f6cfa3" stroke-width="8" stroke-linecap="round"/></g>'; }
    function choi() {
      var vt = 0, lay = kieu === 'cau' ? nguon(ds) : tinh, cau = [null, null], cho = [0, 0], dung = [0, 0], het = false, giay = 180, dong;
      san.innerHTML = '<div class="kc"><svg viewBox="0 0 900 190" role="img" aria-label="Hai đội kéo co"><rect width="900" height="190" fill="#f7dcae"/><path d="M0 142h900v48H0z" fill="#7fae5c"/><path d="M330 142v48M570 142v48" stroke="#fff" stroke-width="4" stroke-dasharray="8 7"/><g id="k-day"><path d="M96 98q354 12 708 0" fill="none" stroke="#8b5a2b" stroke-width="9"/><path d="M450 76v50" stroke="#e23b2e" stroke-width="7"/><path d="M450 76l24 10-24 10z" fill="#e23b2e"/>' + nguoi(120, '#d4452f') + nguoi(200, '#d4452f') + nguoi(280, '#d4452f') + nguoi(780, '#2a62b5', 1) + nguoi(700, '#2a62b5', 1) + nguoi(620, '#2a62b5', 1) + '</g></svg><div class="kc-gio" id="k-gio">3:00</div><div class="kc-hai"><section class="kc-doi do" data-d="0"></section><section class="kc-doi xanh" data-d="1"></section></div></div>';
      function veDoi(d) { var q = cau[d], el = $$('.kc-doi', san)[d]; el.innerHTML = '<header><b>' + (d ? 'Đội Xanh' : 'Đội Đỏ') + '</b><span>' + dung[d] + ' câu đúng</span></header><div class="q-text">' + fmt(q.q) + '</div><div class="kc-pa">' + q.o.map(function (o, k) { return '<button data-k="' + k + '"><kbd>' + PHIM[d][k] + '</kbd><span>' + fmt(o) + '</span></button>'; }).join('') + '</div>'; $$('[data-k]', el).forEach(function (b) { b.onpointerdown = function (e) { e.preventDefault(); tra(d, Number(b.dataset.k)); }; b.onclick = function (e) { if (!e.detail) tra(d, Number(b.dataset.k)); }; }); }
      function moi(d) { cau[d] = lay(); veDoi(d); }
      function tra(d, k) {
        if (het || cho[d] || !cau[d] || k >= cau[d].o.length) return; var q = cau[d], el = $$('.kc-doi', san)[d], bs = $$('[data-k]', el);
        if (k === q.a) { dung[d]++; vt += d ? 1 : -1; am('dung'); bs[k].classList.add('right'); keo(); cho[d] = 1; if (Math.abs(vt) >= 6) return xong(); doiMoi(280, function () { cho[d] = 0; if (!het) moi(d); }, alive); }
        else { am('sai'); bs[k].classList.add('wrong'); bs[q.a].classList.add('right'); el.classList.add('cho'); cho[d] = 1; doiMoi(3000, function () { cho[d] = 0; el.classList.remove('cho'); if (!het) moi(d); }, alive); }
      }
      function keo() { $('#k-day', san).style.transform = 'translateX(' + vt * 20 + 'px)'; }
      function phim(e) { if (e.repeat) return; var a = PHIM[0].indexOf(e.key), b = PHIM[1].indexOf(e.key); if (a >= 0) tra(0, a); else if (b >= 0) tra(1, b); }
      function dungLai() { het = true; clearInterval(dong); document.removeEventListener('keydown', phim); }
      function xong() { dungLai(); keo(); doiMoi(900, function () { ketThuc(san, { tieude: vt === 0 ? 'Hai đội hòa nhau!' : (vt < 0 ? 'Đội Đỏ' : 'Đội Xanh') + ' thắng!', so: dung[0] + ' – ' + dung[1], loi: 'Số câu đúng của đội Đỏ và đội Xanh.', vui: true, lai: chon }); }, alive); }
      dong = setInterval(function () { if (!alive()) return dungLai(); giay--; $('#k-gio', san).textContent = U.dur(giay); if (giay <= 0) xong(); }, 1000);
      document.addEventListener('keydown', phim); don = dungLai; moi(0); moi(1);
    }
    chon();
  };

  /* ===== 6. Ô số bí mật ===== */
  CHOI['o-bi-mat'] = async function (san, c, alive) {
    var ds = await layCau(c.g, c.s); if (!alive()) return; if (thieuCau(san, ds.length, 12, 'Môn này chưa đủ câu hỏi ngắn.')) return;
    var MAU = ['#d4452f', '#2a62b5', '#2f8f5b', '#b7791f'], doi = ['Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4'], n = 4;
    function chon() {
      san.innerHTML = '<section class="kt-tro"><p class="kt-to">Có mấy đội chơi?</p><div class="chips giua">' + [2, 3, 4].map(function (x) { return '<button class="chip ' + (x === n ? 'on' : '') + '" data-n="' + x + '">' + x + ' đội</button>'; }).join('') + '</div><div class="ob-ten">' + doi.slice(0, n).map(function (t, i) { return '<input class="input" maxlength="16" data-i="' + i + '" value="' + esc(t) + '" aria-label="Tên đội ' + (i + 1) + '" style="border-left:8px solid ' + MAU[i] + '">'; }).join('') + '</div><p class="muted">Bảng có 20 ô. Đội tới lượt chọn một ô, trả lời đúng được điểm. Sai thì đội khác giành quyền.</p><button class="btn primary lg" id="o-choi">' + icon('play') + 'Bắt đầu</button></section>';
      $$('[data-n]', san).forEach(function (b) { b.onclick = function () { n = Number(b.dataset.n); chon(); }; }); $$('[data-i]', san).forEach(function (x) { x.oninput = function () { doi[x.dataset.i] = x.value.trim() || 'Đội ' + (Number(x.dataset.i) + 1); }; }); $('#o-choi', san).onclick = choi;
    }
    function choi() {
      var lay = nguon(ds), diem = doi.slice(0, n).map(function () { return 0; }), luot = 0, con = 20, o = U.shuffle([10, 10, 10, 10, 10, 20, 20, 20, 20, 20, 30, 30, 30, 'x2', 'x2', 'qua', 'qua', 'mat', 'mat', 'cuop']), h = null;
      san.innerHTML = '<div class="ob"><div class="ob-bang">' + o.map(function (_, i) { return '<button class="ob-o" data-o="' + i + '">' + (i + 1) + '</button>'; }).join('') + '</div><div class="ob-doi" id="o-doi"></div></div>';
      function ve() { $('#o-doi', san).innerHTML = diem.map(function (d, i) { return '<div class="' + (i === luot ? 'luot' : '') + '" style="--d:' + MAU[i] + '"><span>' + esc(doi[i]) + '</span><b>' + d + '</b>' + (i === luot ? '<small>Tới lượt</small>' : '') + '</div>'; }).join(''); }
      function sang() { con--; luot = (luot + 1) % n; ve(); if (!con) doiMoi(500, xong, alive); }
      function dongO(i, chu) { var b = $('[data-o="' + i + '"]', san); b.disabled = true; b.innerHTML = chu; b.classList.add('da'); }
      function the(tieu, loi, f) { am('lat'); var m = U.openModal({ title: tieu, sticky: true, body: '<p class="ob-loi">' + loi + '</p>', actions: [{ label: 'Tiếp tục', kind: 'primary', onClick: f }] }); return m; }
      function moO(i) {
        var x = o[i];
        if (x === 'qua') { dongO(i, icon('star')); the('Ô quà tặng', esc(doi[luot]) + ' được thưởng 20 điểm.', function () { diem[luot] += 20; sang(); }); return; }
        if (x === 'mat') { dongO(i, icon('x')); the('Ô mất lượt', 'Rất tiếc, ' + esc(doi[luot]) + ' mất lượt này.', sang); return; }
        if (x === 'cuop') { dongO(i, icon('bolt')); var dau = diem.map(function (d, k) { return k === luot ? -1 : d; }), nb = dau.indexOf(Math.max.apply(null, dau)), lay2 = Math.min(10, diem[nb]); the('Ô đổi vận', esc(doi[luot]) + ' lấy ' + lay2 + ' điểm của ' + esc(doi[nb]) + '.', function () { diem[nb] -= lay2; diem[luot] += lay2; sang(); }); return; }
        hoi(i, x === 'x2' ? 40 : x, x === 'x2');
      }
      function hoi(i, d, x2) {
        var q = lay(), giay = 30, xongCau = false, dangDoi = luot, daSai = {}, m = U.openModal({ title: 'Ô số ' + (i + 1) + (x2 ? ', nhân đôi điểm' : '') + ': ' + d + ' điểm', wide: true, sticky: true, body: '<div class="ob-hoi"><div class="ob-dau"><span id="o-ai"></span><b id="o-gio">30</b></div><div class="q-text">' + fmt(q.q) + '</div>' + (q.img ? App.figs([q.img]) : '') + '<div class="opts hai">' + q.o.map(function (t, k) { return '<button class="opt" data-k="' + k + '"><span class="opt-l">' + CHU[k] + '</span><span>' + fmt(t) + '</span></button>'; }).join('') + '</div><div id="o-kq"></div></div>', onClose: function () { clearInterval(h); if (!xongCau) { dongO(i, '–'); sang(); } } });
        var ai = function () { $('#o-ai', m.el).innerHTML = '<i style="background:' + MAU[dangDoi] + '"></i>' + esc(doi[dangDoi]) + ' trả lời'; }; ai();
        function dem() { clearInterval(h); h = setInterval(function () { giay--; var g = $('#o-gio', m.el); if (!g || !g.isConnected) return clearInterval(h); g.textContent = giay; if (giay <= 0) { clearInterval(h); saiRoi(-1); } }, 1000); }
        function chot(ok) { xongCau = true; clearInterval(h); $$('[data-k]', m.el).forEach(function (b) { b.disabled = true; if (Number(b.dataset.k) === q.a) b.classList.add('right'); }); if (ok) { diem[dangDoi] += d; dongO(i, '+' + d); $('[data-o="' + i + '"]', san).style.setProperty('--d', MAU[dangDoi]); } else dongO(i, '–'); $('#o-kq', m.el).innerHTML = '<div class="explain"><b>' + (ok ? esc(doi[dangDoi]) + ' được ' + d + ' điểm.' : 'Không đội nào có điểm. Đáp án ' + CHU[q.a] + '.') + '</b> ' + fmt(q.e || '') + '</div><button class="btn primary" id="o-tiep">Tiếp tục</button>'; $('#o-tiep', m.el).onclick = function () { m.close(); sang(); }; $('#o-tiep', m.el).focus(); }
        function saiRoi(k) { am('sai'); daSai[dangDoi] = 1; if (k >= 0) { var b = $('[data-k="' + k + '"]', m.el); b.classList.add('wrong'); b.disabled = true; } var conDoi = doi.slice(0, n).map(function (_, z) { return z; }).filter(function (z) { return !daSai[z]; }); if (!conDoi.length || $$('[data-k]:not([disabled])', m.el).length < 2) return chot(false); clearInterval(h); $$('[data-k]', m.el).forEach(function (b) { b.classList.add('tam'); }); $('#o-kq', m.el).innerHTML = '<p><b>Chưa đúng. Đội nào giành quyền?</b></p><div class="row-gap">' + conDoi.map(function (z) { return '<button class="btn" data-z="' + z + '" style="background:' + MAU[z] + ';color:#fff">' + esc(doi[z]) + '</button>'; }).join('') + '<button class="btn ghost" id="o-bo">Không đội nào</button></div>'; $$('[data-z]', m.el).forEach(function (b) { b.onclick = function () { dangDoi = Number(b.dataset.z); ai(); giay = 15; $('#o-gio', m.el).textContent = 15; $('#o-kq', m.el).innerHTML = ''; $$('[data-k]', m.el).forEach(function (y) { y.classList.remove('tam'); }); dem(); }; }); $('#o-bo', m.el).onclick = function () { chot(false); }; }
        $$('[data-k]', m.el).forEach(function (b) { b.onclick = function () { if (xongCau || b.classList.contains('tam')) return; var k = Number(b.dataset.k); if (k === q.a) { am('dung'); chot(true); } else saiRoi(k); }; });
        dem();
      }
      function xong() { var th = diem.map(function (d, i) { return [d, i]; }).sort(function (a, b) { return b[0] - a[0]; }), nhat = th.filter(function (x) { return x[0] === th[0][0]; }); ketThuc(san, { tieude: nhat.length > 1 ? 'Đồng hạng nhất: ' + nhat.map(function (x) { return esc(doi[x[1]]); }).join(', ') : esc(doi[th[0][1]]) + ' vô địch!', so: th[0][0] + ' điểm', loi: th.map(function (x) { return esc(doi[x[1]]) + ': ' + x[0]; }).join(' · '), vui: true, lai: chon }); }
      $$('[data-o]', san).forEach(function (b) { b.onclick = function () { moO(Number(b.dataset.o)); }; }); don = function () { clearInterval(h); }; ve();
    }
    chon();
  };

  /* ===== 7. Vòng quay gọi tên, chia nhóm ===== */
  CHOI['vong-quay'] = async function (san, c, alive) {
    var KHOA = 'bx_ds_lop', MAU = ['#d4452f', '#f2cf63', '#2f8f5b', '#2a62b5', '#ef9a3d', '#8a65c4', '#3aa6b9', '#c94f7c'], ten = [], bo = [], goc = 0, dang = false, boTen = true, raf;
    try { ten = JSON.parse(localStorage.getItem(KHOA) || '[]'); } catch (e) { /* bỏ qua */ }
    if (!Array.isArray(ten) || !ten.length) { ten = []; for (var i = 1; i <= 12; i++) ten.push('Số ' + i); }
    function con() { return ten.filter(function (_, i) { return bo.indexOf(i) < 0; }); }
    function banh(ds) {
      var n = ds.length, h = '', R = 190; if (!n) return ''; if (n === 1) h = '<circle r="' + R + '" fill="' + MAU[0] + '"/>';
      for (var i = 0; i < n; i++) { var a = i / n * 2 * Math.PI - Math.PI / 2, b = (i + 1) / n * 2 * Math.PI - Math.PI / 2, m = (i + .5) / n * 360 - 90, k = n % MAU.length === 1 && i === n - 1 ? MAU[3] : MAU[i % MAU.length], toi = k === '#f2cf63' || k === '#ef9a3d'; if (n > 1) h += '<path d="M0 0L' + (R * Math.cos(a)).toFixed(1) + ' ' + (R * Math.sin(a)).toFixed(1) + 'A' + R + ' ' + R + ' 0 ' + (n < 2 ? 1 : 0) + ' 1 ' + (R * Math.cos(b)).toFixed(1) + ' ' + (R * Math.sin(b)).toFixed(1) + 'z" fill="' + k + '"/>'; var t = ds[i].length > 12 ? ds[i].slice(0, 11) + '…' : ds[i]; h += '<text x="' + (R - 12) + '" y="0" transform="rotate(' + m.toFixed(2) + ')" text-anchor="end" dominant-baseline="central" fill="' + (toi ? '#3a2a04' : '#fff') + '" font-size="' + (n > 32 ? 9 : n > 22 ? 11.5 : n > 14 ? 14 : 18) + '" font-weight="600">' + esc(t) + '</text>'; }
      return h;
    }
    san.innerHTML = '<div class="vq-trang"><div class="vq-banh"><svg viewBox="-215 -225 430 440" role="img" aria-label="Vòng quay tên"><circle r="205" fill="#7c5030"/><circle r="196" fill="#fffdf6"/><g id="v-b"></g><circle r="25" fill="#fffdf6" stroke="#7c5030" stroke-width="6"/><path d="M0-176l-19-40h38z" fill="#fffdf6" stroke="#7c5030" stroke-width="5" stroke-linejoin="round"/></svg><p class="vq-kq" id="v-kq" aria-live="polite">&nbsp;</p><div class="row-gap giua"><button class="btn primary lg" id="v-quay">Quay</button><button class="btn ghost lg" id="v-nhom">' + icon('users') + 'Chia nhóm</button></div></div>' +
      '<section class="card"><div class="card-head"><h2>Danh sách</h2><span class="muted small" id="v-dem"></span></div><textarea class="input" rows="10" id="v-ten" aria-label="Danh sách tên, mỗi dòng một tên">' + esc(ten.join('\n')) + '</textarea><p class="muted small">Mỗi dòng một tên, dán thẳng từ Excel được. Danh sách chỉ lưu trên trình duyệt này.</p><label class="check"><input type="checkbox" id="v-bo" checked> Gọi rồi thì bỏ khỏi vòng quay</label><div><button class="btn ghost sm" id="v-lai">' + icon('reset') + 'Đưa mọi người trở lại</button></div></section></div>';
    var b = $('#v-b', san);
    function ve() { b.innerHTML = banh(con()); b.style.transform = 'rotate(' + goc + 'deg)'; $('#v-dem', san).textContent = 'Còn ' + con().length + '/' + ten.length; $('#v-quay', san).disabled = dang || !con().length; }
    $('#v-ten', san).oninput = function () { ten = this.value.split('\n').map(function (x) { return x.trim().slice(0, 40); }).filter(Boolean).slice(0, 80); bo = []; try { localStorage.setItem(KHOA, JSON.stringify(ten)); } catch (e) { /* bỏ qua */ } ve(); };
    $('#v-bo', san).onchange = function () { boTen = this.checked; }; $('#v-lai', san).onclick = function () { bo = []; $('#v-kq', san).innerHTML = '&nbsp;'; ve(); };
    $('#v-quay', san).onclick = function () {
      var ds = con(), n = ds.length; if (dang || !n) return; dang = true; ve(); $('#v-kq', san).innerHTML = '&nbsp;';
      var k = Math.floor(Math.random() * n), o = 360 / n, dich = 360 - (k + .15 + Math.random() * .7) * o, tu = goc % 360, den = tu + 360 * 6 + ((dich - tu) % 360 + 360) % 360, t0 = performance.now(), T = matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 5200, vach = Math.floor(tu / o);
      function chay(t) { if (!alive()) return; var p = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - p, 4); goc = tu + (den - tu) * e; b.style.transform = 'rotate(' + goc + 'deg)'; var v = Math.floor(goc / o); if (v !== vach) { vach = v; if (n < 60) am('quay'); } if (p < 1) { raf = requestAnimationFrame(chay); return; } dang = false; var t2 = ds[k]; $('#v-kq', san).innerHTML = 'Mời <b>' + esc(t2) + '</b>'; am('thang'); phaoGiay($('.vq-banh', san)); if (boTen) { var dem = -1; for (var i = 0; i < ten.length; i++) if (bo.indexOf(i) < 0 && ++dem === k) { bo.push(i); break; } setTimeout(function () { if (alive()) { goc = 0; ve(); } }, 1800); $('#v-quay', san).disabled = true; } else ve(); }
      raf = requestAnimationFrame(chay);
    };
    $('#v-nhom', san).onclick = function () {
      var so = Math.min(4, Math.max(2, ten.length));
      var m = U.openModal({ title: 'Chia nhóm ngẫu nhiên', wide: true, body: '<label class="field"><span>Số nhóm</span><input class="input lg" id="g-n" inputmode="numeric" value="' + so + '"></label><div class="nhom" id="g-kq"></div>', actions: [{ label: 'Chép danh sách', kind: 'ghost', keepOpen: true, onClick: function () { U.copyText(kq.map(function (x, i) { return 'Nhóm ' + (i + 1) + ': ' + x.join(', '); }).join('\n')); } }, { label: 'Chia lại', kind: 'primary', keepOpen: true, onClick: function () { chia(); } }] }), kq = [];
      function chia() { var n = Math.max(2, Math.min(ten.length || 2, parseInt($('#g-n', m.el).value, 10) || 2)); kq = []; for (var i = 0; i < n; i++) kq.push([]); U.shuffle(ten).forEach(function (t, i) { kq[i % n].push(t); }); $('#g-kq', m.el).innerHTML = kq.map(function (x, i) { return '<div style="--d:' + MAU[i % MAU.length] + '"><b>Nhóm ' + (i + 1) + '</b>' + x.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'; }).join(''); am('lat'); }
      $('#g-n', m.el).onchange = chia; chia();
    };
    don = function () { cancelAnimationFrame(raf); }; ve();
  };
  function theoLop(g) { return TRO.filter(function (x) { return x.tu <= g && x.den >= g; }); }
  function tamLop(x) { return x.tu === 1 && x.den === 12 ? 'Mọi lớp' : 'Lớp ' + x.tu + '–' + x.den; }
  /* Vài trò gợi ý cho một lớp ở trang chủ, trong lớp học: đổi theo ngày */
  function goiY(g, n, chiOnline) { var ds = theoLop(g).filter(function (x) { return x.id !== 'vong-quay' && !x.lop && (!chiOnline || x.on); }), d = Math.floor(Date.now() / 86400000), rieng = ds.filter(function (x) { return x.den - x.tu < 9; }), chung = ds.filter(function (x) { return rieng.indexOf(x) < 0; }), ra = []; for (var i = 0; ra.length < n && i < 40; i++) { var kho = i % 2 && rieng.length ? rieng : chung, x = kho[(d + i * 5 + (i >> 1)) % kho.length]; if (ra.indexOf(x) < 0) ra.push(x); } return ra.map(function (x) { return x.id; }); }
  App.TRO = TRO; App.tranhTro = tranh; App.troTheoLop = theoLop; App.tamLopTro = tamLop; App.goiYTro = goiY;
})();
