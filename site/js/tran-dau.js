/* Bảng Xanh – khung thi đấu chung cho các trò chơi theo câu hỏi.
   Vòng đấu (mọi người cùng trả lời một câu): Đua thuyền rồng, Rung chuông vàng, Dòng thời gian, Tìm trên bản đồ, Bắn trúng đích, Cân bằng phương trình, Phân nhóm sinh vật, Ai viết tác phẩm, Xếp câu tục ngữ.
   Đấu nhanh (ai cũng có cùng loạt câu, làm theo tốc độ của mình): Đấu tính nhẩm, Xếp chữ thành từ.
   Chơi với máy, mở phòng online bằng mã, hoặc vào từ Phòng giải trí của lớp. Máy chủ: worker/may-chu/phong.js. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, fmt = U.fmt, K = App.KhuTro, ON = App.Online, KT = window.KhoTro, CHU = 'ABCDEFGHIJKL', BD = null;
  /* Phần giữa hai dòng CHAM phải giống hệt worker/may-chu/cham.js */
  /*CHAM*/
  function chamCau(q, a) {
    var i, n, d, ds = function (x, k) { return Array.isArray(x) && x.length === k && x.every(function (v) { return Number.isFinite(v); }); }, chu = function (s) { return String(s).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[’‘]/g, "'"); };
    switch (q.t) {
      case 'xep': case 'loai': if (!ds(a, q.a.length)) return 0; for (i = 0, n = 0; i < q.a.length; i++) if (a[i] === q.a[i]) n++; return n / q.a.length;
      case 'cau': if (!ds(a, q.a.length)) return 0; return (q.nh || [q.a]).some(function (y) { return y.every(function (v, k) { return chu(q.o[v]) === chu(q.o[a[k]]); }); }) ? 1 : 0;
      case 'he': return ds(a, q.a.length) && a.every(function (v, k) { return v === q.a[k]; }) ? 1 : 0;
      case 'so': return Number.isFinite(a) && Math.abs(a - q.a) <= (q.ss || 1e-9) ? 1 : 0;
      case 'chu': return typeof a === 'string' && [].concat(q.a).some(function (x) { return chu(x) === chu(a); }) ? 1 : 0;
      case 'diem': if (!ds(a, 2)) return 0; d = Math.hypot(a[0] - q.a[0], a[1] - q.a[1]); return d <= q.r1 ? 1 : d >= q.r2 ? 0 : Math.round((1 - (d - q.r1) / (q.r2 - q.r1)) * 100) / 100;
      case 'ban': if (!Number.isFinite(a) || a < 0 || a > 90) return 0; d = Math.abs(q.x.v * q.x.v * Math.sin(2 * a * Math.PI / 180) / q.x.g - q.x.d) / q.x.d; return d <= 0.02 ? 1 : d >= 0.3 ? 0 : Math.round((1 - (d - 0.02) / 0.28) * 100) / 100;
      case 'gan': if (!Number.isFinite(a)) return 0; d = Math.abs(a - q.a); return d <= q.r1 ? 1 : d >= q.r2 ? 0 : Math.round((1 - (d - q.r1) / (q.r2 - q.r1)) * 100) / 100;
      default: return Number.isInteger(a) && a === q.a ? 1 : 0;
    }
  }
  /*HET*/
  App.chamCau = chamCau;
  function so(x, le) { return Number(x).toLocaleString('vi-VN', { maximumFractionDigits: le || 0 }); }
  function chat(c) { return c.replace(/(\d+)/g, '<sub>$1</sub>'); }
  async function napBanDo() { if (!BD) { var r = await fetch('data/ban-do.json'); if (!r.ok) throw new Error('Chưa tải được bản đồ.'); BD = await r.json(); } return BD; }
  function bdSvg(b, trong) {
    var m = BD[b], vn = b === 'vn'; return '<svg class="bd" viewBox="0 0 ' + m.w + ' ' + m.h + '" role="img" aria-label="' + (vn ? 'Bản đồ Việt Nam' : 'Bản đồ thế giới') + '">' + (vn ? '<path class="bd-ben" d="' + m.ben + '"/>' : '') + '<path class="bd-dat" d="' + m.d + '"/>' +
      (vn ? '<g class="bd-dao"><g transform="translate(520 366)"><circle r="3.500"/><circle cx="16" cy="9" r="3"/><circle cx="-12" cy="11" r="3"/><circle cx="5" cy="-13" r="2.500"/><text y="36">Quần đảo Hoàng Sa</text><text y="54">(Việt Nam)</text></g><g transform="translate(575 710)"><circle r="3.500"/><circle cx="26" cy="-18" r="3"/><circle cx="-22" cy="13" r="3"/><circle cx="42" cy="12" r="2.500"/><circle cx="10" cy="22" r="2.500"/><text y="50">Quần đảo Trường Sa</text><text y="68">(Việt Nam)</text></g></g><text class="bd-bien" x="520" y="545">Biển Đông</text>' : '') + (trong || '') + '</svg>';
  }
  function dau(x, y, lop, r) { return '<g class="' + lop + '" transform="translate(' + x + ' ' + y + ')"><circle r="' + (r || 9) + '"/><path d="M0 0C-4-9-13-15-13-25a13 13 0 0 1 26 0C13-15 4-9 0 0z"/></g>'; }

  /* Điện thoại: bản đồ thế giới rộng hơn màn hình, cuộn ngang được */
  function cuonTg(el, d, x) { var k = $('.bd-khung.tg', el); if (k && k.scrollWidth > k.clientWidth) k.scrollLeft = k.scrollWidth * (x === undefined ? 0.62 : x / 1000) - k.clientWidth / 2; }

  /* ---------- Ô trả lời cho từng dạng câu: ve(el, d, gui, khoa) ; ketqua(el, d, kq, cua) ---------- */
  var DANG = {
    mc: {
      ve: function (el, d, gui, khoa) { el.innerHTML = '<div class="dt-pa' + (d.o.every(function (o) { return o.length <= 16; }) ? ' hai-cot' : '') + '">' + d.o.map(function (o, i) { return '<button class="dt-o m' + (i % 4) + '" data-a="' + i + '"' + (khoa ? ' disabled' : '') + '><b>' + CHU[i] + '</b><span>' + fmt(o) + '</span></button>'; }).join('') + '</div>'; $$('.dt-o', el).forEach(function (b) { b.onclick = function () { if (gui(Number(b.dataset.a))) { b.classList.add('chon'); $$('.dt-o', el).forEach(function (x) { x.disabled = true; }); } }; }); },
      kq: function (el, d, kq, cua) { $$('.dt-o', el).forEach(function (b, i) { b.disabled = true; b.classList.toggle('dung', i === kq.a); if (cua === i && i !== kq.a) b.classList.add('sai'); else if (i !== kq.a) b.classList.add('mo'); }); }
    },
    /* Bấm theo thứ tự: sự kiện lịch sử, mảnh câu tục ngữ */
    xep: {
      ve: function (el, d, gui, khoa, ngang) {
        var chon = []; el.innerHTML = '<div class="xep' + (ngang ? ' ngang' : '') + '">' + d.o.map(function (o, i) { return '<button data-i="' + i + '"' + (khoa ? ' disabled' : '') + '><i></i><span>' + fmt(o) + '</span></button>'; }).join('') + '</div>' + (ngang ? '<p class="xep-cau" aria-live="polite">&nbsp;</p>' : '') + (khoa ? '' : '<div class="xep-nut"><button class="btn ghost" data-lai>Xếp lại</button><button class="btn primary lg" data-gui disabled>Chốt</button></div>');
        function ve() { $$('[data-i]', el).forEach(function (b, i) { var k = chon.indexOf(i); b.classList.toggle('co', k >= 0); $('i', b).textContent = k >= 0 ? k + 1 : ''; }); if (ngang) $('.xep-cau', el).textContent = chon.map(function (i) { return d.o[i]; }).join(' ') || '\u00a0'; $('[data-gui]', el).disabled = chon.length < d.o.length; }
        if (khoa) return; $$('[data-i]', el).forEach(function (b, i) { b.onclick = function () { var k = chon.indexOf(i); if (k >= 0) chon.splice(k, 1); else chon.push(i); ve(); }; }); $('[data-lai]', el).onclick = function () { chon = []; ve(); };
        $('[data-gui]', el).onclick = function () { if (gui(chon.slice())) $$('button', el).forEach(function (x) { x.disabled = true; }); };
      },
      kq: function (el, d, kq, cua, R, ngang) { el.innerHTML = ngang ? '<p class="xep-cau dung">' + kq.a.map(function (i) { return esc(d.o[i]); }).join(' ') + '</p>' : '<ol class="xep-dap">' + kq.a.map(function (i, k) { return '<li class="' + (!cua ? '' : cua[k] === i ? 'ok' : 'no') + '">' + fmt(d.o[i]) + '</li>'; }).join('') + '</ol>'; }
    },
    cau: { ve: function (el, d, gui, khoa) { DANG.xep.ve(el, d, gui, khoa, true); }, kq: function (el, d, kq, cua) { DANG.xep.kq(el, d, kq, cua, null, true); } },
    /* Chọn nhóm cho từng mục, lần lượt */
    loai: {
      ve: function (el, d, gui, khoa) {
        var a = d.o.map(function () { return -1; }), i = 0;
        function ve() {
          var xong = a.every(function (x) { return x >= 0; }); el.innerHTML = '<div class="loai"><ul class="loai-ds">' + d.o.map(function (o, k) { return '<li class="' + (k === i && !khoa ? 'dang' : '') + (a[k] >= 0 ? ' co' : '') + '"><button data-k="' + k + '"' + (khoa ? ' disabled' : '') + '><b>' + fmt(o) + '</b><small>' + (a[k] >= 0 ? esc(d.r[a[k]]) : '…') + '</small></button></li>'; }).join('') + '</ul>' + (khoa ? '' : '<div class="loai-nhom">' + d.r.map(function (r, k) { return '<button class="dt-o m' + (k % 4) + (a[i] === k ? ' chon' : '') + '" data-r="' + k + '"><span>' + fmt(r) + '</span></button>'; }).join('') + '</div><div class="xep-nut"><button class="btn primary lg" data-gui' + (xong ? '' : ' disabled') + '>Chốt</button></div>') + '</div>';
          if (khoa) return; $$('[data-k]', el).forEach(function (b) { b.onclick = function () { i = Number(b.dataset.k); ve(); }; });
          $$('[data-r]', el).forEach(function (b) { b.onclick = function () { a[i] = Number(b.dataset.r); K.am('lat'); var n = a.indexOf(-1); if (n >= 0) i = a.indexOf(-1, i) >= 0 ? a.indexOf(-1, i) : n; ve(); }; });
          $('[data-gui]', el).onclick = function () { if (gui(a.slice())) $$('button', el).forEach(function (x) { x.disabled = true; }); };
        } ve();
      },
      kq: function (el, d, kq, cua) { el.innerHTML = '<ul class="loai-ds">' + d.o.map(function (o, k) { var ok = cua && cua[k] === kq.a[k]; return '<li class="' + (!cua ? 'co' : ok ? 'ok' : 'no') + '"><button disabled><b>' + fmt(o) + '</b><small>' + esc(d.r[kq.a[k]]) + '</small></button></li>'; }).join('') + '</ul>'; }
    },
    /* Hệ số phương trình */
    he: {
      ve: function (el, d, gui, khoa) {
        var a = d.o.map(function () { return 1; }), v = d.x.v, ct = d.x.ct;
        el.innerHTML = '<div class="ptr' + (ct ? ' ctr' : '') + '">' + d.o.map(function (c, k) { return ct ? '<span class="ptr-chat"><span class="ptr-ten">' + chat(c) + '</span><span class="ptr-so"><button data-t="' + k + '" aria-label="Tăng chỉ số của ' + c + '"' + (khoa ? ' disabled' : '') + '>+</button><b data-s="' + k + '">1</b><button data-g="' + k + '" aria-label="Giảm chỉ số của ' + c + '"' + (khoa ? ' disabled' : '') + '>−</button></span></span>' : (k === v ? '<span class="ptr-dau">→</span>' : k ? '<span class="ptr-dau">+</span>' : '') + '<span class="ptr-chat"><span class="ptr-so"><button data-t="' + k + '" aria-label="Tăng hệ số của ' + c + '"' + (khoa ? ' disabled' : '') + '>+</button><b data-s="' + k + '">1</b><button data-g="' + k + '" aria-label="Giảm hệ số của ' + c + '"' + (khoa ? ' disabled' : '') + '>−</button></span><span class="ptr-ten">' + chat(c) + '</span></span>'; }).join('') + '</div>' + (khoa ? '' : '<div class="xep-nut"><button class="btn primary lg" data-gui>Chốt</button></div>');
        function dat(k, x) { a[k] = Math.max(1, Math.min(30, x)); $('[data-s="' + k + '"]', el).textContent = a[k]; } $$('[data-t]', el).forEach(function (b) { b.onclick = function () { var k = Number(b.dataset.t); dat(k, a[k] + 1); }; }); $$('[data-g]', el).forEach(function (b) { b.onclick = function () { var k = Number(b.dataset.g); dat(k, a[k] - 1); }; });
        if (!khoa) $('[data-gui]', el).onclick = function () { if (gui(a.slice())) $$('button', el).forEach(function (x) { x.disabled = true; }); };
      },
      kq: function (el, d, kq) { var v = d.x.v; if (d.x.ct) { el.innerHTML = '<div class="ptr dap"><span class="ptr-ten">' + d.o.map(function (c, k) { var n = kq.a[k], t = n > 1 ? c : c.replace(/^\((.*)\)$/, '$1'); return chat(t) + (n > 1 ? '<sub><b>' + n + '</b></sub>' : ''); }).join('') + '</span></div>'; return; } el.innerHTML = '<div class="ptr dap">' + d.o.map(function (c, k) { return (k === v ? '<span class="ptr-dau">→</span>' : k ? '<span class="ptr-dau">+</span>' : '') + '<span class="ptr-chat"><span class="ptr-ten"><b>' + (kq.a[k] > 1 ? kq.a[k] : '') + '</b>' + chat(c) + '</span></span>'; }).join('') + '</div>'; }
    },
    /* Bấm vào bản đồ */
    diem: {
      ve: function (el, d, gui, khoa) {
        var c = null; el.innerHTML = '<div class="bd-khung ' + d.x.b + '">' + bdSvg(d.x.b, '<g id="bd-toi"></g>') + '</div>' + (khoa ? '' : '<div class="xep-nut"><button class="btn primary lg" data-gui disabled>Chốt vị trí</button></div>'); cuonTg(el, d); if (khoa) return; var s = $('.bd', el);
        s.onclick = function (e) { if (s.classList.contains('khoa')) return; var p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; p = p.matrixTransform(s.getScreenCTM().inverse()); c = [Math.round(p.x), Math.round(p.y)]; $('#bd-toi', s).innerHTML = dau(c[0], c[1], 'dau-toi', d.x.b === 'tg' ? 5 : 8); $('[data-gui]', el).disabled = false; };
        $('[data-gui]', el).onclick = function () { if (c && gui(c)) { s.classList.add('khoa'); this.disabled = true; } };
      },
      kq: function (el, d, kq, cua, R) { var tg = d.x.b === 'tg', nh = Object.keys(kq.them).map(function (s) { var a = kq.them[s][0]; return a && Number(s) !== R.toi ? '<circle class="dau-ban" cx="' + a[0] + '" cy="' + a[1] + '" r="' + (tg ? 5 : 7) + '"/>' : ''; }).join(''); el.innerHTML = '<div class="bd-khung ' + d.x.b + '">' + bdSvg(d.x.b, nh + (cua ? '<path class="bd-noi" d="M' + cua.join(' ') + 'L' + kq.a.join(' ') + '"/>' + dau(cua[0], cua[1], 'dau-toi', tg ? 5 : 8) : '') + dau(kq.a[0], kq.a[1], 'dau-dung', tg ? 6 : 9)) + '</div>'; cuonTg(el, d, kq.a[0]); }
    },
    /* Chọn một giá trị trên thanh trượt, càng gần càng nhiều điểm: ước lượng góc, đoán năm, đòn bẩy, tia sáng */
    gan: {
      ve: function (el, d, gui, khoa) {
        var x = d.x, v = x.h === 'donbay' ? 1 : x.h === 'guong' ? 5 : Math.round((x.min + x.max) / 2), dv = x.dv || ''; el.innerHTML = '<div class="gan-khung h-' + x.h + '">' + KT.hinh(x, v) + '</div>' + (khoa ? '' : '<div class="ph-dk"><button class="btn ghost" data-tru aria-label="Giảm một nấc">−</button><label><span><b id="gan-v">' + v + dv + '</b></span><input type="range" min="' + x.min + '" max="' + x.max + '" step="' + (x.buoc || 1) + '" value="' + v + '" id="gan-r" aria-label="Chọn giá trị"></label><button class="btn ghost" data-cong aria-label="Tăng một nấc">+</button><button class="btn primary lg" data-gui>Chốt</button></div>'); if (khoa) return; var r = $('#gan-r', el);
        function dat(y) { v = Math.max(x.min, Math.min(x.max, y)); r.value = v; $('#gan-v', el).textContent = v + dv; if (x.h !== 'goc') $('.gan-khung', el).innerHTML = KT.hinh(x, v); } r.oninput = function () { dat(Number(r.value)); }; $('[data-tru]', el).onclick = function () { dat(v - (x.buoc || 1)); }; $('[data-cong]', el).onclick = function () { dat(v + (x.buoc || 1)); };
        $('[data-gui]', el).onclick = function () { if (gui(v)) $$('button,input', el).forEach(function (z) { z.disabled = true; }); };
      },
      kq: function (el, d, kq, cua) { var dv = d.x.dv || ''; el.innerHTML = '<div class="gan-khung h-' + d.x.h + '">' + KT.hinh(d.x, cua === undefined ? null : cua, kq.a) + '</div>' + (typeof cua === 'number' ? '<p class="muted gan-kq">Em chọn <b>' + cua + dv + '</b>, đáp số là <b>' + kq.a + dv + '</b>.</p>' : ''); }
    },
    /* Ném xiên */
    ban: {
      canh: function (d, goc, cua) {
        var x = d.x, max = Math.max(x.v * x.v / x.g, x.d) * 1.04, W = 1000, H = 400, k = 920 / max, X = function (m) { return 40 + m * k; }, Y = function (m) { return 356 - m * k; };
        function vet(g, lop) { var r = g * Math.PI / 180, T = 2 * x.v * Math.sin(r) / x.g, p = []; for (var i = 0; i <= 40; i++) { var t = T * i / 40; p.push(X(x.v * Math.cos(r) * t).toFixed(1) + ' ' + Y(x.v * Math.sin(r) * t - x.g * t * t / 2).toFixed(1)); } return '<path class="' + lop + '" pathLength="1" d="M' + p.join('L') + '"/>'; }
        return '<svg class="bai-ban" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Bãi bắn, đích cách ' + x.d + ' mét"><path class="ph-dat" d="M0 356h1000v44H0z"/>' + (function () { var h = '', b = max > 100 ? 20 : 10; for (var m = b; m < max; m += b) h += '<path class="ph-vach" d="M' + X(m) + ' 356v8"/><text class="ph-so" x="' + X(m) + '" y="384">' + m + '</text>'; return h; })() + '<g transform="translate(' + X(x.d) + ' 356)"><path class="ph-dich" d="M-20 0a20 7 0 0 0 40 0 20 7 0 0 0-40 0z"/><path d="M0 0v-46" stroke="#8a5a34" stroke-width="4"/><path d="M0-46l26 9-26 9z" fill="#d4452f"/></g>' + (goc === null ? '' : '<path class="ph-nham" d="M40 356l' + (110 * Math.cos(goc * Math.PI / 180)).toFixed(1) + ' ' + (-110 * Math.sin(goc * Math.PI / 180)).toFixed(1) + '"/>') + (cua !== undefined && cua !== null ? vet(cua, 'ph-vet toi') : '') + (cua !== undefined ? vet(d._a, 'ph-vet dung') : '') + '<g transform="translate(40 356) rotate(' + -(goc === null ? cua || d._a || 45 : goc) + ')"><rect class="ph-nong" x="-10" y="-11" width="64" height="22" rx="9"/></g><circle class="ph-banh" cx="40" cy="352" r="17"/></svg>';
      },
      ve: function (el, d, gui, khoa) {
        var g = 45; el.innerHTML = '<div class="ph-khung">' + DANG.ban.canh(d, g) + '</div>' + (khoa ? '' : '<div class="ph-dk"><button class="btn ghost" data-tru aria-label="Giảm 1 độ">−1°</button><label><span>Góc bắn <b id="ph-g">45°</b></span><input type="range" min="1" max="89" value="45" id="ph-r"></label><button class="btn ghost" data-cong aria-label="Tăng 1 độ">+1°</button><button class="btn primary lg" data-gui>Bắn!</button></div>'); if (khoa) return; var r = $('#ph-r', el);
        function dat(x) { g = Math.max(1, Math.min(89, x)); r.value = g; $('#ph-g', el).textContent = g + '°'; $('.ph-khung', el).innerHTML = DANG.ban.canh(d, g); } r.oninput = function () { dat(Number(r.value)); }; $('[data-tru]', el).onclick = function () { dat(g - 1); }; $('[data-cong]', el).onclick = function () { dat(g + 1); };
        $('[data-gui]', el).onclick = function () { if (gui(g)) $$('button,input', el).forEach(function (x) { x.disabled = true; }); };
      },
      kq: function (el, d, kq, cua) { d._a = kq.a; el.innerHTML = '<div class="ph-khung">' + DANG.ban.canh(d, null, cua === undefined ? null : cua) + '</div>' + (typeof cua === 'number' ? '<p class="muted">Em bắn góc ' + cua + '°, đạn rơi ở ' + so(d.x.v * d.x.v * Math.sin(cua * Math.PI / 90) / d.x.g, 1) + ' m.</p>' : ''); }
    }
  };

  /* Hình đi kèm câu hỏi: đồng hồ, lá cờ, phần tô màu, nút nghe */
  function oHinh(d) { return d.x && d.x.h && d.t !== 'gan' && KT.hinh ? '<div class="q-hinh h-' + d.x.h + '">' + KT.hinh(d.x) + '</div>' : ''; }
  function doc(tu, el) { try { var u = new SpeechSynthesisUtterance(tu); u.lang = 'en-US'; u.rate = 0.82; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { if (el) el.insertAdjacentHTML('beforeend', '<p class="muted">Máy này không đọc được tiếng Anh. Từ cần chọn bắt đầu bằng chữ "' + esc(tu[0]) + '" và có ' + tu.length + ' kí tự.</p>'); } }
  function noiHinh(h, d, tuDoc) { var b = $('[data-noi]', h); if (!b || !d.x) return; b.onclick = function () { doc(d.x.s, b.parentNode); }; if (tuDoc) doc(d.x.s, b.parentNode); }

  /* ---------- Các trò ---------- */
  function monGame(c) { return App.subjShort(c.s, c.g) + ' ' + c.g; }
  async function cauMon(c, n) { return (await K.layCau(c.g, c.s)).filter(function (q) { return q.o.length >= 2; }).slice(0, n).map(function (q) { return { t: 'mc', q: q.q, o: q.o, a: q.a, e: q.e, img: q.img, s: c.s }; }); }
  var TRAN = {
    'dua-thuyen': { tro: 'thuyen', ten: 'Đua thuyền rồng', mon: 1, canh: 'song', gioi: 'Trả lời đúng và nhanh, thuyền em lướt lên trước', sinh: cauMon, n: [5, 10, 15, 20], n0: 10, giay: [10, 15, 20, 30, 45, 60], g0: 20, vao: 'Lên thuyền', doi: 'thuyền' },
    'rung-chuong': { tro: 'chuong', ten: 'Rung chuông vàng', mon: 1, canh: 'san', gioi: 'Trả lời sai là dừng cuộc chơi. Người trụ lại cuối cùng rung chuông vàng', sinh: cauMon, n: [10, 15, 20, 30], n0: 15, giay: [10, 15, 20, 30, 45], g0: 20, bot: [0.8, 0.88, 0.94], soBot: 7 },
    'dau-tinh-nham': { tro: 'tinhnham', ten: 'Đấu tính nhẩm', nhanh: 1, gioi: 'Cùng một loạt phép tính, ai đúng nhiều hơn thì thắng. Đúng liên tiếp được thêm điểm', sinh: async function (c) { return KT.tinhNham(c.g, 60); }, giay: [30, 60, 90, 120], g0: 60, bot: [[4.6, 0.8], [3.6, 0.88], [2.8, 0.93]] },
    'xep-chu': { tro: 'xepchu', ten: 'Xếp chữ thành từ', nhanh: 1, gioi: 'Nhìn nghĩa tiếng Việt, bấm các chữ cái để xếp thành từ tiếng Anh', sinh: async function (c) { var V = App.DeMoi.tuVung(await App.Lessons.load(c.g, 'anh'), 1); return KT.xepChu(V, 40); }, giay: [60, 90, 120, 180], g0: 90, bot: [[9, 0.8], [7, 0.88], [5.5, 0.93]] },
    'dong-thoi-gian': { tro: 'moc', ten: 'Dòng thời gian', gioi: 'Bấm các sự kiện lịch sử theo thứ tự, từ sớm nhất đến muộn nhất', sinh: async function (c, n) { return KT.moc(c.g, n); }, n: [5, 8, 10], n0: 8, giay: [20, 30, 45, 60], g0: 30, lop: 4 },
    'ban-do': { tro: 'bando', ten: 'Tìm trên bản đồ', gioi: 'Bấm đúng chỗ trên bản đồ. Càng gần càng nhiều điểm', sinh: async function (c, n, F) { await napBanDo(); return KT.banDo(c.g, n, BD, F.kieu); }, n: [5, 8, 10, 15], n0: 8, giay: [10, 15, 20, 30], g0: 15, lop: 4, kieu: [['', 'Việt Nam và thế giới'], ['vn', 'Việt Nam'], ['tg', 'Thế giới']] },
    'ban-dich': { tro: 'phao', ten: 'Bắn trúng đích', gioi: 'Chọn góc bắn để viên đạn rơi đúng cờ. Càng gần đích càng nhiều điểm', sinh: async function (c, n) { return KT.phao(c.g, n); }, n: [5, 8, 10], n0: 5, giay: [20, 30, 45], g0: 30, lop: 6 },
    'can-bang': { tro: 'canbang', ten: 'Cân bằng phương trình', gioi: 'Bấm + và − để tìm hệ số đúng cho phương trình hóa học', sinh: async function (c, n) { return KT.canBang(c.g, n); }, n: [5, 8, 10], n0: 5, giay: [30, 45, 60, 90], g0: 45, lop: 8, bot: [0.45, 0.6, 0.75] },
    'phan-nhom': { tro: 'phanloai', ten: 'Phân nhóm sinh vật', gioi: 'Xếp từng sinh vật, bộ phận, món ăn vào đúng nhóm', sinh: async function (c, n) { return KT.phanLoai(c.g, n); }, n: [5, 8, 10], n0: 5, giay: [20, 30, 45, 60], g0: 30 },
    'ai-viet': { tro: 'noi', ten: 'Ai viết tác phẩm này?', gioi: 'Nối mỗi tác phẩm với đúng tác giả', sinh: async function (c, n) { return KT.noi(c.g, n); }, n: [5, 8, 10], n0: 5, giay: [20, 30, 45], g0: 30, lop: 6 },
    'tuc-ngu': { tro: 'tucngu', ten: 'Xếp câu tục ngữ', gioi: 'Ghép các mảnh thành câu tục ngữ, ca dao đúng', sinh: async function (c, n) { return KT.tucNgu(c.g, n); }, n: [5, 8, 10], n0: 8, giay: [15, 20, 30, 45], g0: 20 }
  };
  /* ----- Các trò thêm ở bản 2.10 ----- */
  async function tuCua(c) { return App.DeMoi.tuVung(await App.Lessons.load(c.g, 'anh'), 1); }
  /* Câu tiếng Anh đúng, lấy từ phần "Câu đúng" của câu tự sinh trong các unit của lớp */
  async function cauAnh(c) {
    var d = await App.Lessons.load(c.g, 'anh'), ra = c.g <= 3 ? KT.CAU_NHO.slice() : [], co = {}; if (App.Sinh) App.mauTheo(App.Lessons.flat(d).map(function (x) { return { id: x.l.id }; }), Math.random).forEach(function (m) { if (m.t !== 'mc') return; for (var i = 0; i < 6; i++) { var q = App.Sinh.dung(m.m, 1 + Math.floor(Math.random() * 99998), m.b), k = q && String(q.e).match(/Câu đúng: (.+)$/), s = k && k[1].replace(/\*\*/g, '').replace(/^Look! /, '').replace(/ now\.$/, '.'); if (s && !co[s] && /^[A-Z][A-Za-z0-9 ,'-]+[.?!]$/.test(s) && !/ and /.test(s)) { co[s] = 1; ra.push(s); } } });
    return ra.length >= 12 ? ra : ra.concat(KT.CAU_NHO);
  }
  async function cauVan(ids, n) { await App.napSinh('van'); var ra = [], co = {}, thu = 0; while (ra.length < n && thu++ < n * 20) { var q = App.Sinh.dung(ids[Math.floor(Math.random() * ids.length)], 1 + Math.floor(Math.random() * 99998)); if (!q || co[q.q + q.o]) continue; co[q.q + q.o] = 1; ra.push({ t: 'mc', q: q.q, o: q.o, a: q.a, e: q.e, s: 'van' }); } return ra; }
  function chinhTa(g) { return g === 1 ? ['w1a', 'w1b', 'w1c', 'w1d', 'w1e', 'w1f', 'w1g', 'w1h'] : g <= 3 ? ['w1h', 'w2ax', 'w2bx', 'w3ax', 'w2cx', 'w2i'] : g <= 5 ? ['w2bx', 'w3ax', 'w3bx', 'w2cx'] : ['w3ax', 'w3bx', 'w9ax']; }
  function V1(ma, ten, gioi, sinh, them) { return Object.assign({ tro: ma, ten: ten, gioi: gioi, sinh: sinh, n: [5, 8, 10, 15], n0: 10, giay: [10, 15, 20, 30, 45], g0: 20 }, them || {}); }
  Object.assign(TRAN, {
    'nuoc-rut': { tro: 'nuocrut', ten: 'Nước rút kiến thức', mon: 1, nhanh: 1, gioi: 'Ai cũng có cùng loạt câu. Làm theo tốc độ của mình, hết giờ ai đúng nhiều hơn thì thắng', sinh: async function (c) { var ds = (await cauMon(c, 400)).filter(function (q) { return !q.img; }), g1 = ds.filter(function (q) { return q.q.length <= 120 && q.o.every(function (o) { return o.length <= 44; }); }); return (g1.length >= 20 ? g1 : ds).slice(0, 60).map(function (q) { return { t: 'mc', q: q.q, o: q.o, a: q.a, s: q.s }; }); }, giay: [60, 90, 120, 180], g0: 90, bot: [[7, 0.68], [5.6, 0.78], [4.6, 0.87]] },
    'dem-nhanh': V1('dem', 'Đếm nhanh', 'Nhìn tranh, đếm thật nhanh xem có bao nhiêu hình', async function (c, n) { return KT.demNhanh(c.g, n); }, { g0: 15 }),
    'dong-ho': V1('dongho', 'Đồng hồ điểm giờ', 'Nhìn kim đồng hồ, chọn đúng giờ', async function (c, n) { return KT.dongHo(c.g, n); }, { lop: 2 }),
    'phan-so': V1('phanso', 'Phân số bằng hình', 'Nhìn phần tô màu, chọn đúng phân số', async function (c, n) { return KT.phanSo(c.g, n); }, { lop: 3 }),
    'do-goc': V1('dogoc', 'Ước lượng góc', 'Nhìn góc, đoán số đo. Càng gần càng nhiều điểm', async function (c, n) { return KT.doGoc(c.g, n); }, { lop: 4, n0: 8 }),
    'day-so': V1('dayso', 'Dãy số bí ẩn', 'Tìm quy luật rồi chọn số tiếp theo', async function (c, n) { return KT.daySo(c.g, n); }, { g0: 30, giay: [15, 20, 30, 45, 60] }),
    'so-sanh': { tro: 'sosanh', ten: 'So sánh nhanh', nhanh: 1, gioi: 'Bấm dấu lớn hơn, bằng hoặc nhỏ hơn. Đúng liên tiếp được thêm điểm', sinh: async function (c) { return KT.soSanh(c.g, 70); }, giay: [30, 60, 90, 120], g0: 60, bot: [[3.8, 0.8], [3, 0.88], [2.4, 0.93]] },
    'nghe-tu': V1('nghetu', 'Nghe và chọn', 'Nghe từ tiếng Anh rồi chọn đúng từ hoặc đúng nghĩa', async function (c, n) { return KT.ngheTu(await tuCua(c), n); }, { g0: 15 }),
    'noi-tu': V1('noitu', 'Nối từ với nghĩa', 'Nối bốn từ tiếng Anh với nghĩa tiếng Việt', async function (c, n) { return KT.noiTu(await tuCua(c), n); }, { n0: 5, g0: 30 }),
    'xep-cau': V1('xepcau', 'Xếp câu tiếng Anh', 'Bấm các từ theo đúng thứ tự để thành câu', async function (c, n) { return KT.xepCau(await cauAnh(c), n); }, { n0: 8, g0: 30, giay: [15, 20, 30, 45, 60] }),
    'vua-tieng-viet': { tro: 'vuatv', ten: 'Vua tiếng Việt', nhanh: 1, gioi: 'Đọc gợi ý, ghép các chữ cái bị xáo thành từ đúng', sinh: async function (c) { return KT.vuaTiengViet(c.g, 32); }, giay: [60, 90, 120, 180], g0: 120, bot: [[15, 0.7], [12, 0.8], [9, 0.88]], lop: 2 },
    'bat-loi': V1('batloi', 'Bắt lỗi chính tả', 'Tìm từ viết đúng, từ viết sai', async function (c, n) { return cauVan(chinhTa(c.g), n); }, { g0: 15 }),
    'doan-nam': V1('doannam', 'Đoán năm lịch sử', 'Kéo mốc tới đúng năm của sự kiện. Càng gần càng nhiều điểm', async function (c, n) { return KT.doanNam(c.g, n); }, { lop: 5, n0: 8 }),
    'co-nuoc': V1('conuoc', 'Nhìn cờ đoán nước', 'Nhìn quốc kì, chọn đúng tên nước', async function (c, n) { return KT.coNuoc(c.g, n); }, { g0: 10 }),
    'thu-do': V1('thudo', 'Nối nước với thủ đô', 'Nối bốn nước với đúng thủ đô', async function (c, n) { return KT.thuDo(c.g, n); }, { lop: 5, n0: 5, g0: 30 }),
    'chuoi-thuc-an': V1('chuoi', 'Chuỗi thức ăn, vòng đời', 'Bấm sinh vật theo đúng chuỗi thức ăn hoặc vòng đời', async function (c, n) { return KT.chuoi(c.g, n); }, { lop: 3, n0: 8, n: [5, 8, 10], g0: 30 }),
    'lap-cong-thuc': V1('congthuc', 'Lập công thức hóa học', 'Dựa vào hóa trị, chọn chỉ số đúng cho công thức', async function (c, n) { return KT.congThuc(c.g, n); }, { lop: 7, n0: 8, g0: 30 }),
    'nguyen-to': V1('nguyento', 'Nối kí hiệu nguyên tố', 'Nối bốn kí hiệu hóa học với tên nguyên tố', async function (c, n) { return KT.nguyenTo(c.g, n); }, { lop: 7, n0: 5, g0: 30 }),
    'don-bay': V1('donbay', 'Đòn bẩy thăng bằng', 'Đặt quả cân vào đúng vạch để đòn bẩy nằm ngang', async function (c, n) { return KT.donBay(c.g, n); }, { lop: 5, n0: 8, g0: 30 }),
    'guong': V1('guong', 'Tia sáng và gương', 'Xoay tia phản xạ theo đúng định luật phản xạ ánh sáng', async function (c, n) { return KT.guong(c.g, n); }, { lop: 7, n0: 8 })
  });
  App.TRAN = TRAN; var THEO = {}; Object.keys(TRAN).forEach(function (k) { TRAN[k].id = k; THEO[TRAN[k].tro] = k; }); App.troCuaMa = THEO;
  App.tenTro = function (tro) { return THEO[tro] ? TRAN[THEO[tro]].ten : 'Trò chơi'; };

  /* ---------- Phòng giả trên máy, để chơi một mình với các bạn máy ---------- */
  function PhongMay(T, ds, giay, nhan) {
    var TEN = ['Cá Chép', 'Thỏ Trắng', 'Gấu Nâu', 'Mèo Mun', 'Sóc Nhỏ', 'Rùa Vàng', 'Nai Tơ'], b0 = T.bot || [0.55, 0.7, 0.84], so = T.soBot || 3, ng = [{ so: 0, ten: ON.tenMinh() || 'Em', diem: 0, dung: 0, noi: 1, chu: 1 }], cau = -1, han = 0, tl = {}, hen = [], tt = 'cho', me = this, xongDau = false; this.ma = '';
    for (var i = 0; i < so; i++) ng.push({ so: i + 1, ten: (T.canh === 'song' ? 'Thuyền ' : '') + (T.canh === 'song' ? ['Hà Nội', 'Huế', 'Cần Thơ'][i] : TEN[i]), diem: 0, dung: 0, noi: 1 });
    function ban() { return ng.map(function (n) { return Object.assign({}, n); }); } function gui(d) { d = JSON.parse(JSON.stringify(d)); setTimeout(function () { if (tt !== 'dong') nhan(d); }, 0); } function don() { hen.forEach(clearTimeout); hen = []; }
    function an(q) { return { t: q.t, q: q.q, o: q.o, r: q.r, x: q.x, img: q.img, s: q.s }; } function conChoi() { return ng.filter(function (n) { return n.ra === undefined; }); }
    function hang(r) { var k = function (x) { return (x.ra === undefined ? 1e6 : x.ra) * 1e6 + x.diem; }; r.sort(function (a, b) { return k(b) - k(a); }); r.forEach(function (x, i) { x.hang = i && k(r[i - 1]) === k(x) ? r[i - 1].hang : i + 1; }); return r; }
    function het() { don(); tt = 'het'; gui({ k: 'het', ds: hang(ban()) }); }
    function sau() { don(); cau++; if (cau >= ds.length || xongDau) return het(); tt = 'choi'; tl = {}; han = Date.now() + giay * 1000 + 300; gui(Object.assign({ k: 'cau', i: cau, n: ds.length, giay: giay, con: giay * 1000 + 300 }, an(ds[cau]))); hen.push(setTimeout(xong, giay * 1000 + 400)); ng.slice(1).forEach(function (n) { if (n.ra !== undefined) return; var p = b0[(n.so - 1) % b0.length], tre = giay * 1000 * (0.15 + Math.random() * (0.75 - p * 0.45)); hen.push(setTimeout(function () { tl[n.so] = { f: Math.random() < p ? 1 : !ds[cau].t || ds[cau].t === 'mc' || ds[cau].t === 'he' || ds[cau].t === 'cau' ? 0 : Math.round(Math.random() * 70) / 100, con: han - Date.now() }; dem(); }, tre)); }); }
    function dem() { var can = conChoi().length, da = Object.keys(tl).length; gui({ k: 'dem', da: da, can: can }); if (da >= can) xong(); }
    function xong() { if (tt !== 'choi') return; don(); tt = 'kq'; var q = ds[cau], them = {}, con = conChoi(), sai = [], cuu; con.forEach(function (n) { var t = tl[n.so], f = t ? (n.so ? t.f : chamCau(q, t.a)) : 0, d = Math.round(f * (100 + 100 * Math.max(0, t ? t.con : 0) / (giay * 1000 + 300))); n.diem += d; if (f >= (/^(diem|ban|gan)$/.test(q.t) ? 0.5 : 1)) n.dung++; if (f < 1) sai.push(n); them[n.so] = [t && !n.so ? t.a : null, d, f]; });
      if (T.tro === 'chuong') { if (sai.length === con.length) cuu = 1; else sai.forEach(function (n) { n.ra = cau + 1; }); if (con.length - (cuu ? 0 : sai.length) <= 1 || ng[0].ra !== undefined && conChoi().length <= 1) xongDau = true; }
      gui({ k: 'kq', i: cau, q: an(q), a: q.a, e: q.e, them: them, ds: ban(), cuu: cuu, cuoi: cau >= ds.length - 1 || xongDau }); hen.push(setTimeout(sau, q.t === 'mc' ? 5000 : 7500)); }
    /* đấu nhanh */
    var td = 0; function chay() { tt = 'choi'; td = 0; han = Date.now() + giay * 1000 + 3600; gui({ k: 'chay', cau: ds.map(an), giay: giay, con: giay * 1000 + 3600, ds: ban() }); hen.push(setTimeout(het, giay * 1000 + 3700)); ng.slice(1).forEach(function (n) { var b = b0[(n.so - 1) % b0.length], c = 0; (function buoc() { hen.push(setTimeout(function () { if (tt !== 'choi') return; if (Math.random() < b[1]) { n.dung++; c++; n.diem += 10 + Math.min(10, (c - 1) * 2); } else c = 0; gui({ k: 'tien', so: n.so, dung: n.dung, diem: n.diem }); buoc(); }, (n._d ? 0 : 3600) + b[0] * 1000 * (0.6 + Math.random() * 0.8))); n._d = 1; })(); }); }
    var chuoi = 0;
    this.gui = function (o) {
      if (o.k === 'bat-dau') { if (T.nhanh) chay(); else sau(); } else if (o.k === 'tiep' && tt === 'kq') sau();
      else if (o.k === 'tl' && tt === 'choi' && T.nhanh) { if (o.c !== td || !ds[td]) return true; var q = ds[td], ok = chamCau(q, o.a) === 1; td++; if (ok) { ng[0].dung++; chuoi++; ng[0].diem += 10 + Math.min(10, (chuoi - 1) * 2); } else chuoi = 0; gui({ k: 'ktl', c: o.c, ok: ok, a: ok ? undefined : [].concat(q.a)[0], d: ng[0].diem }); gui({ k: 'tien', so: 0, dung: ng[0].dung, diem: ng[0].diem }); }
      else if (o.k === 'tl' && tt === 'choi' && o.c === cau && !tl[0] && ng[0].ra === undefined) { tl[0] = { a: o.a, con: han - Date.now() }; dem(); } return true;
    };
    this.dong = function () { tt = 'dong'; don(); };
    gui({ k: 'phong', ma: '', tro: T.tro, tt: 'cho', toi: 0, chu: true, ds: ban(), soCau: ds.length, giay: giay, may: 1 }); setTimeout(function () { me.gui({ k: 'bat-dau' }); }, 10);
  }

  /* ---------- Một trận: màn hình chọn, sảnh chờ, câu hỏi, kết quả ----------
     o.phong(nhan): phòng của lớp, có sẵn; khi đó không hiện màn hình chọn */
  function tranDau(san, c, alive, T, o) {
    o = o || {}; var P = null, F = App.S['tran_' + T.id] || (App.S['tran_' + T.id] = { n: T.n0, giay: T.g0, xem: App.laGv(), kieu: '' }), t0 = 0, R = null, dong = null;
    K.don(function () { clearInterval(dong); if (P) P.dong(); });
    if (o.phong) { batDau(); san.innerHTML = '<div class="loading">Đang vào phòng…</div>'; P = o.phong(nhan); return; }
    if (App.S.vaoPhong) { var v = App.S.vaoPhong; App.S.vaoPhong = null; san.innerHTML = '<section class="kt-tro"><p class="kt-to">Vào phòng ' + esc(v) + '</p>' + ON.oTen() + '<button class="btn primary lg" id="dt-vao">' + (T.vao || 'Vào chơi') + '</button></section>'; $('#dt-vao').onclick = function () { chay(new ON.Phong(v, ON.layTen(), false, nhan)); }; $('#ol-ten').onkeydown = function (e) { if (e.key === 'Enter') $('#dt-vao').click(); }; return; }
    menu();
    function rung() { clearInterval(dong); if (P) { P.dong(); P = null; } }
    function batDau() { R = { ds: [], tt: 'cho', toi: -1, chon: null }; t0 = Date.now(); }
    function chay(p) { P = p; batDau(); san.innerHTML = '<div class="loading">Đang vào phòng…</div>'; }
    function menu() {
      if (o.phong) { App.go(o.ve); return; } rung(); if (!alive()) return;
      san.innerHTML = '<section class="ol-chon"><p class="kt-to">' + T.gioi + '</p>' + oChon(T, F, c) + (T.lop && c.g < T.lop ? '<div class="callout">Trò này hợp từ lớp ' + T.lop + ' trở lên. Em vẫn chơi được với bộ câu dễ nhất.</div>' : '') + '<div class="ol-hai"><article><h2>Chơi với máy</h2><p class="muted">Đấu với các bạn máy, bắt đầu được ngay.</p><button class="btn primary lg" id="dt-may">' + icon('play') + 'Chơi ngay</button></article>' +
        (ON.coMang() ? '<article><h2>Chơi online</h2><p class="muted">Tối đa 45 bạn, hợp để cả lớp cùng đấu.</p>' + ON.oTen() + '<label class="check"><input type="checkbox" id="dt-x"' + (F.xem ? ' checked' : '') + '><span>Tôi chỉ chiếu màn hình, không chơi</span></label><button class="btn primary lg" id="dt-mo">' + icon('users') + 'Mở phòng mời bạn</button></article>' : '') + '</div></section>';
      noiChon(T, F, san);
      $('#dt-may').onclick = async function () { this.disabled = true; try { var ds = await layDe(T, F, c); if (!alive()) return; if (!ds) { this.disabled = false; return; } chay(new PhongMay(T, ds, F.giay, nhan)); } catch (e) { this.disabled = false; App.fail(e); } };
      var m = $('#dt-mo'); if (m) m.onclick = async function () { F.xem = $('#dt-x').checked; var ten = ON.layTen(); m.disabled = true; try { var ds = await layDe(T, F, c); if (!ds) { m.disabled = false; return; } var j = await ON.hoi('POST', '/v1/choi/tao', { tro: T.tro, s: T.mon ? c.s : '', giay: F.giay, ten: T.mon ? monGame(c) : 'Lớp ' + c.g, ds: ds }); if (!alive()) return; chay(new ON.Phong(j.ma, ten, F.xem, nhan)); } catch (e) { m.disabled = false; App.fail(e); } };
    }
    function nhan(d) {
      if (!alive() || !R) return;
      if (d.k === 'dong') { rung(); if (o.phong) { san.innerHTML = '<section class="kt-tro"><p class="kt-to">Đã rời phòng</p><p class="muted">' + esc(d.m) + '</p><a class="btn primary lg" href="#' + esc(o.ve) + '">Về phòng học</a></section>'; return; } ON.dongPhong(san, d.m, menu); return; }
      if (d.k === 'mat') { var x = $('#dt-tt', san); if (x) x.textContent = 'Mất mạng, đang nối lại…'; return; }
      if (d.ds) R.ds = d.ds;
      if (d.k === 'phong') { Object.assign(R, { toi: d.toi, chu: d.chu, tt: d.tt, ma: d.ma, soCau: d.soCau, giay: d.giay, may: d.may, ten: d.ten, lop: d.lop }); toi_(); if (T.tro === 'bando' && !BD) { napBanDo().then(function () { if (alive()) moLai(d); }).catch(App.fail); return; } return moLai(d); }
      if (d.k === 'nguoi') { toi_(); var t = R.ds.find(function (n) { return n.so === R.toi; }); if (t) R.chu = !!t.chu; if (R.tt === 'cho') sanh(); else veCanh(); return; }
      if (d.k === 'cau') { R.tt = 'choi'; cau(d); } else if (d.k === 'dem') { var o1 = $('#dt-dem', san); if (o1) o1.textContent = d.da + '/' + d.can + ' đã trả lời'; }
      else if (d.k === 'kq') { R.tt = 'kq'; kq(d); } else if (d.k === 'het') { R.tt = 'het'; het(); } else if (d.k === 'moi') { R.tt = 'cho'; t0 = Date.now(); sanh(); } else if (d.k === 'bc') ON.bay(san, d.so, d.e);
      else if (d.k === 'chay') { R.tt = 'choi'; nhanh(d, 0); } else if (d.k === 'ktl') traLoiNhanh(d); else if (d.k === 'tien') { var y = R.ds.find(function (n) { return n.so === d.so; }); if (y) { y.dung = d.dung; y.diem = d.diem; } veCanh(); }
    }
    function toi_() { var t = R.ds.find(function (n) { return n.so === R.toi; }) || {}; R.xem = t.xem; R.ra = t.ra; }
    function moLai(d) { if (d.tt === 'cho') { if (!d.may) sanh(); } else if (d.cau && Array.isArray(d.cau)) nhanh(d, d.vt || 0); else if (d.cau) { cau(d.cau); if (d.cau.da) { R.chon = -1; khoaO(); } } else if (d.kq) { cau(Object.assign({ i: d.kq.i, n: d.soCau, giay: d.giay, con: 0 }, d.kq.q)); kq(d.kq); } else het(); }
    function khoaO() { $$('.dt-tl button,.dt-tl input', san).forEach(function (x) { x.disabled = true; }); $('#dt-tt', san).textContent = 'Đã trả lời, chờ các bạn khác…'; }
    function sanh() {
      var ds = R.ds.filter(function (n) { return !n.xem; }), hinh = function (n) { return T.canh === 'song' ? ON.thuyen(ON.MAU[n.so % 8]) : '<i class="so-deo" style="--c:' + ON.MAU[n.so % 8] + '">' + esc(App.initials(n.ten)) + '</i>'; };
      san.innerHTML = '<section class="ol-sanh">' + (R.lop ? '<div class="ol-moi lop"><div><span class="muted">Phòng giải trí của lớp</span><b class="ol-ma ten">' + esc(R.ten || T.ten) + '</b><p class="muted">' + T.gioi + '.</p></div></div>' : ON.oMoi(R.ma)) + '<div class="ol-ben"><h2>' + (T.canh === 'song' ? 'Bến thuyền' : 'Người chơi') + ' (' + ds.length + ')</h2>' + (ds.length ? '<ul class="ol-ds">' + ds.map(function (n) { return '<li data-so="' + n.so + '" class="' + (n.so === R.toi ? 'toi' : '') + (n.noi ? '' : ' mat') + '">' + hinh(n) + '<b>' + esc(n.ten) + '</b>' + (R.chu && n.so !== R.toi ? '<button class="icon-btn" data-duoi="' + n.so + '" aria-label="Mời ' + esc(n.ten) + ' ra khỏi phòng">' + icon('x') + '</button>' : '') + '</li>'; }).join('') + '</ul>' : '<p class="muted">' + (R.lop ? 'Chưa có em nào vào. Các em đã nhận thông báo, bấm vào chuông là tới đây.' : 'Chưa có ai. Đọc mã phòng cho các bạn nhé.') + '</p>') + '</div><div class="ol-day">' + (R.chu ? '<button class="btn primary lg" id="dt-bd"' + (ds.length ? '' : ' disabled') + '>' + icon('play') + (T.canh === 'song' ? 'Nổi trống, xuất phát' : 'Bắt đầu') + '</button>' : '<p class="ol-cho">' + (R.lop ? 'Chờ thầy cô bắt đầu…' : 'Chờ chủ phòng bắt đầu…') + '</p>') + ON.nutBc() + '<p class="muted small" id="dt-tt">' + (T.nhanh ? R.giay + ' giây' : R.soCau + ' câu') + (R.ten && !R.lop ? ', ' + esc(R.ten) : '') + '</p></div></section>';
      if (!R.lop) ON.noiMoi(san, R.ma, T.ten); ON.noiBc(san, P); var b = $('#dt-bd', san); if (b) b.onclick = function () { b.disabled = true; P.gui({ k: 'bat-dau' }); };
      $$('[data-duoi]', san).forEach(function (x) { x.onclick = function () { P.gui({ k: 'duoi', so: Number(x.dataset.duoi) }); }; });
    }
    /* ----- Cảnh thi đấu phía trên: sông, sàn đấu, đường chạy ----- */
    function xep() { return R.ds.filter(function (n) { return !n.xem; }).sort(function (a, b) { return (b.ra === undefined ? 1e4 : b.ra) - (a.ra === undefined ? 1e4 : a.ra) || b.diem - a.diem || a.so - b.so; }); }
    function lan() { var ds = xep(), k = innerWidth <= 640 || innerHeight < 700 || T.tro === 'bando' || T.tro === 'phao' ? (innerWidth <= 640 && /^(dongho|phanso|dogoc|dem|conuoc|noitu)$/.test(T.tro) ? 2 : 3) : 7, a = ds.slice(0, k), toi = ds.find(function (n) { return n.so === R.toi; }); if (toi && a.indexOf(toi) < 0) a[k - 1] = toi; R.hang = ds; return a.sort(function (x, y) { return x.so - y.so; }); }
    function veCanh() {
      var s = $('.canh', san); if (!s) return;
      if (T.canh === 'san') { var con = R.ds.filter(function (n) { return !n.xem && n.ra === undefined; }).length; s.innerHTML = '<div class="san-dau"><b>' + con + '</b><span>bạn còn trên sàn</span></div><ul class="san-ghe">' + R.ds.filter(function (n) { return !n.xem; }).slice(0, 60).map(function (n) { return '<li data-so="' + n.so + '" class="' + (n.ra !== undefined ? 'ra ' : '') + (n.so === R.toi ? 'toi' : '') + '" style="--c:' + ON.MAU[n.so % 8] + '"><i>' + esc(App.initials(n.ten)) + '</i><span>' + esc(n.ten) + '</span></li>'; }).join('') + '</ul>'; return; }
      var a = lan(), max = T.nhanh ? Math.max(200, R.hang[0] ? R.hang[0].diem * 1.15 : 0) : (R.n || 10) * 175, co = {}, song = T.canh === 'song';
      a.forEach(function (n) { co[n.so] = 1; var e = $('.lan[data-so="' + n.so + '"]', s), tl = Math.min(1, n.diem / max); if (!e) { e = document.createElement('div'); e.className = 'lan' + (n.so === R.toi ? ' toi' : ''); e.setAttribute('data-so', n.so); e.innerHTML = '<div class="tau">' + (song ? ON.thuyen(ON.MAU[n.so % 8]) : '<i class="so-deo" style="--c:' + ON.MAU[n.so % 8] + '">' + esc(App.initials(n.ten)) + '</i>') + '<span></span></div><b class="lan-hang"></b>'; s.insertBefore(e, $('.song-dich', s)); } e.classList.toggle('mat', !n.noi); $('.tau', e).style.setProperty('--x', tl.toFixed(4)); $('.tau span', e).textContent = n.ten; $('.lan-hang', e).textContent = (R.hang.indexOf(n) + 1) + '. ' + n.diem; });
      $$('.lan', s).forEach(function (e) { if (!co[e.getAttribute('data-so')]) e.remove(); }); var k = $('#dt-con', san); if (k) k.textContent = R.hang.length > a.length ? 'và ' + (R.hang.length - a.length) + ' bạn khác' : '';
    }
    function khung() { if (!$('.canh', san)) san.innerHTML = '<div class="canh ' + (T.canh === 'san' ? 'san-khau' : T.canh === 'song' ? 'song' : 'song duong') + '">' + (T.canh === 'san' ? '' : '<div class="song-dich" aria-hidden="true"></div>') + '</div><p class="muted small" id="dt-con"></p><section class="dt-hoi" aria-live="polite"></section>'; }
    function dongHo(con, tong) { clearInterval(dong); var han = Date.now() + con; dong = setInterval(function () { var th = $('#dt-dh', san); if (!alive() || !th) { clearInterval(dong); return; } var c1 = Math.max(0, han - Date.now()); th.style.width = Math.min(100, c1 / tong * 100) + '%'; th.parentNode.classList.toggle('gap', c1 < 4000); var s = $('#dt-gi', san); if (s) s.textContent = Math.ceil(c1 / 1000); if (!c1) clearInterval(dong); }, 100); }
    function cau(d) {
      R.n = d.n; R.i = d.i; R.chon = null; R.d = d; toi_(); U.mon(d.s || (T.mon ? c.s : '')); clearInterval(dong); khung(); veCanh(); var h = $('.dt-hoi', san), nghi = R.xem || R.ra !== undefined, G = DANG[d.t] || DANG.mc;
      if (innerWidth <= 640 && $('.canh', san).getBoundingClientRect().top < 0) $('.canh', san).scrollIntoView({ block: 'start' });
      h.innerHTML = '<div class="dt-dau"><b>Câu ' + (d.i + 1) + '/' + d.n + '</b><span class="dh"><i id="dt-dh"></i></span><span id="dt-dem" class="muted"></span></div><div class="q-text' + (d.t === 'diem' ? ' to' : '') + '">' + (d.t === 'diem' ? icon('search') + ' ' : '') + fmt(d.q || '') + '</div>' + (d.img ? App.figs([d.img]) : '') + oHinh(d) + '<div class="dt-tl"></div><p class="dt-tb" id="dt-tt">' + (R.ra !== undefined && !R.xem ? 'Em đã dừng cuộc chơi, cùng cổ vũ các bạn nhé.' : '') + '</p>';
      G.ve($('.dt-tl', h), d, function (a) { if (R.chon !== null || R.tt !== 'choi') return false; if (!P.gui({ k: 'tl', c: d.i, a: a })) { $('#dt-tt', san).textContent = 'Đang nối lại, em bấm lại sau một giây nhé.'; return false; } R.chon = a; $('#dt-tt', san).textContent = 'Đã trả lời, chờ các bạn khác…'; K.am('lat'); return true; }, nghi); dongHo(d.con, d.giay * 1000); noiHinh(h, d, true);
    }
    function kq(d) {
      clearInterval(dong); var t = (d.them || {})[R.toi], f = t ? t[2] : 0, cua = t && t[0] !== null ? t[0] : undefined, ra0 = R.ra; toi_(); var q = R.d || d.q, G = DANG[q.t] || DANG.mc; if (!$('.dt-tl', san)) return;
      G.kq($('.dt-tl', san), q, d, cua, R); var tb = $('#dt-tt', san), choi = !R.xem && t;
      if (tb) tb.innerHTML = (!choi ? '' : cua === undefined ? '<b class="no">Hết giờ.</b> ' : f === 1 ? '<b class="ok">Chính xác! +' + t[1] + ' điểm.</b> ' : f > 0 ? '<b class="ok">Được ' + Math.round(f * 100) + '%, +' + t[1] + ' điểm.</b> ' : '<b class="no">Chưa đúng.</b> ') + (d.cuu ? '<b>Cả sàn cùng sai nên được cứu trợ!</b> ' : ra0 === undefined && R.ra !== undefined && !R.xem ? '<b class="no">Em dừng ở câu ' + R.ra + '.</b> ' : '') + (d.e && (!/^(he|cau|loai)$/.test(q.t || '') || q.x && q.x.ct) ? '<span class="dt-e">' + fmt(d.e) + '</span>' : '') + (R.chu ? ' <button class="btn sm ghost" id="dt-tiep">' + (d.cuoi ? 'Xem kết quả' : 'Câu tiếp') + '</button>' : '');
      if (tb && innerWidth <= 640) tb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); if (choi) K.am(f >= 0.5 ? 'dung' : 'sai'); veCanh(); $$('.tau', san).forEach(function (x) { x.classList.add('cheo-on'); setTimeout(function () { x.classList.remove('cheo-on'); }, 1500); }); var n = $('#dt-tiep', san); if (n) n.onclick = function () { n.disabled = true; P.gui({ k: 'tiep' }); };
    }
    /* ----- Đấu nhanh ----- */
    function nhanh(d, vt) {
      R.cau = d.cau; R.vt = vt; R.giay = d.giay; toi_(); khung(); veCanh(); var h = $('.dt-hoi', san), cho = d.con - d.giay * 1000; h.classList.add('nhanh');
      h.innerHTML = '<div class="dt-dau"><b id="dt-gi">' + d.giay + '</b><span class="dh"><i id="dt-dh"></i></span><span id="dt-dem" class="muted"></span></div><div id="nh-o"></div>'; var o1 = $('#nh-o', h);
      if (cho > 300) { var dem = Math.ceil(cho / 1000); o1.innerHTML = '<p class="nh-dem">' + dem + '</p>'; var it = setInterval(function () { dem--; var e = $('.nh-dem', san); if (!e || !alive()) { clearInterval(it); return; } if (dem <= 0) { clearInterval(it); batDauNhanh(d.giay * 1000); } else { e.textContent = dem; K.am('lat'); } }, 1000); } else batDauNhanh(d.con, d.giay * 1000);
    }
    function batDauNhanh(con, tong) { dongHo(con, tong || con); if (R.xem) { $('#nh-o', san).innerHTML = '<p class="ol-cho">Các bạn đang thi đấu…</p>'; return; } cauNhanh(); }
    function cauNhanh() {
      var q = R.cau[R.vt], o1 = $('#nh-o', san); if (!o1) return; if (!q) { o1.innerHTML = '<p class="ol-cho">Em đã làm hết các câu. Giỏi quá!</p>'; return; } R.cho = false;
      if (!q.t || q.t === 'mc') {
        var ngan = q.o.every(function (o) { return o.length <= 2; }); o1.innerHTML = '<div class="nh-q ' + (ngan ? 'so' : 'cau') + '">' + fmt(q.q) + '</div>' + oHinh(q) + '<div class="nh-mc' + (ngan ? ' ba' : '') + '">' + q.o.map(function (x, i) { return '<button class="dt-o m' + (i % 4) + '" data-i="' + i + '"><b>' + (ngan ? '' : i + 1) + '</b><span>' + fmt(x) + '</span></button>'; }).join('') + '</div><div class="xep-nut"><button class="btn ghost" data-bo>Bỏ qua</button></div>'; U.mon(q.s || (T.mon ? c.s : ''));
        $$('[data-i]', o1).forEach(function (b, i) { b.onclick = function () { if (R.cho) return; b.classList.add('chon'); guiN(i); }; }); $('[data-bo]', o1).onclick = function () { guiN(-1); };
        R.phim = function (e) { var i = '1234'.indexOf(e.key); if (ngan && '<=>'.indexOf(e.key) >= 0) i = q.o.indexOf(e.key); if (i >= 0 && i < q.o.length) { $$('[data-i]', o1)[i].click(); return true; } };
      } else if (q.t === 'chu') {
        var chon = []; o1.innerHTML = '<p class="nh-q">' + fmt(q.q) + '</p><p class="nh-tu" aria-live="polite">' + q.o.map(function () { return '<i></i>'; }).join('') + '</p><div class="nh-chu">' + q.o.map(function (x, i) { return '<button data-i="' + i + '">' + esc(x) + '</button>'; }).join('') + '</div><div class="xep-nut"><button class="btn ghost" data-xoa>Xóa</button><button class="btn ghost" data-bo>Bỏ qua</button></div>';
        var ve = function () { $$('.nh-tu i', o1).forEach(function (e, i) { e.textContent = chon[i] === undefined ? '' : q.o[chon[i]]; }); $$('[data-i]', o1).forEach(function (b, i) { b.disabled = chon.indexOf(i) >= 0; }); if (chon.length === q.o.length) guiN(chon.map(function (i) { return q.o[i]; }).join('')); };
        $$('[data-i]', o1).forEach(function (b, i) { b.onclick = function () { if (!R.cho && chon.indexOf(i) < 0) { chon.push(i); ve(); } }; }); $('[data-xoa]', o1).onclick = function () { if (!R.cho) { chon.pop(); ve(); } }; $('[data-bo]', o1).onclick = function () { guiN(''); };
        R.phim = function (e) { if (e.key === 'Backspace') { chon.pop(); ve(); return true; } var i = q.o.findIndex(function (x, k) { return x === e.key.toLowerCase() && chon.indexOf(k) < 0; }); if (i >= 0) { chon.push(i); ve(); return true; } };
      } else {
        var s = ''; o1.innerHTML = '<p class="nh-q so">' + fmt(q.q) + '</p><p class="nh-so" aria-live="polite">&nbsp;</p><div class="nh-phim">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '−', '0', '⌫'].map(function (x) { return '<button data-p="' + x + '">' + x + '</button>'; }).join('') + '</div><div class="xep-nut"><button class="btn ghost" data-bo>Bỏ qua</button><button class="btn primary lg" data-ok>Trả lời</button></div>';
        var bam = function (x) { if (R.cho) return; if (x === '⌫') s = s.slice(0, -1); else if (x === '−') s = s[0] === '−' ? s.slice(1) : '−' + s; else if (s.length < 8) s += x; $('.nh-so', o1).textContent = s || '\u00a0'; }, ok = function () { if (/\d/.test(s)) guiN(Number(s.replace('−', '-'))); };
        $$('[data-p]', o1).forEach(function (b) { b.onclick = function () { bam(b.dataset.p); }; }); $('[data-ok]', o1).onclick = ok; $('[data-bo]', o1).onclick = function () { guiN(1e8); };
        R.phim = function (e) { if (/^\d$/.test(e.key)) bam(e.key); else if (e.key === '-' || e.key === '−') bam('−'); else if (e.key === 'Backspace') bam('⌫'); else if (e.key === 'Enter') ok(); else return false; return true; };
      }
    }
    function guiN(a) { if (R.cho || R.tt !== 'choi') return; if (!P.gui({ k: 'tl', c: R.vt, a: a })) { U.toast('Đang nối lại…', 'warn'); return; } R.cho = true; }
    function traLoiNhanh(d) { var o1 = $('#nh-o', san); if (!o1 || d.c !== R.vt) return; o1.classList.remove('ok', 'no'); void o1.offsetWidth; o1.classList.add(d.ok ? 'ok' : 'no'); K.am(d.ok ? 'dung' : 'sai'); var tiep = function () { if (!alive() || R.tt !== 'choi') return; R.vt = d.c + 1; o1.classList.remove('ok', 'no'); cauNhanh(); }; if (d.ok) setTimeout(tiep, 130); else { var bs = $$('.nh-mc [data-i]', o1), e = bs.length ? null : $('.nh-so', o1) || $('.nh-q', o1); if (bs[d.a]) bs[d.a].classList.add('dung'); bs.forEach(function (b, i) { if (i !== d.a) b.classList.add('mo'); }); if (e) e.innerHTML = '<span class="no">' + (typeof d.a === 'number' ? String(d.a).replace('-', '−') : esc(d.a || '')) + '</span>'; setTimeout(tiep, bs.length && bs.length > 3 ? 1500 : 900); } }
    if (T.nhanh) { var ph = function (e) { if (!alive()) { document.removeEventListener('keydown', ph); return; } if (R && R.tt === 'choi' && R.phim && !R.cho && $('#nh-o', san) && !/input|textarea/i.test(e.target.tagName) && !e.ctrlKey && !e.metaKey && R.phim(e)) e.preventDefault(); }; document.addEventListener('keydown', ph); K.don(function () { document.removeEventListener('keydown', ph); }); }

    /* ----- Kết quả ----- */
    function het() {
      clearInterval(dong); var ds = R.ds.filter(function (n) { return !n.xem; }).sort(function (a, b) { return (a.hang || 99) - (b.hang || 99) || b.diem - a.diem; }), m = ds.find(function (n) { return n.so === R.toi; }), a = [ds[1], ds[0], ds[2]], h = m ? m.hang : 0;
      if (m && !R.luu) K.luuKq(T.ten, m.dung, T.nhanh ? Math.max(m.dung, R.vt || 1) : R.n || R.soCau || 10, t0, R.may ? { thang: h === 1 ? 15 : 0 } : { hang: h, nguoi: ds.length }); var them = m ? App.tinhDiem('results', { kind: 'game', title: T.ten, correct: m.dung, hang: R.may ? 0 : h, nguoi: R.may ? 0 : ds.length, thang: R.may && h === 1 ? 15 : 0 }).gt : 0;
      var so1 = function (n) { return T.canh === 'san' ? (n.ra === undefined ? 'trụ tới cuối' : 'dừng ở câu ' + n.ra) : n.diem + ' điểm<br>đúng ' + n.dung + ' câu'; };
      san.innerHTML = '<section class="kt-tro"><p class="kt-to">' + (h === 1 ? (T.canh === 'song' ? 'Thuyền em về nhất!' : T.canh === 'san' ? 'Em rung được chuông vàng!' : 'Em thắng rồi!') : h > 1 ? 'Em đứng thứ ' + h + ' trên ' + ds.length : ds[0] ? esc(ds[0].ten) + ' về nhất!' : 'Hết trận') + '</p>' + (them ? '<p class="kt-diem" data-gt>+' + them + ' điểm giải trí</p>' : '') + '<div class="buc">' + a.map(function (n, i) { var x = [2, 1, 3][i]; return n ? '<div class="buc-o h' + x + (n.so === R.toi ? ' toi' : '') + '"><b>' + esc(n.ten) + '</b><span>' + so1(n) + '</span><i>' + (n.hang || x) + '</i></div>' : '<div class="buc-o"></div>'; }).join('') + '</div>' + (ds.length > 3 ? '<ol class="dt-bang">' + ds.slice(3).map(function (n) { return '<li value="' + n.hang + '" class="' + (n.so === R.toi ? 'toi' : '') + '">' + esc(n.ten) + ' <span>' + so1(n).replace('<br>', ', ') + '</span></li>'; }).join('') + '</ol>' : '') +
        '<div class="row-gap">' + (R.may ? '<button class="btn primary lg" id="dt-lai">' + icon('reset') + 'Chơi lại</button>' : R.chu ? '<button class="btn primary lg" id="dt-van">' + icon('reset') + 'Ván nữa cùng phòng</button>' : '<p class="ol-cho">' + (R.lop ? 'Chờ thầy cô mở ván mới…' : 'Chờ chủ phòng mở ván mới…') + '</p>') + (o.phong ? '<a class="btn ghost lg" href="#' + esc(o.ve) + '">Về phòng học</a>' : '<button class="btn ghost lg" id="dt-ve">Về màn hình đầu</button>') + '</div></section>';
      if (h === 1) { K.phaoGiay(san); K.am('thang'); } var l = $('#dt-lai', san); if (l) l.onclick = menu; var v1 = $('#dt-ve', san); if (v1) v1.onclick = menu; var v2 = $('#dt-van', san); if (v2) v2.onclick = function () { P.gui({ k: 'van-moi', xao: true }); };
    }
  }
  /* Ô chọn số câu, thời gian, dùng chung cho màn hình chọn và khi thầy cô mở phòng cho lớp */
  function oChon(T, F, c) {
    var sel = function (id, nhan, ds, v, chu) { return '<label class="field"><span>' + nhan + '</span><select class="input" data-f="' + id + '">' + ds.map(function (n) { var k = Array.isArray(n) ? n[0] : n; return '<option value="' + k + '"' + (String(k) === String(v) ? ' selected' : '') + '>' + (Array.isArray(n) ? n[1] : n + (chu || '')) + '</option>'; }).join('') + '</select></label>'; };
    return (c ? '<p class="muted">' + (T.mon ? 'Câu hỏi: ' + esc(App.subjShort(c.s, c.g)) + ' lớp ' + c.g + '. <a href="#trochoi">Đổi lớp, đổi môn</a>' : 'Độ khó theo lớp ' + c.g + '. <a href="#trochoi">Đổi lớp</a>') + '</p>' : '') + '<div class="row2 ol-dat">' + (T.kieu ? sel('kieu', 'Bản đồ', T.kieu, F.kieu) : '') + (T.nhanh ? '' : sel('n', 'Số câu', T.n, F.n)) + sel('giay', T.nhanh ? 'Thời gian thi đấu' : 'Giây mỗi câu', T.giay, F.giay, ' giây') + '</div>';
  }
  function noiChon(T, F, el) { $$('[data-f]', el).forEach(function (s) { s.onchange = function () { F[s.dataset.f] = s.dataset.f === 'kieu' ? s.value : Number(s.value); }; }); }
  async function layDe(T, F, c) { var ds = await T.sinh(c, F.n, F); if (ds.length < 3) { U.toast('Chưa đủ câu hỏi cho lớp và môn này. Chọn lớp hoặc môn khác nhé.', 'warn'); return null; } return ds; }
  App.TranDau = { chay: tranDau, oChon: oChon, noiChon: noiChon, layDe: layDe };
  Object.keys(TRAN).forEach(function (id) { K.CHOI[id] = function (san, c, alive) { return tranDau(san, c, alive, TRAN[id]); }; });
})();
