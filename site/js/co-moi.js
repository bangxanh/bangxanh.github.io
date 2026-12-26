/* Bảng Xanh – Cờ vua, Cờ lật, Bốn quân thẳng hàng (với máy, hai người, online); Sudoku và Ghép số 2048 (chơi một mình).
   Luật cờ ở luat-co-2.js, khung cờ hai người ở choi-online.js. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, K = App.KhuTro, L = window.LuatCo, KHO = 'ABCDEFGH';
  function dau2(b) { return '<i class="co-q q' + b + '"></i>'; }

  /* ===== Cờ lật ===== */
  K.CHOI['co-lat'] = function (san, c, alive) {
    App.KhungCo(san, alive, {
      tro: 'colat', ten: 'Cờ lật', luat: L.Lat, dau: dau2, diem: function (S, b) { return S.dem[b] + ' quân'; },
      luatChoi: '<ul><li>Quân đen đi trước. Mỗi lượt đặt một quân sao cho kẹp được quân của bạn giữa hai quân của mình, theo hàng ngang, dọc hoặc chéo.</li><li>Tất cả quân bị kẹp lật thành màu của mình. Chỗ đặt được có chấm nhỏ.</li><li>Không có chỗ đặt thì mất lượt. Khi cả hai không đi được nữa, ai nhiều quân hơn thì thắng.</li><li>Mẹo: giữ bốn góc bàn, vì quân ở góc không bao giờ bị lật.</li></ul>',
      ve: function (el, S, x) {
        if (!$('.cl', el)) el.innerHTML = '<div class="cl" role="grid" aria-label="Bàn cờ lật">' + S.b.map(function (_, i) { return '<button data-n="' + i + '" aria-label="Ô ' + KHO[i & 7] + (8 - (i >> 3)) + '"><i></i></button>'; }).join('') + '</div>';
        var B = $('.cl', el), di = x.duoc ? L.Lat.cacNuoc(S) : []; B.classList.toggle('khoa', !x.duoc); B.onclick = function (e) { var b = e.target.closest('[data-n]'); if (b && di.indexOf(Number(b.dataset.n)) >= 0) x.di(Number(b.dataset.n)); };
        $$('[data-n]', el).forEach(function (b, i) { b.className = (S.b[i] ? 'q' + S.b[i] : di.indexOf(i) >= 0 ? 'di' : '') + (S.cuoi === i ? ' cuoi' : ''); });
        if (di.length === 1 && di[0] === 64) { U.toast((x.luot === 1 ? 'Quân đen' : 'Quân trắng') + ' không có chỗ đặt, mất lượt này.', 'warn'); setTimeout(function () { if (el.isConnected) x.di(64); }, 900); }
      },
      chay: function () { return new Promise(function (r) { setTimeout(r, 120); }); }
    });
  };

  /* ===== Bốn quân thẳng hàng ===== */
  K.CHOI['bon-quan'] = function (san, c, alive) {
    App.KhungCo(san, alive, {
      tro: 'bonquan', ten: 'Bốn quân thẳng hàng', luat: L.Bon, dau: dau2,
      luatChoi: '<ul><li>Hai người thay nhau thả một quân vào cột bất kì. Quân rơi xuống ô trống thấp nhất của cột.</li><li>Ai có bốn quân liền nhau theo hàng ngang, dọc hoặc chéo trước thì thắng.</li><li>Mẹo: chiếm cột giữa, và nhìn xem quân mình vừa thả có mở đường cho bạn không.</li></ul>',
      ve: function (el, S, x) {
        if (!$('.bq', el)) { var h = ''; for (var c1 = 0; c1 < 7; c1++) { h += '<button class="bq-cot" data-c="' + c1 + '" aria-label="Thả vào cột ' + (c1 + 1) + '">'; for (var r = 0; r < 6; r++) h += '<i data-o="' + (r * 7 + c1) + '"></i>'; h += '</button>'; } el.innerHTML = '<div class="bq">' + h + '</div>'; }
        $('.bq', el).classList.toggle('khoa', !x.duoc); $('.bq', el).setAttribute('data-luot', x.luot); $$('[data-c]', el).forEach(function (b) { b.onclick = function () { if (x.duoc && L.Bon.hop(S, Number(b.dataset.c))) x.di(Number(b.dataset.c)); }; b.classList.toggle('day', !!S.b[Number(b.dataset.c)]); });
        $$('[data-o]', el).forEach(function (o) { var i = Number(o.dataset.o); o.className = (S.b[i] ? 'q' + S.b[i] : '') + (S.hang && S.hang.indexOf(i) >= 0 ? ' thang' : '') + (S.cuoi === i ? ' cuoi' : ''); });
      },
      chay: function (el, S, n) { var i = L.Bon.o(S.b, n), o = $('[data-o="' + i + '"]', el); if (!o || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve(); o.className = 'q' + S.luot + ' roi'; o.style.setProperty('--cao', (Math.floor(i / 7) + 1)); return new Promise(function (r) { setTimeout(r, 130 + 70 * Math.floor(i / 7)); }); }
    });
  };

  /* ===== Cờ vua. Quân cờ tự vẽ ===== */
  var HQ = ['', '<path d="M22.500 9a5.500 5.500 0 0 1 3.900 9.400c3 1.500 4.600 4.400 4 7.600h-3c.5 5.500 3.500 7.500 5.600 11H12c2.100-3.500 5.100-5.500 5.600-11h-3c-.6-3.200 1-6.100 4-7.600A5.500 5.500 0 0 1 22.500 9z"/>',
    '<path d="M14 37c-.5-7 7-10 8-16-3 3-6 3.500-8 6l-4-3.500c1-6 5-11.500 11-14L20 5l6 3.500C33 12 35 24 34 37z"/><circle class="mat" cx="20" cy="14.500" r="1.400"/>',
    '<path d="M22.500 6.500a2.600 2.600 0 0 1 1.700 4.500c5 3 7.300 7.500 6.300 11.500-.6 2.300-2 3.500-3.500 4.500l2.500 6.500h-14L18 27c-1.500-1-2.900-2.200-3.500-4.500-1-4 1.300-8.500 6.300-11.500a2.600 2.600 0 0 1 1.700-4.500z"/><path d="M12 37c4-3 17-3 21 0z"/><path class="net" d="M22.500 15v7M19 18.500h7"/>',
    '<path d="M12 8h5v3.500h3V8h5v3.500h3V8h5v9l-3.500 3V31l3.500 6H12l3.500-6V20L12 17z"/><path class="net" d="M15.500 20h14M15.500 31h14"/>',
    '<path d="M8 13l6 11 1-14 6 12.500L22.500 8 24 22.500 30 10l1 14 6-11-4.500 18.500 1 5.500h-22l1-5.500z"/><circle cx="8" cy="11.500" r="2.300"/><circle cx="15" cy="8.500" r="2.300"/><circle cx="22.500" cy="6.500" r="2.300"/><circle cx="30" cy="8.500" r="2.300"/><circle cx="37" cy="11.500" r="2.300"/>',
    '<path d="M21 4.500h3V8h3.500v3H24v4c3-2.500 11-2.500 12 4 .7 5-5 8.500-5 12l1 6H13l1-6c0-3.500-5.700-7-5-12 1-6.500 9-6.500 12-4v-4h-3.500V8H21z"/><path class="net" d="M14 31h17M22.500 17v11"/>'];
  function quan(v) { return v ? '<svg viewBox="0 0 45 45" class="cv-q ' + (v > 0 ? 'tr' : 'den') + '" aria-hidden="true">' + HQ[Math.abs(v)] + '</svg>' : ''; }
  K.CHOI['co-vua'] = function (san, c, alive) {
    var V = L.Vua;
    App.KhungCo(san, alive, {
      tro: 'covua', ten: 'Cờ vua', luat: V, dau: function (b) { return '<i class="cv-dau">' + quan(b === 1 ? 6 : -6) + '</i>'; }, diem: function (S, b) { var m = b === 1 ? 1 : -1, g = [0, 1, 3, 3, 5, 9, 0], t = S.b.reduce(function (s, q) { return s + (q ? (q > 0 ? 1 : -1) * g[Math.abs(q)] : 0); }, 0) * m; return [S.chieu && S.luot === b && !S.het ? 'đang bị chiếu' : '', t > 0 ? 'hơn ' + t + ' điểm quân' : '', S.het && S.vi ? S.vi : ''].filter(Boolean).join(', '); },
      luatChoi: '<ul><li>Quân trắng đi trước. Bấm vào quân của mình, các ô đi được sẽ hiện chấm, bấm tiếp vào ô muốn đến.</li><li><b>Tốt</b> đi thẳng một ô, lần đầu được đi hai ô, ăn chéo. <b>Mã</b> đi hình chữ L, nhảy qua quân khác. <b>Tượng</b> đi chéo. <b>Xe</b> đi ngang, dọc. <b>Hậu</b> đi cả ngang, dọc, chéo. <b>Vua</b> đi một ô.</li><li>Nhập thành: bấm vào vua rồi bấm vào ô cách hai ô về phía xe. Có luật bắt tốt qua đường. Tốt tới hàng cuối được phong hậu.</li><li>Vua bị tấn công là bị chiếu, phải gỡ ngay. Không gỡ được là <b>chiếu hết</b>, thua ván. Hết nước đi mà không bị chiếu, lặp thế cờ ba lần, 50 nước không ăn quân thì hòa.</li></ul>',
      ve: function (el, S, x) {
        var lat = x.duoi === 2; if (!$('.cv', el) || el._lat !== lat) { el._lat = lat; el._chon = null; var h = ''; for (var k = 0; k < 64; k++) { var i = lat ? 63 - k : k, r = i >> 3, c1 = i & 7; h += '<button data-n="' + i + '" class="' + ((r + c1) % 2 ? 'sam' : 'nhat') + '">' + (k % 8 === 0 ? '<b class="cv-h">' + (8 - r) + '</b>' : '') + (k > 55 ? '<b class="cv-c">' + KHO[c1].toLowerCase() + '</b>' : '') + '<span></span></button>'; } el.innerHTML = '<div class="cv" role="grid" aria-label="Bàn cờ vua">' + h + '</div>'; }
        if (el._nuoc !== S.nuoc || !x.duoc) el._chon = null; el._nuoc = S.nuoc; var B = $('.cv', el), m = S.luot === 1 ? 1 : -1; B.classList.toggle('khoa', !x.duoc);
        function to() {
          var di = el._chon === null ? [] : V.cacNuoc(S, el._chon).map(function (n) { return n & 63; });
          $$('[data-n]', el).forEach(function (b) { var i = Number(b.dataset.n), v = S.b[i], s = $('span', b); if (b._v !== v) { b._v = v; s.innerHTML = quan(v); } b.classList.toggle('chon', i === el._chon); b.classList.toggle('di', di.indexOf(i) >= 0); b.classList.toggle('an', di.indexOf(i) >= 0 && !!v); b.classList.toggle('cuoi', !!S.cuoi && S.cuoi.indexOf(i) >= 0); b.classList.toggle('chieu', !!S.chieu && v === m * 6); b.setAttribute('aria-label', KHO[i & 7].toLowerCase() + (8 - (i >> 3)) + (v ? ', ' + V.TEN[Math.abs(v)] + (v > 0 ? ' trắng' : ' đen') : '')); });
        }
        B.onclick = function (e) { var b = e.target.closest('[data-n]'); if (!b || !x.duoc) return; var i = Number(b.dataset.n); if (el._chon !== null && V.hop(S, el._chon * 64 + i)) { var n = el._chon * 64 + i; el._chon = null; x.di(n); return; } el._chon = S.b[i] * m > 0 && el._chon !== i ? i : null; to(); }; to();
      },
      chay: function (el, S, n) {
        var a = $('[data-n="' + (n >> 6) + '"]', el), b = $('[data-n="' + (n & 63) + '"]', el), q = a && $('svg', a); if (!q || !b || matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve(); $$('.di,.chon', el).forEach(function (y) { y.classList.remove('di', 'chon', 'an'); });
        var p = a.getBoundingClientRect(), t = b.getBoundingClientRect(); a.style.zIndex = 3; q.style.transition = 'transform .22s ease-out'; q.style.transform = 'translate(' + (t.left - p.left) + 'px,' + (t.top - p.top) + 'px)'; return new Promise(function (r) { setTimeout(function () { a.style.zIndex = ''; r(); }, 230); });
      }
    });
  };

  /* ===== Sudoku: đề nào cũng chỉ có một lời giải ===== */
  function khungSo(n) { return n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3]; }   // [hàng, cột] của một khối
  function duoc(b, n, i, v) { var k = khungSo(n), r = Math.floor(i / n), c = i % n, j; for (j = 0; j < n; j++) if (b[r * n + j] === v || b[j * n + c] === v) return false; var r0 = r - r % k[0], c0 = c - c % k[1]; for (j = 0; j < n; j++) if (b[(r0 + Math.floor(j / k[1])) * n + c0 + j % k[1]] === v) return false; return true; }
  function itNhat(b, n) { var t = null, m = 99; for (var i = 0; i < n * n; i++) if (!b[i]) { var a = []; for (var v = 1; v <= n; v++) if (duoc(b, n, i, v)) a.push(v); if (a.length < m) { m = a.length; t = [i, a]; if (m < 2) break; } } return t; }
  function giai(b, n, xao) { var t = itNhat(b, n); if (!t) return b.slice(); var a = xao ? U.shuffle(t[1]) : t[1]; for (var k = 0; k < a.length; k++) { b[t[0]] = a[k]; var r = giai(b, n, xao); if (r) return r; } b[t[0]] = 0; return null; }
  function demGiai(b, n, tran) { var t = itNhat(b, n); if (!t) return 1; var s = 0; for (var k = 0; k < t[1].length && s < tran; k++) { b[t[0]] = t[1][k]; s += demGiai(b, n, tran - s); } b[t[0]] = 0; return s; }
  function taoDe(n, con) { var g = giai(new Array(n * n).fill(0), n, true); g = g.slice(); var d = g.slice(), th = U.shuffle(d.map(function (_, i) { return i; })), so = n * n; for (var k = 0; k < th.length && so > con; k++) { var v = d[th[k]]; d[th[k]] = 0; if (demGiai(d.slice(), n, 2) !== 1) d[th[k]] = v; else so--; } return { de: d, giai: g }; }
  App.SudokuThu = { taoDe: taoDe, demGiai: demGiai, duoc: duoc };
  K.CHOI.sudoku = async function (san, c, alive) {
    var MUC = [['4 × 4', 4, 6, 5], ['6 × 6', 6, 14, 8], ['9 × 9 dễ', 9, 42, 11], ['9 × 9 khó', 9, 28, 15]], m = App.S.sudoku; if (m === undefined) m = c.g <= 3 ? 0 : c.g <= 5 ? 1 : 2;
    function menu() { var kl = K.kyLuc('sdk_' + m); san.innerHTML = '<section class="kt-tro"><p class="kt-to">Điền số cho đủ bàn</p><div class="chips giua">' + MUC.map(function (x, i) { return '<button class="chip ' + (i === m ? 'on' : '') + '" data-m="' + i + '">' + x[0] + '</button>'; }).join('') + '</div><p class="muted">Mỗi hàng, mỗi cột, mỗi khối đậm có đủ các số từ 1 đến ' + MUC[m][1] + ', không số nào lặp lại.' + (kl.v ? ' Nhanh nhất của em: ' + U.dur(kl.v) + '.' : '') + '</p><button class="btn primary lg" id="sk-bd">' + icon('play') + 'Bắt đầu</button></section>'; $$('[data-m]', san).forEach(function (b) { b.onclick = function () { m = App.S.sudoku = Number(b.dataset.m); menu(); }; }); $('#sk-bd', san).onclick = choi; }
    function choi() {
      var n = MUC[m][1], k = khungSo(n), D = taoDe(n, MUC[m][2]), b = D.de.slice(), chon = b.indexOf(0), sai = 0, t0 = Date.now(), dong, het = false, ghi = {}, nhap = false;
      san.innerHTML = '<div class="sk"><div class="dt-dau"><b id="sk-g">0:00</b><span class="muted" id="sk-s"></span><button class="btn ghost sm" id="sk-n" aria-pressed="false">Ghi nháp</button></div><div class="sk-ban n' + n + '" style="--n:' + n + '" role="grid" aria-label="Bàn Sudoku ' + n + ' × ' + n + '">' + b.map(function (v, i) { var r = Math.floor(i / n), c1 = i % n; return '<button data-i="' + i + '" class="' + (v ? 'co' : '') + ((c1 + 1) % k[1] === 0 && c1 < n - 1 ? ' vp' : '') + ((r + 1) % k[0] === 0 && r < n - 1 ? ' vd' : '') + '" aria-label="Hàng ' + (r + 1) + ', cột ' + (c1 + 1) + '"></button>'; }).join('') + '</div><div class="sk-so">' + b.slice(0, n).map(function (_, i) { return '<button data-v="' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') + '<button data-v="0" aria-label="Xóa số">⌫</button></div></div>';
      function ve() { $('#sk-s', san).textContent = sai ? 'Sai ' + sai + ' lần' : ''; var vc = b[chon]; $$('[data-i]', san).forEach(function (o, i) { var g = ghi[i]; o.innerHTML = b[i] ? b[i] : g && g.length ? '<small>' + g.slice().sort().join(' ') + '</small>' : ''; o.classList.toggle('chon', i === chon); o.classList.toggle('cung', i !== chon && (Math.floor(i / n) === Math.floor(chon / n) || i % n === chon % n)); o.classList.toggle('trung', !!vc && b[i] === vc); o.classList.toggle('sai', !!b[i] && !D.de[i] && b[i] !== D.giai[i]); }); $$('.sk-so [data-v]', san).forEach(function (x) { var v = Number(x.dataset.v); if (v) x.classList.toggle('du', b.filter(function (y, i) { return y === v && y === D.giai[i]; }).length >= n); }); }
      function dien(v) { if (het || D.de[chon] || b[chon] === D.giai[chon]) return; if (nhap && v) { var g = ghi[chon] = ghi[chon] || [], j = g.indexOf(v); if (j >= 0) g.splice(j, 1); else g.push(v); b[chon] = 0; ve(); return; } b[chon] = v; if (v) { ghi[chon] = []; if (v === D.giai[chon]) K.am('lat'); else { sai++; K.am('sai'); } } ve(); if (b.every(function (x, i) { return x === D.giai[i]; })) xong(); }
      function xong() { het = true; dung(); var g = Math.round((Date.now() - t0) / 1000), kl = K.kyLuc('sdk_' + m, g, true); K.luuKq('Sudoku', 1, 1 + Math.min(sai, 9), t0, { thang: Math.max(3, MUC[m][3] - sai) }); K.am('thang'); setTimeout(function () { if (alive()) K.ketThuc(san, { tieude: sai ? 'Đã xong bàn số!' : 'Không sai số nào!', so: U.dur(g), loi: 'Bàn ' + MUC[m][0] + (sai ? ', sai ' + sai + ' lần.' : '.') + (kl.moi ? ' Kỉ lục mới của em!' : ''), vui: true, lai: menu }); }, 700); }
      function phim(e) { if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.modal-back')) return; var d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key]; if (d) { chon = (chon + d + n * n) % (n * n); ve(); } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= n) dien(Number(e.key)); else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') dien(0); else return; e.preventDefault(); }
      function dung() { clearInterval(dong); document.removeEventListener('keydown', phim); }
      dong = setInterval(function () { var g = $('#sk-g', san); if (!alive() || !g) { dung(); return; } g.textContent = U.dur(Math.round((Date.now() - t0) / 1000)); }, 1000); document.addEventListener('keydown', phim); K.don(dung);
      $('.sk-ban', san).onclick = function (e) { var o = e.target.closest('[data-i]'); if (o) { chon = Number(o.dataset.i); ve(); } }; $$('.sk-so [data-v]', san).forEach(function (x) { x.onclick = function () { dien(Number(x.dataset.v)); }; }); $('#sk-n', san).onclick = function () { nhap = !nhap; this.setAttribute('aria-pressed', nhap); this.classList.toggle('primary', nhap); this.classList.toggle('ghost', !nhap); }; ve();
    } menu();
  };

  /* ===== Ghép số 2048 ===== */
  function dich(b, h) { /* h: 0 trái, 1 phải, 2 lên, 3 xuống → { b, diem, doi } */
    var ra = new Array(16).fill(0), diem = 0, doi = false; for (var i = 0; i < 4; i++) { var o = []; for (var j = 0; j < 4; j++) o.push(h === 0 ? i * 4 + j : h === 1 ? i * 4 + 3 - j : h === 2 ? j * 4 + i : (3 - j) * 4 + i); var v = o.map(function (x) { return b[x]; }).filter(Boolean), t = []; for (j = 0; j < v.length; j++) if (v[j] === v[j + 1]) { t.push(v[j] * 2); diem += v[j] * 2; j++; } else t.push(v[j]); o.forEach(function (x, k) { ra[x] = t[k] || 0; if (ra[x] !== b[x]) doi = true; }); } return { b: ra, diem: diem, doi: doi };
  }
  App.Dich2048 = dich;
  K.CHOI['ghep-so'] = async function (san, c, alive) {
    var b, diem, t0, het, moi;
    function them() { var t = []; b.forEach(function (v, i) { if (!v) t.push(i); }); if (!t.length) return; moi = t[Math.floor(Math.random() * t.length)]; b[moi] = Math.random() < 0.9 ? 2 : 4; }
    function menu() { var kl = K.kyLuc('2048'); san.innerHTML = '<section class="kt-tro"><p class="kt-to">Ghép hai số giống nhau, tới 2048</p><p class="muted">Vuốt hoặc bấm phím mũi tên để dồn các ô về một phía. Hai ô cùng số chạm nhau thì cộng lại thành một ô.' + (kl.v ? ' Kỉ lục của em: ' + U.num(kl.v, 0) + ' điểm.' : '') + '</p><button class="btn primary lg" id="gs-bd">' + icon('play') + 'Bắt đầu</button></section>'; $('#gs-bd', san).onclick = choi; }
    function choi() {
      b = new Array(16).fill(0); diem = 0; het = false; t0 = Date.now(); them(); them();
      san.innerHTML = '<div class="gs"><div class="dt-dau"><b id="gs-d">0</b><span class="muted">điểm</span><span class="gs-nut">' + [['←', 0, 'Dồn sang trái'], ['↑', 2, 'Dồn lên'], ['↓', 3, 'Dồn xuống'], ['→', 1, 'Dồn sang phải']].map(function (x) { return '<button class="icon-btn" data-h="' + x[1] + '" aria-label="' + x[2] + '">' + x[0] + '</button>'; }).join('') + '</span><button class="btn ghost sm" id="gs-x">Dừng</button></div><div class="gs-ban" id="gs-ban">' + b.map(function () { return '<i></i>'; }).join('') + '</div></div>'; ve();
      function ve() { $('#gs-d', san).textContent = diem; $$('#gs-ban i', san).forEach(function (o, i) { var v = b[i]; o.textContent = v || ''; o.className = v ? 's' + Math.min(4096, v) + (v > 512 ? ' dai' : '') + (i === moi ? ' moi' : '') : ''; }); }
      function di(h) { if (het) return; var r = dich(b, h); if (!r.doi) return; b = r.b; diem += r.diem; K.am(r.diem ? 'dung' : 'lat'); them(); ve(); if (Math.max.apply(0, b) >= 2048 && !choi.da) { choi.da = true; U.toast('Em đã ghép được 2048! Chơi tiếp để lên điểm cao hơn.', 'ok'); K.phaoGiay(san); } if ([0, 1, 2, 3].every(function (k) { return !dich(b, k).doi; })) xong(); }
      function xong() { if (het) return; het = true; dung(); var lon = Math.max.apply(0, b), kl = K.kyLuc('2048', diem); K.luuKq('Ghép số 2048', 1, 1, t0, { thang: lon >= 2048 ? 15 : lon >= 1024 ? 12 : lon >= 512 ? 9 : lon >= 256 ? 6 : lon >= 128 ? 3 : 0 }); setTimeout(function () { if (alive()) K.ketThuc(san, { tieude: lon >= 2048 ? 'Ghép được ' + lon + '!' : lon >= 512 ? 'Giỏi lắm!' : 'Hết chỗ rồi', so: diem + ' điểm', loi: 'Ô lớn nhất: ' + lon + '.' + (kl.moi ? ' Kỉ lục mới của em!' : kl.v ? ' Kỉ lục: ' + kl.v + ' điểm.' : ''), vui: lon >= 512, lai: choi }); }, 600); }
      function phim(e) { var h = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3 }[e.key]; if (h === undefined || document.querySelector('.modal-back')) return; e.preventDefault(); di(h); } function dung() { document.removeEventListener('keydown', phim); }
      var B = $('#gs-ban', san), p = null; B.addEventListener('pointerdown', function (e) { p = [e.clientX, e.clientY]; try { B.setPointerCapture(e.pointerId); } catch (x) { /* bỏ qua */ } }); B.addEventListener('pointerup', function (e) { if (!p) return; var x = e.clientX - p[0], y = e.clientY - p[1]; p = null; if (Math.max(Math.abs(x), Math.abs(y)) < 24) return; di(Math.abs(x) > Math.abs(y) ? (x < 0 ? 0 : 1) : y < 0 ? 2 : 3); });
      choi.da = false; $$('[data-h]', san).forEach(function (x) { x.onclick = function () { di(Number(x.dataset.h)); }; }); $('#gs-x', san).onclick = xong; document.addEventListener('keydown', phim); K.don(dung);
    } menu();
  };
})();
