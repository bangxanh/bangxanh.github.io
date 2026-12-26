/* Bảng Xanh – Trang trí năm mới trên bảng: Tết Nguyên đán Đinh Mùi 2027 (mùng Một: 6/2/2027).
   Tự bật, tự tắt theo ngày; tắt tay ở Tài khoản > Giao diện. Không tải thêm gì từ ngoài. */
(function () {
  'use strict';
  var App = window.App, U = window.UI;
  /* từ ngày, đến ngày, kiểu, ngày chính, chữ. Kiểu 'am' đổi thêm khung bảng, dây treo, cánh hoa rơi, lì xì (lớp tet-on) */
  var MUA = [
    { tu: '2026-12-26', den: '2027-02-21', kieu: 'am', chinh: '2027-02-06', d1: 'Chúc mừng', d2: 'năm mới', so: 'Đinh Mùi 2027', cho: 'là đến Tết Đinh Mùi', roi: 'Chúc các em năm mới chăm ngoan, học giỏi!' }
  ];
  function ngay(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function tat() { try { return localStorage.getItem('bx_nam_moi') === 'tat'; } catch (e) { return false; } }
  function mua() { var h = ngay(new Date()); return MUA.find(function (m) { return h >= m.tu && h <= m.den; }) || null; }
  function dang() { return tat() ? null : mua(); }
  function con(m) { return Math.round((new Date(m.chinh + 'T00:00:00') - new Date(ngay(new Date()) + 'T00:00:00')) / 86400000); }

  /* Một bông hoa năm cánh vẽ phấn, tâm (x, y), cỡ r, xoay g độ */
  function hoa(x, y, r, g, mau) {
    var s = '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ')">'; for (var i = 0; i < 5; i++) s += '<path transform="rotate(' + i * 72 + ')" d="M0 0C' + -r * 0.75 + ' ' + -r * 0.35 + ' ' + -r * 0.6 + ' ' + -r * 1.08 + ' 0 ' + -r * 0.92 + 'C' + r * 0.6 + ' ' + -r * 1.08 + ' ' + r * 0.75 + ' ' + -r * 0.35 + ' 0 0Z" fill="' + mau + '" fill-opacity=".5" stroke="' + mau + '"/>';
    return s + '<circle r="' + r * 0.17 + '" fill="' + (mau === '#f2cf63' ? '#e08a3c' : '#f2cf63') + '" stroke="none"/></g>';
  }
  /* Đèn lồng treo từ mép trên của tranh */
  function den(x, y, r, mau, tre) {
    return '<g transform="translate(' + x + ' 0)"><g class="nm-lac" style="animation-delay:' + tre + 's"><path d="M0-22V' + (y - r) + '" stroke="#e8c26a" stroke-width="1.400"/><path d="M0 ' + (y + r * 0.86) + 'v' + r * 0.9 + 'M-4 ' + (y + r * 0.86) + 'v' + r * 0.7 + 'M4 ' + (y + r * 0.86) + 'v' + r * 0.7 + '" stroke="#f2cf63" stroke-width="1.600"/><ellipse cy="' + y + '" rx="' + r * 1.1 + '" ry="' + r * 0.9 + '" fill="' + mau + '"/><g fill="none" stroke="#f2cf63" stroke-width="1.200" opacity=".85"><ellipse cy="' + y + '" rx="' + r * 0.55 + '" ry="' + r * 0.9 + '"/><path d="M0 ' + (y - r * 0.9) + 'V' + (y + r * 0.9) + '"/></g><rect x="' + -r * 0.45 + '" y="' + (y - r * 1.04) + '" width="' + r * 0.9 + '" height="' + r * 0.24 + '" rx="1.500" fill="#f2cf63"/><rect x="' + -r * 0.45 + '" y="' + (y + r * 0.8) + '" width="' + r * 0.9 + '" height="' + r * 0.24 + '" rx="1.500" fill="#f2cf63"/></g></g>';
  }
  /* Chú dê ôm bao lì xì, bánh chưng, dưa hấu */
  function de() {
    return '<g transform="translate(212 196)"><ellipse cy="46" rx="150" ry="7" fill="#000" opacity=".16"/>' +
      '<g transform="translate(-92 8)"><rect x="-27" y="-14" width="54" height="50" rx="5" fill="#4f8f3f"/><path d="M-27 2h54M-27 20h54M-9-14v50M9-14v50" stroke="#e9dca6" stroke-width="2.600"/><path d="M-27-14h54v6h-54z" fill="#6aa956" opacity=".7"/><rect x="-14" y="-3" width="28" height="26" rx="2" fill="#d8332a"/><text y="17" text-anchor="middle" font-size="19" fill="#ffe08a" font-family="Patrick Hand,cursive">Tết</text></g>' +
      '<g transform="translate(92 14)"><circle r="29" fill="#2f7a3a"/><path d="M-20-20Q-8 0-20 21M-7-28Q3 0-7 28M8-28Q16 0 8 28M21-19Q26 0 21 20" stroke="#1d5628" stroke-width="3.400" fill="none"/><rect x="-13" y="-13" width="26" height="26" rx="2" fill="#d8332a" transform="rotate(45)"/><text y="7" text-anchor="middle" font-size="19" fill="#ffe08a" font-family="Patrick Hand,cursive">Lộc</text></g>' +
      '<g class="nm-nhun"><path d="M-13 32v14M13 32v14" stroke="#6b4a34" stroke-width="8"/><g fill="#fdf6e6"><circle cx="-24" cy="14" r="14"/><circle cx="24" cy="14" r="14"/><circle cx="-16" cy="27" r="14"/><circle cx="16" cy="27" r="14"/><circle cy="30" r="15"/><circle cy="10" r="24"/></g>' +
      '<path d="M-15-52C-34-66-44-46-32-34C-31-44-26-46-14-38ZM15-52C34-66 44-46 32-34C31-44 26-46 14-38Z" fill="#c99a4a" stroke="#8a6424" stroke-width="1.400"/><path d="M-20-32Q-40-34-42-22Q-30-16-19-22ZM20-32Q40-34 42-22Q30-16 19-22Z" fill="#f3d9b8"/>' +
      '<path d="M-21-34Q-22-54 0-54T21-34Q21-6 0-4T-21-34Z" fill="#fbe9d0"/><g fill="#fdf6e6"><circle cx="-10" cy="-51" r="8"/><circle cy="-55" r="9"/><circle cx="10" cy="-51" r="8"/></g><circle cx="-9" cy="-31" r="2.600" fill="#2b211c"/><circle cx="9" cy="-31" r="2.600" fill="#2b211c"/><circle cx="-14" cy="-22" r="4" fill="#f3a5a0" opacity=".8"/><circle cx="14" cy="-22" r="4" fill="#f3a5a0" opacity=".8"/><path d="M-3-22L0-19L3-22M0-19V-15M-6-14Q0-9 6-14" fill="none" stroke="#8a4a3a" stroke-width="1.800"/><path d="M-5-5Q0 8 5-5Z" fill="#fdf6e6"/>' +
      '<path d="M-22-3Q0 8 22-3L20 5Q0 15-20 5Z" fill="#d8332a"/><path d="M8 6l12 16l-9 3l-8-15Z" fill="#b3231c"/><g transform="translate(-4 22) rotate(-8)"><rect x="-11" y="-14" width="22" height="30" rx="2.500" fill="#d8332a" stroke="#f2cf63" stroke-width="1.400"/><path d="M-11-14L0-3L11-14" fill="none" stroke="#f2cf63" stroke-width="1.400"/><circle cy="5" r="4.500" fill="#f2cf63"/></g><circle cx="-16" cy="22" r="6" fill="#fbe9d0"/><circle cx="8" cy="26" r="6" fill="#fbe9d0"/></g></g>';
  }
  function canh(lat, mau) { /* cành đào (trái) hoặc cành mai (phải) */
    return '<g transform="' + (lat ? 'translate(424 0) scale(-1 1)' : '') + '"><g fill="none" stroke="#9a6b42" stroke-width="4.200"><path d="M-6 246C10 214 22 190 26 160S44 118 40 92"/><path d="M26 164C44 156 58 158 74 148M34 128C22 116 14 112 4 112M16 202C34 196 44 202 58 212" stroke-width="2.800"/></g>' +
      [[40, 88, 13], [28, 112, 9], [6, 108, 12], [50, 122, 11], [76, 146, 13], [58, 160, 9], [24, 146, 12], [8, 172, 11], [42, 182, 10], [60, 212, 13], [20, 206, 12], [36, 228, 10]].map(function (q, i) { return hoa(q[0], q[1], q[2], i * 37 % 72, mau); }).join('') + [[62, 134], [18, 96], [44, 204], [70, 200]].map(function (q) { return '<path d="M' + q[0] + ' ' + q[1] + 'q8-8 14-3q-5 8-14 3Z" fill="#a9d98a" stroke="none"/>'; }).join('') + '</g>';
  }
  function tranh(m) {
    return '<svg viewBox="0 0 424 250" aria-hidden="true"><g fill="none" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round">' + canh(false, '#f3a5b5') + canh(true, '#f2cf63') + den(24, 34, 17, '#d8332a', 0) + den(400, 34, 17, '#d8332a', -1.2) + den(66, 12, 11, '#e2572f', -0.6) + den(358, 12, 11, '#e2572f', -1.8) + '</g>' +
      '<g font-family="Patrick Hand,cursive" text-anchor="middle"><text x="212" y="42" font-size="35" fill="#f4f1e6">' + m.d1 + ' ' + m.d2 + '</text><text x="212" y="100" font-size="56" fill="#ffd966" stroke="#d8332a" stroke-width="5" paint-order="stroke" stroke-linejoin="round">' + m.so + '</text></g>' + de() + '</svg>';
  }
  function html() {
    var m = dang(); if (!m) return ''; var n = con(m);
    return '<div class="nam-moi"><button type="button" class="nm-tranh" aria-label="' + m.d1 + ' ' + m.d2 + ' ' + m.so + '. Bấm để bắn pháo hoa">' + tranh(m) + '</button><span class="nam-moi-chu">' + (n > 0 ? 'Còn <b>' + n + '</b> ngày ' + m.cho : m.roi) + '</span><button type="button" class="nm-lixi">Bốc lì xì</button></div>';
  }

  /* Pháo hoa phấn trên mặt bảng: vài chùm khi mở trang, thêm khi bấm vào chữ */
  var MAU = ['#f3a5b5', '#f2cf63', '#8fd0f0', '#f4f1e6', '#b9e39a'], it = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function banPhao(bang, soChum) {
    if (it.matches || !bang) return;
    var c = U.$('.nm-phao', bang); if (!c) { c = document.createElement('canvas'); c.className = 'nm-phao'; c.setAttribute('aria-hidden', 'true'); bang.appendChild(c); }
    var w = bang.clientWidth, h = bang.clientHeight, t = Math.min(2, window.devicePixelRatio || 1); c.width = w * t; c.height = h * t; var g = c.getContext('2d'); g.scale(t, t); g.lineCap = 'round';
    var H = c._hat || (c._hat = []), i, dau = performance.now();
    for (i = 0; i < soChum; i++) H.push({ x: w * (0.12 + Math.random() * 0.76), y: h * (0.14 + Math.random() * 0.4), luc: dau + i * 380 + Math.random() * 160, mau: MAU[Math.floor(Math.random() * MAU.length)], r: Math.min(w, h) * (0.16 + Math.random() * 0.13), n: 16 + Math.floor(Math.random() * 10), g: Math.random() * 6 });
    if (c._chay) return; c._chay = true;
    (function ve(now) {
      if (!c.isConnected) return; g.clearRect(0, 0, w, h);
      for (var i = H.length - 1; i >= 0; i--) {
        var p = H[i], k = (now - p.luc) / 1500; if (k < 0) continue; if (k > 1) { H.splice(i, 1); continue; }
        var ra = 1 - Math.pow(1 - k, 3), roi = k * k * p.r * 0.42; g.globalAlpha = Math.min(1, (1 - k) * 1.8); g.strokeStyle = p.mau; g.lineWidth = 2.2 * (1 - k * 0.5);
        for (var j = 0; j < p.n; j++) { var a = p.g + j / p.n * 6.2832, d = p.r * (j % 2 ? 0.7 : 1), d1 = d * ra, d0 = d * Math.max(0, ra - 0.24 * (1 - k)); g.beginPath(); g.moveTo(p.x + Math.cos(a) * d0, p.y + Math.sin(a) * d0 + roi); g.lineTo(p.x + Math.cos(a) * d1, p.y + Math.sin(a) * d1 + roi); g.stroke(); }
      }
      if (H.length) requestAnimationFrame(ve); else { c._chay = false; c.remove(); }
    })(performance.now());
  }
  /* Bao lì xì: lời chúc, câu tục ngữ hoặc câu đố vui, mỗi lần bốc một bao khác */
  var LOC = [['Lời chúc', 'Năm mới chúc em mỗi ngày hiểu thêm một điều hay, làm được một bài khó.'], ['Tục ngữ', 'Có công mài sắt, có ngày nên kim.'], ['Đố vui', 'Bánh gì hình vuông, gói lá dong, có gạo nếp, đậu xanh, thịt lợn?', 'Bánh chưng'], ['Lời chúc', 'Chúc em mắt sáng, lưng thẳng, vở sạch, chữ đẹp cả năm Đinh Mùi.'], ['Đố vui', 'Hoa gì cánh hồng, nở đón Tết ở miền Bắc?', 'Hoa đào'], ['Tục ngữ', 'Đi một ngày đàng, học một sàng khôn.'], ['Đố vui', 'Sau năm Đinh Mùi 2027 là năm con gì?', 'Năm Mậu Thân 2028, con khỉ'], ['Lời chúc', 'Chúc cả nhà em bình an, tiếng cười nhiều hơn điểm mười.'], ['Đố vui', 'Mâm ngũ quả có mấy loại quả?', 'Năm loại (ngũ là năm)'], ['Tục ngữ', 'Kiến tha lâu cũng đầy tổ.'], ['Đố vui', 'Hoa gì cánh vàng, nở đón Tết ở miền Nam?', 'Hoa mai'], ['Lời chúc', 'Chúc em can đảm hỏi khi chưa hiểu và vui khi tự làm được.'], ['Đố vui', '1 bao lì xì có 3 tờ, 7 bao như thế có mấy tờ?', '3 × 7 = 21 tờ'], ['Tục ngữ', 'Học thầy không tày học bạn.']], luot = Math.floor(Math.random() * LOC.length);
  function bocLiXi(bang) {
    var cu = U.$('.nm-loc', bang); if (cu) cu.remove(); var l = LOC[luot++ % LOC.length], o = document.createElement('div'); o.className = 'nm-loc'; o.setAttribute('role', 'status');
    o.innerHTML = '<b>' + l[0] + '</b><p>' + l[1] + '</p>' + (l[2] ? '<button type="button" class="nm-dap">Xem đáp án</button>' : '') + '<div class="nm-loc-nut"><button type="button" data-x="1">Bốc bao khác</button><button type="button" data-x="0">Đóng</button></div>'; bang.appendChild(o);
    o.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; if (b.className === 'nm-dap') { var p = document.createElement('p'); p.className = 'nm-dapan'; p.textContent = l[2]; b.replaceWith(p); } else if (b.dataset.x === '1') bocLiXi(bang); else { o.remove(); U.$('.nm-lixi', bang).focus(); } };
    U.$('.nm-loc-nut button', o).focus({ preventScroll: true });
  }
  /* Cánh đào, cánh mai rơi nhẹ, chỉ ở trang chủ để lúc học không bị rối mắt */
  function hoaRoi(noiDat) {
    if (it.matches) return; var o = document.createElement('div'), s = ''; o.className = 'nm-roi'; o.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 14; i++) s += '<i class="' + (i % 3 ? 'dao' : 'mai') + '" style="left:' + ((i * 7.3 + 3) % 100).toFixed(1) + '%;animation-duration:' + (11 + i * 1.7 % 8).toFixed(1) + 's;animation-delay:-' + (i * 2.9 % 17).toFixed(1) + 's;--lech:' + (i % 2 ? 60 : -70) + 'px"></i>';
    o.innerHTML = s; noiDat.appendChild(o);
  }
  var daBan = false;
  function noi(main) {
    var b = U.$('.nam-moi', main); if (!b) return; var bang = b.closest('.bang-mat'); bang.classList.add('co-nm');
    U.$('.nm-tranh', b).onclick = function () { banPhao(bang, 6); }; U.$('.nm-lixi', b).onclick = function () { bocLiXi(bang); };
    hoaRoi(bang.closest('.page'));
    if (!daBan) { daBan = true; setTimeout(function () { if (bang.isConnected) banPhao(bang, 4); }, 500); }
  }
  /* Dây cờ treo dưới thanh trên cùng ở mọi trang */
  function treoCo() { var m = dang(); document.body.classList.toggle('nam-moi-on', !!m); document.body.classList.toggle('tet-on', !!m && m.kieu === 'am'); }
  App.NamMoi = { html: html, noi: noi, dang: dang, mua: mua, dat: function (bat) { try { if (bat) localStorage.removeItem('bx_nam_moi'); else localStorage.setItem('bx_nam_moi', 'tat'); } catch (e) { /* bỏ qua */ } treoCo(); }, tat: tat };
  treoCo();
})();
