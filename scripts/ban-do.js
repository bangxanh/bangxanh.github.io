/* Dựng site/data/ban-do.json từ dữ liệu Natural Earth (phạm vi công cộng, gói npm world-atlas).
   Chỉ chạy khi muốn đổi bản đồ: npm i --no-save world-atlas topojson-client && node scripts/ban-do.js
   Hoàng Sa, Trường Sa được vẽ và ghi tên trong site/js/tran-dau.js. */
const topo = require('topojson-client'), fs = require('fs');
const w = require('world-atlas/countries-110m.json'), v = require('world-atlas/countries-10m.json'), v50 = require('world-atlas/countries-50m.json');
const f1 = (x) => Math.round(x * 10) / 10;
/* Rút gọn đường (Douglas–Peucker) */
function rut(p, e) { if (p.length < 3) return p; let d = 0, k = 0; const [x1, y1] = p[0], [x2, y2] = p[p.length - 1], L = Math.hypot(x2 - x1, y2 - y1); for (let i = 1; i < p.length - 1; i++) { const h = L ? Math.abs((y2 - y1) * p[i][0] - (x2 - x1) * p[i][1] + x2 * y1 - y2 * x1) / L : Math.hypot(p[i][0] - x1, p[i][1] - y1); if (h > d) { d = h; k = i; } } return d > e ? rut(p.slice(0, k + 1), e).slice(0, -1).concat(rut(p.slice(k), e)) : [p[0], p[p.length - 1]]; }
function duong(geo, P, e, min, khung) { let s = ''; const ps = geo.type === 'Polygon' ? [geo.coordinates] : geo.coordinates; for (const poly of ps) for (const r of poly.slice(0, 1)) { let q = r.map(P); if (khung) q = catKhung(q, khung); if (q.length < 4) continue; const m = Math.floor(q.length / 2); q = rut(q.slice(0, m + 1), e).slice(0, -1).concat(rut(q.slice(m), e)); if (Math.abs(dt(q)) < min) continue; s += 'M' + q.slice(0, -1).map((x) => f1(x[0]) + ' ' + f1(x[1])).join('L') + 'Z'; } return s; }
const dt = (q) => { let a = 0; for (let i = 0; i < q.length - 1; i++) a += q[i][0] * q[i + 1][1] - q[i + 1][0] * q[i][1]; return a / 2; };
function tam(q) { let a = 0, x = 0, y = 0; for (let i = 0; i < q.length - 1; i++) { const c = q[i][0] * q[i + 1][1] - q[i + 1][0] * q[i][1]; a += c; x += (q[i][0] + q[i + 1][0]) * c; y += (q[i][1] + q[i + 1][1]) * c; } return [x / 3 / a, y / 3 / a, Math.abs(a / 2)]; }
/* Cắt đa giác theo khung (Sutherland–Hodgman) */
function catKhung(q, [W, H]) { const M = 20, c = [[(p) => p[0] >= -M, (a, b) => gx(a, b, -M)], [(p) => p[0] <= W + M, (a, b) => gx(a, b, W + M)], [(p) => p[1] >= -M, (a, b) => gy(a, b, -M)], [(p) => p[1] <= H + M, (a, b) => gy(a, b, H + M)]]; const gx = (a, b, x) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])], gy = (a, b, y) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y]; for (const [t, g] of c) { const o = []; for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (t(a)) { o.push(a); if (!t(b)) o.push(g(a, b)); } else if (t(b)) o.push(g(a, b)); } q = o; if (!q.length) return q; } q.push(q[0]); return q; }
/* Việt Nam: kinh độ 101,2–117,6; vĩ độ 6,2–23,8 */
const K = 50, C = Math.cos(16 * Math.PI / 180), PV = ([lo, la]) => [(lo - 101.2) * C * K, (23.8 - la) * K], WV = Math.round((117.6 - 101.2) * C * K), HV = Math.round((23.8 - 6.2) * K);
const f10 = topo.feature(v, v.objects.countries).features, ten = (x) => x.properties.name;
const vn = f10.find((x) => ten(x) === 'Vietnam'); let ben = ''; for (const n of ['China', 'Laos', 'Cambodia', 'Thailand', 'Philippines', 'Malaysia', 'Brunei', 'Indonesia', 'Taiwan']) { const x = topo.feature(v50, v50.objects.countries).features.find((y) => ten(y) === n); if (x) ben += duong(x.geometry, PV, 1.6, 30, [WV, HV]); else console.log('thieu', n); }
/* Thế giới: hình chữ nhật đều, vĩ độ -56 tới 84 */
const PW = ([lo, la]) => [(lo + 180) / 360 * 1000, (84 - la) / 140 * 1000 * 140 / 360], WW = 1000, HW = Math.round(1000 * 140 / 360);
const f110 = topo.feature(w, w.objects.countries).features, f50 = topo.feature(v50, v50.objects.countries).features, nuoc = {}; let tg = '';
/* Đa giác vắt qua kinh tuyến 180 (Nga, Phi-gi): kéo liền tọa độ rồi vẽ thêm bản dịch 1000 đơn vị */
const lien = (r) => { let d = 0, t = null; return r.map(([lo, la]) => { if (t !== null && lo + d - t > 180) d -= 360; else if (t !== null && lo + d - t < -180) d += 360; t = lo + d; return [t, la]; }); };
for (const x of f110) { if (ten(x) === 'Antarctica') continue; for (const poly of x.geometry.type === 'Polygon' ? [x.geometry.coordinates] : x.geometry.coordinates) { const r = lien(poly[0]), lo = r.map((p) => p[0]); for (const k of [0, -360, 360]) if (Math.max(...lo) + k > -180 && Math.min(...lo) + k < 180) tg += duong({ type: 'Polygon', coordinates: [r.map((p) => [p[0] + k, p[1]])] }, PW, 0.5, 0.6, [WW, HW]); } }
for (const x of f50) { const ps = x.geometry.type === 'Polygon' ? [x.geometry.coordinates] : x.geometry.coordinates; let b = null; for (const p of ps) { const t = tam(p[0].map(PW)); if (!b || t[2] > b[2]) b = t; } nuoc[ten(x)] = [f1(b[0]), f1(b[1]), f1(Math.sqrt(b[2] / Math.PI))]; }
globalThis.window = undefined; require('../site/js/kho-tro.js'); const dung = {}; for (const x of globalThis.KhoTro.DIA_TG) { if (!nuoc[x[0]]) throw new Error('Không có nước ' + x[0]); dung[x[0]] = nuoc[x[0]]; }
fs.writeFileSync(require('path').join(__dirname, '..', 'site', 'data', 'ban-do.json'), JSON.stringify({ nguon: 'Natural Earth', vn: { w: WV, h: HV, d: duong(vn.geometry, PV, 0.7, 1.2), ben }, tg: { w: WW, h: HW, d: tg }, nuoc: dung })); console.log('xong');
