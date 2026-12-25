/* Bảng Xanh – Trang trí năm mới trên bảng: "Chúc mừng năm mới 2027" (Tết dương lịch) rồi "Tết Đinh Mùi".
   Tự bật, tự tắt theo ngày; tắt tay ở Tài khoản > Giao diện. Không tải thêm gì từ ngoài. */
(function () {
  'use strict';
  var App = window.App, U = window.UI;
  /* từ ngày, đến ngày, kiểu, ngày chính, chữ */
  var MUA = [
    { tu: '2026-12-20', den: '2027-01-17', kieu: 'duong', chinh: '2027-01-01', d1: 'Chúc mừng', d2: 'năm mới', so: '2027', cho: 'là sang năm 2027', roi: 'Chúc các em năm mới khỏe mạnh, học giỏi!' },
    { tu: '2027-01-18', den: '2027-02-21', kieu: 'am', chinh: '2027-02-06', d1: 'Chúc mừng', d2: 'năm mới', so: 'Đinh Mùi', cho: 'là đến Tết Đinh Mùi', roi: 'Chúc các em năm mới chăm ngoan, học giỏi!' }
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
  /* Chùm pháo hoa vẽ phấn, đứng yên trên bảng */
  function phao(x, y, r, n, mau) {
    var s = '<g stroke="' + mau + '">'; for (var i = 0; i < n; i++) { var a = i / n * 6.2832 + 0.2, d = i % 2 ? 0.72 : 1; s += '<path d="M' + (x + Math.cos(a) * r * 0.32).toFixed(1) + ' ' + (y + Math.sin(a) * r * 0.32).toFixed(1) + 'L' + (x + Math.cos(a) * r * d).toFixed(1) + ' ' + (y + Math.sin(a) * r * d).toFixed(1) + '"/>'; }
    return s + '</g>';
  }
  function tranh(m) {
    var am = m.kieu === 'am', so = am ? '<text x="212" y="184" font-size="66" text-anchor="middle" fill="url(#nm-g1)" stroke="#f3a5b5" stroke-width="1.800">Đinh Mùi</text>'
      : ['2', '0', '2', '7'].map(function (c, i) { var mau = ['#f3a5b5', '#f2cf63', '#8fd0f0', '#f4f1e6'][i]; return '<text x="' + (112 + i * 66) + '" y="' + (196 + (i % 2 ? 3 : 0)) + '" font-size="122" text-anchor="middle" fill="url(#nm-g' + i + ')" stroke="' + mau + '" stroke-width="2.400" transform="rotate(' + [-4, 2, -2, 4][i] + ' ' + (112 + i * 66) + ' 160)">' + c + '</text>'; }).join('');
    return '<svg viewBox="0 0 424 214" aria-hidden="true"><defs><filter id="nm-phan" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.600" result="d"/><feColorMatrix in="n" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3.200 2.500" result="hat"/><feComposite in="d" in2="hat" operator="in"/></filter>' +
      ['#f3a5b5', '#f2cf63', '#8fd0f0', '#f4f1e6'].map(function (c, i) { return '<pattern id="nm-g' + i + '" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(' + (38 + i * 9) + ')"><path d="M0 1.500H5" stroke="' + c + '" stroke-width="1.700" opacity=".62"/></pattern>'; }).join('') + '</defs>' +
      '<g filter="url(#nm-phan)" fill="none" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" font-family="Patrick Hand,cursive">' +
      '<text x="212" y="58" font-size="47" text-anchor="middle" fill="#f4f1e6">' + m.d1 + ' ' + m.d2 + '</text>' + so +
      phao(36, 108, 25, 12, '#8fd0f0') + phao(390, 100, 28, 14, '#f3a5b5') + phao(18, 34, 15, 10, '#f2cf63') + phao(406, 30, 14, 9, '#b9e39a') +
      '</g><g fill="none" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"><g stroke="#c9b08c" stroke-width="2.600"><path d="M2 208C34 196 44 186 62 190s34 16 52 12"/><path d="M40 194c2-12 0-18-6-26"/><path d="M422 210c-26-14-42-20-62-15-14 4-26 12-44 9"/><path d="M384 197c-1-10 4-18 10-24"/></g>' +
      hoa(35, 163, 17, 10, '#f3a5b5') + hoa(66, 190, 18, 40, '#f3a5b5') + hoa(101, 203, 12, 0, '#f3a5b5') + hoa(13, 201, 13, 20, '#f3a5b5') + hoa(395, 168, 17, 30, '#f2cf63') + hoa(360, 194, 18, 5, '#f2cf63') + hoa(326, 204, 12, 50, '#f2cf63') + hoa(411, 203, 13, 15, '#f2cf63') + '</g></svg>';
  }
  function html() {
    var m = dang(); if (!m) return ''; var n = con(m);
    return '<button type="button" class="nam-moi" aria-label="' + m.d1 + ' ' + m.d2 + ' ' + m.so + '. Bấm để bắn pháo hoa">' + tranh(m) + '<span class="nam-moi-chu">' + (n > 0 ? 'Còn <b>' + n + '</b> ngày nữa ' + m.cho : m.roi) + '</span></button>';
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
  var daBan = false;
  function noi(main) {
    var b = U.$('.nam-moi', main); if (!b) return; var bang = b.closest('.bang-mat'); bang.classList.add('co-nm');
    b.onclick = function () { banPhao(bang, 6); };
    if (!daBan) { daBan = true; setTimeout(function () { if (bang.isConnected) banPhao(bang, 4); }, 500); }
  }
  /* Dây cờ treo dưới thanh trên cùng ở mọi trang */
  function treoCo() { document.body.classList.toggle('nam-moi-on', !!dang()); }
  App.NamMoi = { html: html, noi: noi, dang: dang, mua: mua, dat: function (bat) { try { if (bat) localStorage.removeItem('bx_nam_moi'); else localStorage.setItem('bx_nam_moi', 'tat'); } catch (e) { /* bỏ qua */ } treoCo(); }, tat: tat };
  treoCo();
})();
