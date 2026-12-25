/* Kiểm tra dữ kiện và cách chấm của các trò chơi theo môn: node scripts/thu-tro-choi.js */
'use strict';
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..'); let ok = 0, sai = 0; const kt = (t, d, x) => { if (d) ok++; else { sai++; if (sai < 30) console.log('SAI:', t, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
/* cách chấm trên máy và trên máy chủ phải giống hệt */
const lay = (f) => { const s = fs.readFileSync(path.join(G, f), 'utf8'), m = s.match(/\/\*CHAM\*\/\n([\s\S]*?)\n\s*\/\*HET\*\//); return m && m[1].replace(/^ {2}/gm, (x) => x).split('\n').map((l) => l.trim()).join('\n'); };
if (fs.existsSync(path.join(G, 'site/js/tran-dau.js'))) kt('chamCau giong nhau', lay('site/js/tran-dau.js') === lay('worker/may-chu/cham.js'));
const cham = new Function(lay('worker/may-chu/cham.js') + '; return chamCau;')();
require(path.join(G, 'site/js/kho-tro.js')); const K = globalThis.KhoTro, BD = JSON.parse(fs.readFileSync(path.join(G, 'site/data/ban-do.json'), 'utf8'));
/* Hóa: đếm nguyên tử hai vế, hệ số tối giản */
const dem = (c, k, M) => { const di = (s, k2) => { const re = /([A-Z][a-z]?)(\d*)|\(([^()]+)\)(\d*)/g; let m; while ((m = re.exec(s))) { if (m[1]) M[m[1]] = (M[m[1]] || 0) + k2 * (Number(m[2]) || 1); else di(m[3], k2 * (Number(m[4]) || 1)); } }; di(c, k); return M; }, ucln = (a, b) => (b ? ucln(b, a % b) : a);
for (const [t, p, h] of K.HOA) { const a = h.split(' ').map(Number), T = t.split(' + '), P = p.split(' + '), L = {}, R = {}; kt('du he so ' + t, a.length === T.length + P.length); T.forEach((c, i) => dem(c, a[i], L)); P.forEach((c, i) => dem(c, a[T.length + i], R)); const ks = new Set([...Object.keys(L), ...Object.keys(R)]); kt('can bang ' + t + ' = ' + p, [...ks].every((k) => L[k] === R[k]), [L, R]); kt('toi gian ' + t, a.reduce(ucln) === 1); }
kt('trung phuong trinh', new Set(K.HOA.map((x) => x[0] + x[1])).size === K.HOA.length);
/* Sử: năm hợp lệ, không trùng sự kiện */
kt('su kien khong trung', new Set(K.SU.map((x) => x[1])).size === K.SU.length); for (const x of K.SU) kt('nam ' + x[1], x[0] > 0 && x[0] < 2027 && x[2] >= 4 && x[2] <= 12);
/* Địa: trong khung bản đồ */
for (const x of K.DIA_VN) { const p = K.chieuVn(x[1], x[2]); kt('trong khung ' + x[0], p[0] > 0 && p[0] < BD.vn.w && p[1] > 0 && p[1] < BD.vn.h, p); } for (const x of K.DIA_TG) kt('co nuoc ' + x[1], BD.nuoc[x[0]]);
/* Sinh, Văn: một mục chỉ ở một nhóm trong cùng câu hỏi */
for (const [q, r, m] of K.SINH) { const t = [].concat(...m); kt('nhom ' + q, r.length === m.length && new Set(t).size === t.length); } kt('tac pham khong trung', new Set(K.VAN.map((x) => x[0])).size === K.VAN.length);
/* Sinh câu cho mọi lớp, đáp án phải được chấm đúng */
const D = { moc: (g, n) => K.moc(g, n), banDo: (g, n) => K.banDo(g, n, BD), canBang: K.canBang, phanLoai: K.phanLoai, noi: K.noi, tucNgu: K.tucNgu, phao: K.phao, tinhNham: K.tinhNham };
for (let g = 1; g <= 12; g++) for (const k of Object.keys(D)) for (let l = 0; l < 25; l++) { const ds = D[k](g, 10); kt(k + ' lop ' + g + ' du cau', ds.length >= (k === 'phanLoai' && g <= 2 ? 3 : 10), ds.length); for (const q of ds) { kt(k + ' dap an dung', cham(q, q.a) === 1 || (q.t === 'chu' && cham(q, q.a[0]) === 1), q); if (q.t === 'xep') kt('thu tu nam', q.a.map((i) => K.SU.find((x) => x[1] === q.o[i])[0]).every((y, i, a) => !i || a[i - 1] < y), q); if (q.t === 'cau') kt('cau dung', q.a.map((i) => q.o[i]).join(' ') === q.e, q); if (q.t === 'so') kt('so nguyen', Number.isInteger(q.a), q); if (q.t === 'ban') kt('hai goc deu trung', cham(q, 90 - q.a) === 1, q); } }
/* Tính nhẩm: tính lại bằng cách khác */
const tinh = (s) => { let m; const so = (x) => Number(x.replace('−', '-')); if ((m = s.match(/^√(\d+)$/))) return Math.sqrt(m[1]); if ((m = s.match(/^log([₂₃]) (\d+)$/))) return Math.round(Math.log(m[2]) / Math.log(m[1] === '₂' ? 2 : 3)); if ((m = s.match(/^f'\((\d+)\) với f\(x\) = (\d+)x²$/))) return 2 * m[1] * m[2]; if ((m = s.match(/^u₁ = (\d+), d = (\d+), u(\S+) của/))) return +m[1] + (Number(m[3].replace(/./g, (c) => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c))) - 1) * m[2]; if ((m = s.match(/^Số cách chọn 2 trong (\d+)/))) return m[1] * (m[1] - 1) / 2; if ((m = s.match(/^x \+ (\d+) = (\S+), x$/))) return so(m[2]) - m[1]; if ((m = s.match(/^(\d+)% của (\d+)$/))) return m[1] * m[2] / 100;
  return eval(s.replace(/−/g, '-').replace(/×/g, '*').replace(/ : /g, '/').replace(/([\d)]+)²/g, '($1**2)').replace(/([\d)]+)³/g, '($1**3)').replace(/(\d)([⁰¹²³⁴⁵⁶⁷⁸⁹])/g, (_, a, b) => '(' + a + '**' + '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(b) + ')')); };
for (let g = 1; g <= 12; g++) for (const q of K.tinhNham(g, 400)) kt('tinh nham ' + g, Math.abs(tinh(q.q) - q.a) < 1e-9, [q, tinh(q.q)]);
console.log('Đúng', ok, 'Sai', sai); process.exit(sai ? 1 : 0);
