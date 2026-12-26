/* Bảng Xanh – luật và máy chơi của Cờ lật, Bốn quân thẳng hàng, Cờ vua. Chỉ có tính toán, không đụng tới màn hình.
   Cùng khuôn với luat-co.js: moi(), hop(S, n), di(S, n) → thế cờ mới, may(S, mức, ngẫu nhiên). Kiểm thử: scripts/thu-luat-co-2.js */
(function (goc) {
  'use strict';
  function chonTot(ds, ng) { var t = Math.max.apply(0, ds.map(function (x) { return x.v; })), a = ds.filter(function (x) { return x.v >= t - 1e-9; }); return a[Math.floor(ng() * a.length)].n; }

  /* ===== Cờ lật: bàn 8 × 8; kẹp quân đối phương giữa hai quân mình thì lật thành quân mình. n = 64: bỏ lượt khi không có nước đi ===== */
  var H8 = [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]], TS = [120, -20, 20, 5, 5, 20, -20, 120, -20, -40, -5, -5, -5, -5, -40, -20, 20, -5, 15, 3, 3, 15, -5, 20, 5, -5, 3, 3, 3, 3, -5, 5];
  function trongSo(n) { var r = n >> 3, c = n & 7; if (r > 3) r = 7 - r; return TS[r * 8 + c]; }
  function lat(b, n, q) { var ra = []; if (b[n]) return ra; var r = n >> 3, c = n & 7; H8.forEach(function (d) { var x = r + d[0], y = c + d[1], t = []; while (x >= 0 && x < 8 && y >= 0 && y < 8 && b[x * 8 + y] === 3 - q) { t.push(x * 8 + y); x += d[0]; y += d[1]; } if (t.length && x >= 0 && x < 8 && y >= 0 && y < 8 && b[x * 8 + y] === q) ra = ra.concat(t); }); return ra; }
  function nuocLat(b, q) { var ra = []; for (var i = 0; i < 64; i++) if (!b[i] && lat(b, i, q).length) ra.push(i); return ra; }
  var Lat = {
    moi: function () { var b = new Array(64).fill(0); b[27] = b[36] = 2; b[28] = b[35] = 1; return { b: b, luot: 1, het: 0, nuoc: 0, cuoi: -1, dem: [0, 2, 2] }; },
    cacNuoc: function (S) { if (S.het) return []; var a = nuocLat(S.b, S.luot); return a.length ? a : [64]; },
    hop: function (S, n) { return !S.het && (n === 64 ? !nuocLat(S.b, S.luot).length : n >= 0 && n < 64 && lat(S.b, n, S.luot).length > 0); },
    di: function (S, n) {
      if (!Lat.hop(S, n)) return null; var T = { b: S.b.slice(), luot: 3 - S.luot, het: 0, nuoc: S.nuoc + 1, cuoi: n, dem: S.dem.slice() }; if (n < 64) { var l = lat(S.b, n, S.luot); T.b[n] = S.luot; l.forEach(function (i) { T.b[i] = S.luot; }); T.dem[S.luot] += l.length + 1; T.dem[3 - S.luot] -= l.length; }
      if (!nuocLat(T.b, 1).length && !nuocLat(T.b, 2).length) T.het = T.dem[1] === T.dem[2] ? 3 : T.dem[1] > T.dem[2] ? 1 : 2; return T;
    },
    may: function (S, muc, ng) {
      ng = ng || Math.random; var ds = Lat.cacNuoc(S); if (ds.length === 1) return ds[0]; if (muc === 1 && ng() < 0.5) return ds[Math.floor(ng() * ds.length)]; var ai = S.luot, trong = S.b.filter(function (x) { return !x; }).length, sau = [0, 1, 2, trong <= 9 ? 8 : 4][muc];
      return chonTot(ds.map(function (n) { return { n: n, v: timLat(Lat.di(S, n), sau - 1, -Infinity, Infinity, ai) }; }), ng);
    }
  };
  function timLat(S, sau, al, be, ai) {
    if (S.het) return (S.dem[ai] - S.dem[3 - ai]) * 1000; if (sau <= 0) { var v = 0; for (var i = 0; i < 64; i++) if (S.b[i]) v += S.b[i] === ai ? trongSo(i) : -trongSo(i); return v + 8 * (nuocLat(S.b, ai).length - nuocLat(S.b, 3 - ai).length); }
    var ds = Lat.cacNuoc(S), max = S.luot === ai, tot = max ? -Infinity : Infinity; ds.sort(function (a, b) { return (b < 64 ? trongSo(b) : 0) - (a < 64 ? trongSo(a) : 0); });
    for (var k = 0; k < ds.length; k++) { var x = timLat(Lat.di(S, ds[k]), sau - 1, al, be, ai); if (max) { tot = Math.max(tot, x); al = Math.max(al, x); } else { tot = Math.min(tot, x); be = Math.min(be, x); } if (al >= be) break; } return tot;
  }

  /* ===== Bốn quân thẳng hàng: 7 cột, 6 hàng, quân rơi xuống đáy cột. n: cột 0–6 ===== */
  var DUONG = []; (function () { for (var r = 0; r < 6; r++) for (var c = 0; c < 7; c++) [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(function (d) { var x = r + 3 * d[0], y = c + 3 * d[1]; if (x < 6 && y >= 0 && y < 7) DUONG.push([0, 1, 2, 3].map(function (k) { return (r + k * d[0]) * 7 + c + k * d[1]; })); }); })();
  var Bon = {
    DUONG: DUONG,
    moi: function () { return { b: new Array(42).fill(0), luot: 1, het: 0, nuoc: 0, hang: null, cuoi: -1 }; },
    o: function (b, c) { for (var r = 5; r >= 0; r--) if (!b[r * 7 + c]) return r * 7 + c; return -1; },
    hop: function (S, n) { return !S.het && Number.isInteger(n) && n >= 0 && n < 7 && !S.b[n]; },
    di: function (S, n) { if (!Bon.hop(S, n)) return null; var i = Bon.o(S.b, n), T = { b: S.b.slice(), luot: 3 - S.luot, het: 0, nuoc: S.nuoc + 1, hang: null, cuoi: i }; T.b[i] = S.luot; for (var k = 0; k < DUONG.length; k++) { var d = DUONG[k]; if (d.indexOf(i) >= 0 && d.every(function (x) { return T.b[x] === S.luot; })) { T.het = S.luot; T.hang = (T.hang || []).concat(d); } } if (!T.het && T.nuoc === 42) T.het = 3; return T; },
    may: function (S, muc, ng) { ng = ng || Math.random; var ds = [3, 2, 4, 1, 5, 0, 6].filter(function (n) { return Bon.hop(S, n); }); if (!S.nuoc) return 3; if (muc === 1 && ng() < 0.4) return ds[Math.floor(ng() * ds.length)]; var sau = [0, 2, 4, 6][muc], ai = S.luot; return chonTot(ds.map(function (n) { return { n: n, v: timBon(Bon.di(S, n), sau - 1, -Infinity, Infinity, ai) + (3 - Math.abs(3 - n)) * 0.01 }; }), ng); }
  };
  function timBon(S, sau, al, be, ai) {
    if (S.het) return S.het === 3 ? 0 : S.het === ai ? 1e5 + sau : -1e5 - sau; if (sau <= 0) { var v = 0; DUONG.forEach(function (d) { var a = 0, z = 0; for (var k = 0; k < 4; k++) { var q = S.b[d[k]]; if (q === ai) a++; else if (q) z++; } if (a && z) return; v += a ? [0, 1, 8, 60][a] : z ? -[0, 1, 8, 70][z] : 0; }); return v; }
    var max = S.luot === ai, tot = max ? -Infinity : Infinity, th = [3, 2, 4, 1, 5, 0, 6]; for (var i = 0; i < 7; i++) { if (!Bon.hop(S, th[i])) continue; var x = timBon(Bon.di(S, th[i]), sau - 1, al, be, ai); if (max) { tot = Math.max(tot, x); al = Math.max(al, x); } else { tot = Math.min(tot, x); be = Math.min(be, x); } if (al >= be) break; } return tot;
  }

  /* ===== Cờ vua. Ô 0–63: ô 0 là a8, ô 63 là h1. Quân trắng dương, quân đen âm: 1 tốt, 2 mã, 3 tượng, 4 xe, 5 hậu, 6 vua.
     n = ô đi * 64 + ô đến. Tốt xuống cuối bàn tự phong hậu. Người đi trước (1) cầm quân trắng ===== */
  var TOT = 1, MA = 2, TUONG = 3, XE = 4, HAU = 5, VUA = 6, GIA = [0, 100, 320, 330, 500, 900, 20000], NMA = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], CH = [[1, 1], [1, -1], [-1, 1], [-1, -1]], TH = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  function trong(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function biChieu(b, o, boi) { /* ô o có bị bên "boi" (1 hoặc −1) khống chế không */
    var r = o >> 3, c = o & 7, i, k, x, y, q; var h = boi === 1 ? 1 : -1; for (i = -1; i <= 1; i += 2) if (trong(r + h, c + i) && b[(r + h) * 8 + c + i] === boi * TOT) return true;
    for (i = 0; i < 8; i++) { x = r + NMA[i][0]; y = c + NMA[i][1]; if (trong(x, y) && b[x * 8 + y] === boi * MA) return true; }
    for (k = 0; k < 8; k++) { var d = k < 4 ? CH[k] : TH[k - 4]; x = r + d[0]; y = c + d[1]; var buoc = 1; while (trong(x, y)) { q = b[x * 8 + y]; if (q) { q *= boi; if (q > 0 && (q === HAU || (k < 4 ? q === TUONG : q === XE) || q === VUA && buoc === 1)) return true; break; } x += d[0]; y += d[1]; buoc++; } } return false;
  }
  function giaNuoc(S, anThoi) { /* các nước đi chưa xét vua mình có bị chiếu không */
    var b = S.b, m = S.luot === 1 ? 1 : -1, ra = [], i, k, x, y;
    for (var o = 0; o < 64; o++) {
      var q = b[o] * m; if (q <= 0) continue; var r = o >> 3, c = o & 7;
      if (q === TOT) { var h = -m, dau = m === 1 ? 6 : 1; if (!anThoi || r + h === 0 || r + h === 7) if (trong(r + h, c) && !b[(r + h) * 8 + c]) { ra.push(o * 64 + (r + h) * 8 + c); if (r === dau && !b[(r + 2 * h) * 8 + c] && !anThoi) ra.push(o * 64 + (r + 2 * h) * 8 + c); } for (i = -1; i <= 1; i += 2) if (trong(r + h, c + i)) { x = (r + h) * 8 + c + i; if (b[x] * m < 0 || x === S.ep) ra.push(o * 64 + x); } }
      else if (q === MA || q === VUA) { var D = q === MA ? NMA : CH.concat(TH); for (i = 0; i < 8; i++) { x = r + D[i][0]; y = c + D[i][1]; if (trong(x, y) && (anThoi ? b[x * 8 + y] * m < 0 : b[x * 8 + y] * m <= 0)) ra.push(o * 64 + x * 8 + y); }
        if (q === VUA && !anThoi) { var hg = m === 1 ? 56 : 0, n0 = m === 1 ? 0 : 2; if (o === hg + 4 && !biChieu(b, o, -m)) { if (S.nhap[n0] && b[hg + 7] === m * XE && !b[hg + 5] && !b[hg + 6] && !biChieu(b, hg + 5, -m)) ra.push(o * 64 + hg + 6); if (S.nhap[n0 + 1] && b[hg] === m * XE && !b[hg + 1] && !b[hg + 2] && !b[hg + 3] && !biChieu(b, hg + 3, -m)) ra.push(o * 64 + hg + 2); } } }
      else for (k = q === XE ? 4 : 0; k < (q === TUONG ? 4 : 8); k++) { var d = k < 4 ? CH[k] : TH[k - 4]; x = r + d[0]; y = c + d[1]; while (trong(x, y)) { var z = b[x * 8 + y] * m; if (z > 0) break; if (z < 0 || !anThoi) ra.push(o * 64 + x * 8 + y); if (z) break; x += d[0]; y += d[1]; } }
    } return ra;
  }
  function datNuoc(S, n) { /* bàn cờ sau nước n, chưa xét luật kết thúc */
    var tu = n >> 6, den = n & 63, b = S.b.slice(), q = b[tu], m = q > 0 ? 1 : -1, l = Math.abs(q), nh = S.nhap.slice(), an = b[den] !== 0, ep = -1; b[den] = q; b[tu] = 0;
    if (l === TOT) { if (den === S.ep && (tu & 7) !== (den & 7) && !an) { b[(tu >> 3) * 8 + (den & 7)] = 0; an = true; } if (Math.abs(tu - den) === 16) ep = (tu + den) / 2; if (den < 8 || den > 55) b[den] = m * HAU; }
    if (l === VUA) { nh[m === 1 ? 0 : 2] = nh[m === 1 ? 1 : 3] = 0; if (den - tu === 2) { b[tu + 1] = b[tu + 3]; b[tu + 3] = 0; } else if (tu - den === 2) { b[tu - 1] = b[tu - 4]; b[tu - 4] = 0; } }
    [[63, 0], [56, 1], [7, 2], [0, 3]].forEach(function (z) { if (tu === z[0] || den === z[0]) nh[z[1]] = 0; });
    return { b: b, luot: 3 - S.luot, het: 0, nuoc: S.nuoc + 1, nhap: nh, ep: ep, nua: l === TOT || an ? 0 : S.nua + 1, cuoi: [tu, den], an: an ? 1 : 0 };
  }
  function oVua(b, m) { return b.indexOf(m * VUA); }
  function hopVua(S, n) { var T = datNuoc(S, n), m = S.luot === 1 ? 1 : -1; return !biChieu(T.b, oVua(T.b, m), -m); }
  function khoa(S) { return S.b.join('') + S.luot + S.nhap.join('') + S.ep; }
  function thieuQuan(b) { var q = b.map(Math.abs).filter(function (x) { return x && x !== VUA; }); return !q.length || q.length === 1 && (q[0] === MA || q[0] === TUONG); }
  var Vua = {
    TEN: ['', 'tốt', 'mã', 'tượng', 'xe', 'hậu', 'vua'],
    moi: function () { var h = [XE, MA, TUONG, HAU, VUA, TUONG, MA, XE], b = new Array(64).fill(0); for (var i = 0; i < 8; i++) { b[i] = -h[i]; b[8 + i] = -TOT; b[48 + i] = TOT; b[56 + i] = h[i]; } var S = { b: b, luot: 1, het: 0, nuoc: 0, nhap: [1, 1, 1, 1], ep: -1, nua: 0, cuoi: null, chieu: 0, lap: {} }; S.lap[khoa(S)] = 1; return S; },
    cacNuoc: function (S, tu) { return S.het ? [] : giaNuoc(S).filter(function (n) { return (tu === undefined || n >> 6 === tu) && hopVua(S, n); }); },
    hop: function (S, n) { return !S.het && Number.isInteger(n) && n >= 0 && n < 4096 && giaNuoc(S).indexOf(n) >= 0 && hopVua(S, n); },
    di: function (S, n) {
      if (!Vua.hop(S, n)) return null; var T = datNuoc(S, n), m = T.luot === 1 ? 1 : -1, k; T.lap = T.nua ? Object.assign({}, S.lap) : {}; k = khoa(T); T.lap[k] = (T.lap[k] || 0) + 1; T.chieu = biChieu(T.b, oVua(T.b, m), -m) ? 1 : 0;
      if (!Vua.cacNuoc(T).length) { T.het = T.chieu ? S.luot : 3; T.vi = T.chieu ? 'Chiếu hết' : 'Hết nước đi'; } else if (T.nua >= 100) { T.het = 3; T.vi = '50 nước không ăn quân'; } else if (T.lap[k] >= 3) { T.het = 3; T.vi = 'Lặp lại thế cờ ba lần'; } else if (thieuQuan(T.b)) { T.het = 3; T.vi = 'Không đủ quân để chiếu hết'; } return T;
    },
    may: function (S, muc, ng) {
      ng = ng || Math.random; var ds = Vua.cacNuoc(S); if (ds.length < 2) return ds[0]; if (muc === 1 && ng() < 0.35) return ds[Math.floor(ng() * ds.length)];
      han = Date.now() + [0, 250, 700, 1500][muc]; var tot = null, kq = ds.map(function (n) { return { n: n, v: uoc(S, n) }; }); kq.sort(function (a, b) { return b.v - a.v; });
      for (var sau = 1; sau <= [0, 1, 2, 5][muc]; sau++) { var al = -Infinity, moi = []; for (var i = 0; i < kq.length; i++) { var v = -timVua(datNuoc(S, kq[i].n), sau - 1, -Infinity, -(al - 12)); if (qua) break; moi.push({ n: kq[i].n, v: v }); if (v > al) al = v; } if (qua) { qua = false; if (!tot) tot = moi.length ? moi : kq; break; } moi.sort(function (a, b) { return b.v - a.v; }); tot = kq = moi; if (al > 50000) break; }
      var dinh = tot[0].v, gan = tot.filter(function (x) { return x.v >= dinh - (muc === 3 ? 4 : 10); }); return gan[Math.floor(ng() * gan.length)].n;
    }
  };
  var han = 0, qua = false, dem = 0;
  /* Thưởng vị trí: quân ở gần trung tâm, tốt tiến lên */
  function the(S) { var v = 0, b = S.b, nang = 0, o; for (o = 0; o < 64; o++) { var l = Math.abs(b[o]); if (l > 1 && l < 6) nang += GIA[l]; } for (o = 0; o < 64; o++) { var q = b[o]; if (!q) continue; var m = q > 0 ? 1 : -1, t = Math.abs(q), r = o >> 3, c = o & 7, tt = 6 - (Math.abs(r * 2 - 7) + Math.abs(c * 2 - 7)) / 2, tien = m === 1 ? 7 - r : r; v += m * (GIA[t] + (t === TOT ? tien * tien * 1.6 + (c > 1 && c < 6 ? tt * 2 : 0) : t === MA ? tt * 7 : t === TUONG ? tt * 4 + (tien ? 8 : 0) : t === XE ? (tien === 6 ? 18 : 0) + tt : t === HAU ? tt : nang > 2600 ? (tien ? -30 : c > 5 || c < 3 ? 22 : 0) : tt * 8)); } return S.luot === 1 ? v : -v; }
  function uoc(S, n) { var a = Math.abs(S.b[n & 63]), q = Math.abs(S.b[n >> 6]); return a ? GIA[a] * 10 - GIA[q] / 10 + 1000 : q === TOT && ((n & 63) < 8 || (n & 63) > 55) ? 8000 : 0; }
  function timVua(S, sau, al, be, yen) {
    if ((++dem & 255) === 0 && Date.now() > han) qua = true; if (qua) return 0; var m = S.luot === 1 ? 1 : -1, v, tot; if (oVua(S.b, -m) < 0) return 90000;
    var chieu = biChieu(S.b, oVua(S.b, m), -m); if (sau <= 0) { v = the(S); if (!chieu) { if (v >= be) return v; if (v > al) al = v; } if ((yen || 0) > 5) return v; }
    var ds = giaNuoc(S, sau <= 0 && !chieu), co = 0; ds = ds.map(function (n) { return [n, uoc(S, n)]; }).sort(function (a, b) { return b[1] - a[1]; }); tot = sau <= 0 && !chieu ? al : -Infinity;
    for (var i = 0; i < ds.length; i++) { var T = datNuoc(S, ds[i][0]); if (biChieu(T.b, oVua(T.b, m), -m)) continue; co++; v = -timVua(T, sau - 1, -be, -al, sau <= 0 ? (yen || 0) + 1 : 0); if (qua) return 0; if (v > tot) tot = v; if (v > al) al = v; if (al >= be) break; }
    if (!co && (sau > 0 || chieu)) return chieu ? -80000 - sau : 0; return tot;
  }
  var L2 = { Lat: Lat, Bon: Bon, Vua: Vua };
  if (typeof module !== 'undefined' && module.exports) module.exports = L2; else Object.assign(goc.LuatCo, L2);
})(typeof window !== 'undefined' ? window : this);
