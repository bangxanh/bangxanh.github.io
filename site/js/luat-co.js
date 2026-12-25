/* Bảng Xanh – luật và máy chơi của Cờ ca-rô, Ô ăn quan. Chỉ có tính toán, không đụng tới màn hình.
   Kiểm thử: scripts/thu-luat-co.js */
(function (goc) {
  'use strict';

  /* ===== Cờ ca-rô: bàn 13 × 13, năm quân liền một hàng là thắng ===== */
  var N = 13, H = [[0, 1], [1, 0], [1, 1], [1, -1]];
  function trong(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
  var Caro = {
    N: N,
    moi: function () { return { b: new Array(N * N).fill(0), luot: 1, het: 0, nuoc: 0, hang: null }; },
    hop: function (S, n) { return !S.het && Number.isInteger(n) && n >= 0 && n < N * N && !S.b[n]; },
    di: function (S, n) {
      if (!Caro.hop(S, n)) return null; var T = { b: S.b.slice(), luot: 3 - S.luot, het: 0, nuoc: S.nuoc + 1, hang: null }; T.b[n] = S.luot;
      var h = nam(T.b, n); if (h) { T.het = S.luot; T.hang = h; } else if (T.nuoc === N * N) T.het = 3; return T;
    },
    /* mức 1 dễ, 2 vừa, 3 khó */
    may: function (S, muc, ng) {
      ng = ng || Math.random; if (!S.nuoc) return Math.floor(N * N / 2);
      var toi = S.luot, U = ung(S.b), i; U.forEach(function (x) { x.d = diemO(S.b, x.n, toi) * 1.08 + diemO(S.b, x.n, 3 - toi); });
      U.sort(function (a, b) { return b.d - a.d; });
      if (muc === 1) { if (U[0].d >= 50000) return ng() < 0.7 ? U[0].n : U[Math.min(1, U.length - 1)].n; return U[Math.floor(ng() * Math.min(6, U.length))].n; }
      if (muc === 2) { var g = U.filter(function (x) { return x.d >= U[0].d * 0.92; }); return g[Math.floor(ng() * g.length)].n; }
      /* khó: thử 10 nước tốt nhất, đối thủ đáp trả nước tốt nhất, rồi so thế cờ */
      var tot = -Infinity, chon = U[0].n; if (U[0].d >= 1000000) return U[0].n;
      for (i = 0; i < Math.min(10, U.length); i++) { var T = Caro.di(S, U[i].n); if (T.het) return U[i].n; var v = -tim(T, 2, -Infinity, -tot); if (v > tot) { tot = v; chon = U[i].n; } } return chon;
    }
  };
  function nam(b, n) { var q = b[n], r = Math.floor(n / N), c = n % N; for (var k = 0; k < 4; k++) { var h = [n], d = H[k], i, x, y; for (i = 1; ; i++) { x = r + d[0] * i; y = c + d[1] * i; if (!trong(x, y) || b[x * N + y] !== q) break; h.push(x * N + y); } for (i = 1; ; i++) { x = r - d[0] * i; y = c - d[1] * i; if (!trong(x, y) || b[x * N + y] !== q) break; h.push(x * N + y); } if (h.length >= 5) return h.sort(function (a, z) { return a - z; }); } return null; }
  function ung(b) { var co = {}, ra = []; for (var n = 0; n < N * N; n++) if (b[n]) { var r = Math.floor(n / N), c = n % N; for (var x = r - 2; x <= r + 2; x++) for (var y = c - 2; y <= c + 2; y++) if (trong(x, y) && !b[x * N + y] && !co[x * N + y]) { co[x * N + y] = 1; ra.push({ n: x * N + y }); } } return ra; }
  /* Giá trị của việc đặt quân q vào ô n: xét mọi cửa sổ 5 ô chứa n */
  var GIA = [1, 12, 160, 2600, 1000000];
  function diemO(b, n, q) {
    var r = Math.floor(n / N), c = n % N, s = 0;
    for (var k = 0; k < 4; k++) { var d = H[k], mo = 0, manh = 0; for (var o = -4; o <= 0; o++) { var dem = 0, ok = true; for (var i = 0; i < 5; i++) { var x = r + d[0] * (o + i), y = c + d[1] * (o + i); if (!trong(x, y)) { ok = false; break; } var v = b[x * N + y]; if (v === q) dem++; else if (v) { ok = false; break; } } if (ok) { s += GIA[dem]; if (dem >= 2) mo++; manh = Math.max(manh, dem); } } if (manh === 3 && mo >= 2) s += 52000; if (manh === 2 && mo >= 3) s += 3000; }
    return s;
  }
  function the(b, q) { var s = 0; for (var n = 0; n < N * N; n++) { var r = Math.floor(n / N), c = n % N; for (var k = 0; k < 4; k++) { var d = H[k], x4 = r + d[0] * 4, y4 = c + d[1] * 4; if (!trong(x4, y4)) continue; var a = 0, z = 0; for (var i = 0; i < 5; i++) { var v = b[(r + d[0] * i) * N + c + d[1] * i]; if (v === q) a++; else if (v) z++; } if (a && z) continue; if (a) s += [0, 1, 10, 120, 1500, 1e6][a]; else if (z) s -= [0, 1, 11, 150, 4000, 1e6][z]; } } return s; }
  function tim(S, sau, al, be) {
    if (S.het) return S.het === 3 ? 0 : -1e7 - sau; if (!sau) return the(S.b, S.luot);
    var U = ung(S.b), q = S.luot; U.forEach(function (x) { x.d = diemO(S.b, x.n, q) + diemO(S.b, x.n, 3 - q); }); U.sort(function (a, b) { return b.d - a.d; });
    var tot = -Infinity; for (var i = 0; i < Math.min(7, U.length); i++) { var v = -tim(Caro.di(S, U[i].n), sau - 1, -be, -al); if (v > tot) tot = v; if (v > al) al = v; if (al >= be) break; } return tot;
  }

  /* ===== Ô ăn quan =====
     Ô 0–4: dân của người 1; 5: ô quan bên phải; 6–10: dân của người 2; 11: ô quan bên trái.
     Nước đi: ô * 2 + chiều (0: tăng dần, 1: giảm dần). Quan tính 10 dân. Không ăn quan non (ô quan còn quan mà dưới 5 dân). */
  var QUAN = 10, NON = 5;
  function cuaAi(i) { return i < 5 ? 1 : i > 5 && i < 11 ? 2 : 0; }
  var An = {
    QUAN: QUAN,
    moi: function (dau) { var S = { d: [5, 5, 5, 5, 5, 0, 5, 5, 5, 5, 5, 0], q: { 5: 1, 11: 1 }, an: [0, 0, 0], luot: dau || 1, het: 0, nuoc: 0, vay: [0, 0, 0] }; return S; },
    chep: function (S) { return { d: S.d.slice(), q: { 5: S.q[5], 11: S.q[11] }, an: S.an.slice(), luot: S.luot, het: S.het, nuoc: S.nuoc, vay: S.vay.slice() }; },
    cacNuoc: function (S) { var ra = []; if (S.het) return ra; for (var i = S.luot === 1 ? 0 : 6, k = 0; k < 5; k++) if (S.d[i + k]) { ra.push((i + k) * 2, (i + k) * 2 + 1); } return ra; },
    hop: function (S, n) { return An.cacNuoc(S).indexOf(n) >= 0; },
    /* Trả về thế cờ mới; buoc (nếu có) nhận từng bước để diễn hoạt */
    di: function (S, n, buoc) {
      if (!An.hop(S, n)) return null; var T = An.chep(S), i = n >> 1, ch = n & 1 ? 11 : 1, tay, ai = S.luot, b = buoc || [], vong = 0;
      function sau(x) { return (x + ch) % 12; }
      function co(x) { return T.d[x] || T.q[x]; }
      tay = T.d[i]; T.d[i] = 0; b.push({ k: 'boc', o: i, n: tay });
      while (++vong < 200) {
        while (tay) { i = sau(i); T.d[i]++; tay--; b.push({ k: 'rai', o: i }); }
        var x = sau(i);
        if (cuaAi(x) && T.d[x]) { tay = T.d[x]; T.d[x] = 0; i = x; b.push({ k: 'boc', o: x, n: tay }); continue; }
        if (co(x)) break;                                   // gặp ô quan có quân: mất lượt
        while (!co(x)) { var y = sau(x); if (!co(y)) break; if (!cuaAi(y) && T.q[y] && T.d[y] < NON) { b.push({ k: 'non', o: y }); break; } var duoc = T.d[y] + (T.q[y] ? QUAN : 0); T.an[ai] += duoc; b.push({ k: 'an', o: y, n: duoc, quan: !!T.q[y] }); T.d[y] = 0; if (!cuaAi(y)) T.q[y] = 0; x = sau(y); }
        break;
      }
      T.nuoc++; T.luot = 3 - ai; ketHoac(T, b); return T;
    },
    may: function (S, muc, ng) {
      ng = ng || Math.random; var ds = An.cacNuoc(S), ai = S.luot; if (muc === 1 && ng() < 0.45) return ds[Math.floor(ng() * ds.length)];
      var sau = [0, 1, 3, 5][muc], kq = ds.map(function (n) { return { n: n, v: timAn(An.di(S, n), sau - 1, -Infinity, Infinity, ai) }; }), tot = Math.max.apply(0, kq.map(function (k) { return k.v; })); kq = kq.filter(function (k) { return k.v === tot; }); return kq[Math.floor(ng() * kq.length)].n;
    }
  };
  function ketHoac(T, b) {
    if ((!T.q[5] && !T.d[5] && !T.q[11] && !T.d[11]) || T.nuoc >= 240) {
      for (var i = 0; i < 11; i++) if (cuaAi(i) && T.d[i]) { T.an[cuaAi(i)] += T.d[i]; T.d[i] = 0; } b.push({ k: 'thu' });
      T.het = T.an[1] === T.an[2] ? 3 : T.an[1] > T.an[2] ? 1 : 2; return;
    }
    /* Hết dân trên hàng của mình: lấy 5 dân đã ăn rải lại, không đủ thì vay đối phương */
    var g = T.luot === 1 ? 0 : 6, con = 0, k; for (k = 0; k < 5; k++) con += T.d[g + k]; if (con) return;
    for (k = 0; k < 5; k++) T.d[g + k] = 1; T.an[T.luot] -= 5; if (T.an[T.luot] < 0) T.vay[T.luot]++; b.push({ k: 'len', ai: T.luot });
  }
  function timAn(S, sau, al, be, ai) {
    var v = S.an[ai] - S.an[3 - ai]; if (S.het) return v * 2 + (S.het === ai ? 500 : S.het === 3 ? 0 : -500); if (sau <= 0) return v;
    var ds = An.cacNuoc(S), max = S.luot === ai, tot = max ? -Infinity : Infinity;
    for (var i = 0; i < ds.length; i++) { var x = timAn(An.di(S, ds[i]), sau - 1, al, be, ai); if (max) { if (x > tot) tot = x; if (x > al) al = x; } else { if (x < tot) tot = x; if (x < be) be = x; } if (al >= be) break; } return tot;
  }
  var L = { Caro: Caro, An: An };
  if (typeof module !== 'undefined' && module.exports) module.exports = L; else goc.LuatCo = L;
})(typeof window !== 'undefined' ? window : this);
