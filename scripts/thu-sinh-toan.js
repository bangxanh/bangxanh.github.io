/* Kiểm thử câu Toán 12 tự đổi số: tính lại đáp án bằng phương pháp số, không dùng công thức của mẫu.
   Chạy: node scripts/thu-sinh-toan.js [số hạt mỗi mẫu] */
'use strict';
const S = require('../site/js/sinh-toan.js'), N = Number(process.argv[2]) || 600;
const f3 = (h) => (x) => ((h[0] * x + h[1]) * x + h[2]) * x + h[3], sv = (t) => Number(String(t).replace(/−/g, '-').replace(',', '.'));
const tp = (f, a, b) => { let n = 2000, h = (b - a) / n, s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
const cham = (u, v) => u.reduce((a, x, i) => a + x * v[i], 0), dai = (u) => Math.sqrt(cham(u, u)), tru = (u, v) => u.map((x, i) => x - v[i]);
const diem = (t) => t.replace(/[()]/g, '').split(';').map(sv);
/* đọc "2x² − x + 3" thành hàm số */
function ham(t, bien) { const mu = { '²': 2, '³': 3, '⁴': 4, '⁵': 5 }; const ds = []; t.replace(/ /g, '').replace(/([+−]?)([^+−]+)/g, (_, d, h) => { const m = h.match(new RegExp('^([\\d,]*)' + (bien || 'x') + '([²³⁴⁵]?)$')); const s = d === '−' ? -1 : 1; if (m) ds.push([s * (m[1] ? sv(m[1]) : 1), m[2] ? mu[m[2]] : 1]); else ds.push([s * sv(h), 0]); return ''; }); return (x) => ds.reduce((a, c) => a + c[0] * Math.pow(x, c[1]), 0); }
const matPhang = (t) => { const e = t.replace(/ = 0.*$/, '').replace(/ /g, ''), v = { x: 0, y: 0, z: 0, _: 0 }; e.replace(/([+−]?)([\d,]*)([xyz]?)/g, (m, d, h, b) => { if (!m) return ''; const s = d === '−' ? -1 : 1; if (b) v[b] += s * (h ? sv(h) : 1); else if (h) v._ += s * sv(h); return ''; }); return v; };
const DINH = { A: [0, 0, 0], B: [1, 0, 0], D: [0, 1, 0], C: [1, 1, 0], "A'": [0, 0, 1], "B'": [1, 0, 1], "D'": [0, 1, 1], "C'": [1, 1, 1] };
const vecto = (t) => { const m = t.replace(/\u20D7/, '').match(/[A-D]'?/g); return tru(DINH[m[1]], DINH[m[0]]); };
const donDieu = (f, t) => { const m = t.match(/\((.*); (.*)\)/), a = m[1] === '−∞' ? -30 : sv(m[1]), b = m[2] === '+∞' ? 30 : sv(m[2]); let tang = true, giam = true; for (let i = 0; i < 900; i++) { const x = a + (b - a) * i / 900, y = a + (b - a) * (i + 1) / 900; if (f(y) <= f(x)) tang = false; if (f(y) >= f(x)) giam = false; } return tang ? 1 : giam ? -1 : 0; };
const phanVi = (m, k) => { const xs = []; m.f.forEach((v, i) => { for (let j = 0; j < v * 200; j++) xs.push(m.a + (i + (j + .5) / (v * 200)) * m.h); }); return xs[Math.min(xs.length - 1, Math.round(xs.length * k))]; };
/* mỗi mẫu: hàm kiểm (q, p, đáp án đang chọn) → true nếu đúng; mc kiểm cả việc các phương án khác là sai */
const K = {
  dd1: (q, p, o) => donDieu(f3(p.h), o) === (p.nb ? -1 : 1),
  ct1: (q, p) => { const f = f3(p.h); for (let x = -9; x <= 9; x += .5) if (p.cd ? f(x) > f(x - .01) && f(x) > f(x + .01) : f(x) < f(x - .01) && f(x) < f(x + .01)) return f(x); },
  ct2: (q, p, o) => { const g = (x) => p.a.reduce((s, a, i) => s * Math.pow(x - a, p.m[i]), 1); let n = 0; for (let x = -4.05; x < 4; x += .1) if (g(x) * g(x + .1) < 0) n++; return String(n) === o; },
  dd2: (q, p) => { const f = f3([1, 0, -3 * p.a * p.a, p.b]), d = ham(q.o[0].match(/= (.*)\.$/)[1]), dh = [0.3, 1.7, -2.2].every((x) => Math.abs((f(x + 1e-5) - f(x - 1e-5)) / 2e-5 - d(x)) < 1e-3), cd = f(-p.a), ct = q.o[3].match(/\((.*)\)/)[1].split('; ').map(sv); return [dh, donDieu(f, q.o[1].match(/\(.*\)/)[0]) === 1, sv(q.o[2].match(/bằng (.*)\.$/)[1]) === cd, ct[0] === p.a && ct[1] === f(p.a)]; },
  ln1: (q, p) => { const f = f3(p.h); let v = p.ln ? -1e9 : 1e9; for (let i = 0; i <= 6000; i++) { const y = f(p.m + (p.n - p.m) * i / 6000); v = p.ln ? Math.max(v, y) : Math.min(v, y); } return v; },
  ln2: (q, p, o) => { let v = 1e9; for (let x = .01; x < 60; x += .01) v = Math.min(v, x + p.k * p.k / x + p.c); return Math.abs(v - sv(o)) < 1e-3; },
  tc1: (q, p, o) => { const ps = (t) => { const m = t.split('/'); return m[1] ? sv(m[0]) / sv(m[1]) : sv(m[0]); }, v = ps(o.slice(4)); return o[0] === (p.ngang ? 'y' : 'x') && Math.abs(v - (p.ngang ? (p.a * 1e9 + p.b) / (p.c * 1e9 + p.d) : -p.d / p.c)) < 1e-6; },
  tc2: (q, p, o) => { const m = q.q.match(/y = \((.*)\)\/\((.*)\) là/), t = ham(m[1]), b = ham(m[2]), g = ham(o.slice(4)); return Math.abs(t(1e5) / b(1e5) - g(1e5)) < 1e-2; },
  ks1: (q, p, o) => { const f = f3(p.h), d = diem(o); return [.5, 1.3, 2].every((h) => Math.abs(f(d[0] + h) + f(d[0] - h) - 2 * d[1]) < 1e-6); },
  ks2: (q, p) => { const f = f3(p.h); let n = 0, v = []; for (let i = -40000; i <= 40000; i++) v.push(f(i / 4000) - p.m); for (let i = 1; i < v.length; i++) { if (v[i] === 0) n++; else if (v[i - 1] * v[i] < 0) n++; } return n; },
  tt1: (q, p) => { let v = 0; for (let x = 0; x <= p.L / 2; x += .25) v = Math.max(v, x * (p.L - 2 * x)); return v; },
  tt2: (q, p) => { let b = 0, v = -1e9; for (let x = 0; x < 400; x++) { const y = -p.a * x * x + p.b * x - p.c; if (y > v) { v = y; b = x; } } return b; },
  tt3: (q, p) => { const s = (t) => -t * t * t + 3 * p.k * t * t + p.m * t; let v = -1e9; for (let t = 0; t <= 2 * p.k; t += .001) v = Math.max(v, (s(t + 1e-4) - s(t - 1e-4)) / 2e-4); return Math.round(v * 100) / 100; },
  vt1: (q, p, o) => { const t = q.q.match(/Tổng (.*) bằng/)[1].split(' + ').map(vecto), s = [0, 1, 2].map((i) => t[0][i] + t[1][i] + t[2][i]), v = vecto(o); return s.every((x, i) => x === v[i]); },
  vt2: (q, p) => cham(vecto(p.u), vecto(p.v)) * p.a * p.a,
  td1: (q, p, o) => { const D = diem(o), u = tru(D, p.A), v = tru(p.C, p.B); return u.every((x, i) => x === v[i]); },
  td2: (q, p, o) => diem(o).every((x, i) => x === (i === p.k ? 0 : p.M[i])),
  bt1: (q, p) => { for (let m = -60; m <= 60; m++) if (p.a[0] * p.b[0] + p.a[1] * p.b[1] + p.a[2] * m === 0) return m; },
  bt2: (q, p) => dai(tru(p.B, p.A)),
  bt3: (q, p) => { const AB = tru(p.B, p.A), I = diem(q.o[2].match(/là (\(.*\))/)[1]); return [diem(q.o[0].match(/\(.*\)/)[0]).every((x, i) => x === AB[i]), Math.abs(sv(q.o[1].match(/= (.*)\.$/)[1]) - dai(AB)) < 1e-9, I.every((x, i) => Math.abs(2 * x - p.A[i] - p.B[i]) < 1e-9), sv(q.o[3].match(/= (.*)\.$/)[1]) === cham(AB, tru(p.C, p.A))]; },
  gn1: (q, p) => 5 * p.h, gn2: (q, p) => ({ gan: phanVi(p, .75) - phanVi(p, .25), sai: .12 }),
  gn3: (q, p) => { const xs = []; p.f.forEach((v, i) => { for (let j = 0; j < v; j++) xs.push(p.a + i * p.h + p.h / 2); }); const m = xs.reduce((a, b) => a + b) / xs.length, s = xs.reduce((a, b) => a + (b - m) ** 2, 0) / xs.length; return { gan: p.can ? Math.sqrt(s) : s, sai: .0501 }; },
  nh1: (q, p, o) => { const f = ham(q.q.match(/f\(x\) = (.*) là/)[1]); if (/^C/.test(o)) return false; const F = ham(o.replace(' + C', '')); return [.4, 1.1, 1.9].every((x) => Math.abs((F(x + 1e-5) - F(x - 1e-5)) / 2e-5 - f(x)) < 1e-2); },
  nh2: (q, p, o) => { const f = (x) => p.a * (p.s ? Math.sin(x) : Math.cos(x)) + p.b, m = o.match(/^(−?)(\d+)(sin|cos) x(?: \+ (\d+)x)? \+ C$/), F = (x) => (m[1] ? -1 : 1) * m[2] * Math[m[3]](x) + (m[4] ? m[4] * x : 0); return [.4, 1.1, 1.9].every((x) => Math.abs((F(x + 1e-5) - F(x - 1e-5)) / 2e-5 - f(x)) < 1e-3); },
  nh3: (q, p) => p.c + tp((x) => 2 * p.a * x + p.b, 0, p.k),
  tp1: (q, p) => tp(ham(q.q.match(/\}\((.*)\)dx/)[1]), p.m, p.n),
  tp2: (q, p, o) => sv(o) === p.p + p.q,
  tp3: (q, p) => { const c = p.p / (p.b - p.a); return tp(() => p.k * c + p.m, p.a, p.b); },
  ud1: (q, p) => { const f = ham(q.q.match(/y = (.*) và/)[1]); return tp((x) => Math.abs(f(x)), p.p, p.q); },
  ud2: (q, p, o) => /π$/.test(o) && Math.abs(sv(o.replace('π', '')) - tp((x) => p.k * p.k * x, 0, p.b)) < 1e-6,
  ud3: (q, p) => tp((t) => p.v - p.a * t, 0, p.v / p.a),
  mp1: (q, p, o) => { const v = matPhang(q.q.match(/\(P\): (.* = 0)/)[1]), n = [v.x, v.y, v.z], u = diem(o); return Math.abs(Math.abs(cham(n, u)) - dai(n) * dai(u)) < 1e-9; },
  mp2: (q, p) => { const v = matPhang(q.q.match(/\(P\): (.* = 0)/)[1]); return Math.abs(v.x * p.M[0] + v.y * p.M[1] + v.z * p.M[2] + v._) / dai([v.x, v.y, v.z]); },
  mp3: (q, p, o) => { const v = matPhang(o), n = [v.x, v.y, v.z]; return cham(n, p.M) + v._ === 0 && Math.abs(Math.abs(cham(n, p.n)) - dai(n) * dai(p.n)) < 1e-9; },
  dt1: (q, p, o) => { const u = diem(o); return Math.abs(Math.abs(cham(u, p.u)) - dai(u) * dai(p.u)) < 1e-9; },
  dt2: (q, p, o) => { const e = o.split('; ').map((t) => ham(t.slice(4), 't')), P = (t) => e.map((f) => f(t)), song = (a, b) => Math.abs(Math.abs(cham(a, b)) - dai(a) * dai(b)) < 1e-9; return song(tru(P(1), P(0)), p.u) && (dai(tru(P(0), p.M)) < 1e-9 || song(tru(P(0), p.M), p.u)); },
  dt3: (q, p) => { const e = q.q.match(/d: (.*)\. Biết/)[1].split('; ').map((t) => ham(t.slice(4), 't')); for (let t = -9; t <= 9; t++) if (e[0](t) === p.N[0] && e[1](t) === p.N[1]) return e[2](t); },
  goc1: (q, p) => Math.round(Math.acos(Math.min(1, Math.abs(cham(p.a, p.b)) / dai(p.a) / dai(p.b))) * 180 / Math.PI * 1e6) / 1e6,
  goc2: (q, p) => Math.round(Math.asin(Math.min(1, Math.abs(cham(p.a, p.b)) / dai(p.a) / dai(p.b))) * 180 / Math.PI * 1e6) / 1e6,
  mc1: (q, p, o) => { const m = o.match(/^(.*) = (\d+)$/), I = m[1].split(' + ').length === 3 || 1 ? m[1].match(/\((x|y|z) ([+−]) (\d+)\)²/g).map((t) => { const z = t.match(/([+−]) (\d+)/); return z[1] === '−' ? Number(z[2]) : -z[2]; }) : 0; return I.every((x, i) => x === p.I[i]) && Number(m[2]) === p.R * p.R; },
  mc2: (q, p) => Math.sqrt(cham(p.I, p.I) - p.d),
  mc3: (q, p) => { const I = diem(q.o[0].match(/\((−?\d+; −?\d+; −?\d+)\)/)[0]); return [I.every((x, i) => x === p.I[i]), sv(q.o[1].match(/bằng (.*)\.$/)[1]) === p.R, dai(tru(p.A, p.I)) > p.R + 1e-9, Math.abs(p.I[2]) < p.R]; },
  xs1: (q, p) => p.c / p.b, xs2: (q, p, o) => Math.abs(sv(o) * p.pb - p.ab) < 1e-9,
  xs3: (q, p) => (p.p * 1000 * p.a / 100 + (100 - p.p) * 1000 * p.b / 100) / 1000,
  xs4: (q, p) => ({ gan: p.p * p.a / (p.p * p.a + (100 - p.p) * p.b), sai: .00501 }),
  xs5: (q, p) => { const d = (p.p * p.a + (100 - p.p) * p.b) / 1e4; return [Math.abs(sv(q.o[0].match(/là (.*)\.$/)[1]) - (1 - p.p / 100)) < 1e-9, Math.abs(sv(q.o[1].match(/là (.*)\.$/)[1]) - (1 - p.b / 100)) < 1e-9, Math.abs(sv(q.o[2].match(/là (.*)\.$/)[1]) - d) < 1e-9, p.p * p.a / 1e4 / d > .5]; }
};
let loi = 0, tong = 0; const vt = [0, 0, 0, 0], bao = (k, h, m, q) => { if (loi++ < 12) console.log('SAI', k, h, m, JSON.stringify(q)); };
for (const k of Object.keys(S.MAU)) {
  if (!K[k]) { console.log('Thiếu hàm kiểm cho', k); loi++; continue; }
  const khac = new Set(); let rong = 0;
  for (let h = 1; h <= N; h++) {
    const q = S.dung(k, h * 37 + 5); if (!q) { rong++; continue; } tong++; khac.add(q.q);
    const p = q._p; try {
      if (JSON.stringify(q).match(/undefined|NaN|null|\+ −|− −/)) bao(k, h, 'chữ lạ', q);
      if (JSON.stringify(S.tuMa(q.id)) !== JSON.stringify(q)) bao(k, h, 'mã không lặp lại được', q);
      if (q.t === 'mc') { if (new Set(q.o).size !== 4) bao(k, h, 'trùng phương án', q); vt[q.a]++; q.o.forEach((o, i) => { if (!!K[k](q, p, o) !== (i === q.a)) bao(k, h, 'phương án ' + i, q); }); }
      else if (q.t === 'tf') { const r = K[k](q, p); if (q.o.length !== 4) bao(k, h, 'thiếu ý', q); r.forEach((v, i) => { if (v !== q.a[i]) bao(k, h, 'ý ' + 'abcd'[i], q); }); }
      else { const r = K[k](q, p), a = sv(q.a[0]); if (typeof r === 'object' ? Math.abs(r.gan - a) > r.sai : !(Math.abs(r - a) < 1e-4)) bao(k, h, 'tính lại được ' + JSON.stringify(r), q); }
    } catch (e) { bao(k, h, e.message, q); }
  }
  if (rong || khac.size < 12) console.log(k, 'rỗng', rong, 'khác nhau', khac.size);
}
console.log('Đã thử ' + tong + ' câu của ' + Object.keys(S.MAU).length + ' mẫu, sai ' + loi + '. Vị trí đáp án A–D:', vt.join(' '));
process.exit(loi ? 1 : 0);
