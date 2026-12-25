/* Kiểm thử luật Cờ ca-rô và Ô ăn quan. Chạy: node scripts/thu-luat-co.js */
'use strict';
const { Caro, An } = require('../site/js/luat-co.js'); let loi = 0; const kt = (t, d, x) => { if (!d) { loi++; console.log('SAI', t, x === undefined ? '' : JSON.stringify(x).slice(0, 300)); } };
let s = 5; const R = () => (s = (s * 48271) % 2147483647) / 2147483647, N = Caro.N, o = (r, c) => r * N + c;
/* Ca-rô: thắng ngang, dọc, chéo; không thắng khi mới 4 */
for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { let S = Caro.moi(); for (let i = 0; i < 5; i++) { S = Caro.di(S, o(3 + dr * i, 6 + dc * i)); if (i < 4) { kt('chưa thắng', !S.het); S = Caro.di(S, o(11, (i * 2) % N)); } } kt('thắng ' + dr + dc, S.het === 1 && S.hang.length === 5, S.het); kt('hết ván thì thôi', Caro.di(S, 0) === null); }
/* Máy: thắng ngay khi có 4, chặn khi đối thủ có 4 */
{ let S = Caro.moi(); for (let i = 0; i < 4; i++) { S = Caro.di(S, o(5, 3 + i)); S = Caro.di(S, o(9, 2 + i * 2)); } for (const m of [2, 3]) { const T = Caro.di(S, Caro.may(S, m, R)); kt('máy thắng ngay ' + m, T.het === 1); } const T = Caro.di(S, o(0, 0)); for (const m of [2, 3]) { const n = Caro.may(T, m, R); kt('máy chặn ' + m, n === o(5, 2) || n === o(5, 7), n); } }
{ let S = Caro.moi(); S = Caro.di(S, o(6, 5)); S = Caro.di(S, o(1, 1)); S = Caro.di(S, o(6, 6)); S = Caro.di(S, o(1, 9)); S = Caro.di(S, o(6, 7)); const n = Caro.may(S, 3, R); kt('chặn ba hở', [o(6, 4), o(6, 8), o(6, 3), o(6, 9)].includes(n), n); }
let th = [0, 0, 0, 0], tg = 0; for (let v = 0; v < 24; v++) { let S = Caro.moi(), kho = v % 2 ? 1 : 2; while (!S.het) { const t = Date.now(), n = Caro.may(S, S.luot === kho ? 3 : 1, R); tg = Math.max(tg, Date.now() - t); kt('nước hợp lệ', Caro.hop(S, n)); S = Caro.di(S, n); } th[S.het === 3 ? 3 : S.het === kho ? 1 : 2]++; } kt('khó thắng dễ', th[1] >= 22, th); console.log('Ca-rô khó – dễ:', th[1], '–', th[2], ', nghĩ lâu nhất', tg, 'ms');
/* Ô ăn quan: tổng giá trị quân luôn bằng 70, ván nào cũng kết thúc */
const tong = (S) => S.d.reduce((a, b) => a + b, 0) + 10 * (S.q[5] + S.q[11]) + S.an[1] + S.an[2]; let dai = 0;
for (let v = 0; v < 3000; v++) { let S = An.moi(1 + v % 2), k = 0; while (!S.het) { const ds = An.cacNuoc(S); kt('luôn có nước', ds.length > 0, S); const T = An.di(S, ds[Math.floor(R() * ds.length)]); kt('đổi lượt', T.luot === 3 - S.luot); S = T; if (++k > 400) { kt('ván dài', false, S); break; } if (tong(S) !== 70) { kt('tổng 70', false, S); break; } kt('không âm', S.d.every((x) => x >= 0)); } dai = Math.max(dai, k); kt('thắng đúng', S.het === (S.an[1] === S.an[2] ? 3 : S.an[1] > S.an[2] ? 1 : 2), S); }
/* Thế cờ biết trước: từ đầu ván, người 1 rải ô 2 theo chiều tăng */
{ const b = [], T = An.di(An.moi(1), 2 * 2, b); kt('bước đầu', b[0].k === 'boc' && b[0].n === 5 && b[1].o === 3 && b[5].o === 7, b.slice(0, 7)); kt('tổng', tong(T) === 70); }
/* Ăn: ô kề trống, ô sau có quân */
{ const S = An.moi(1); S.d = [1, 0, 0, 5, 5, 0, 5, 5, 5, 5, 5, 0]; S.an = [0, 9, 0]; const T = An.di(S, 0), b = []; An.di(S, 0, b); kt('ăn 5', T.an[1] === 14 && T.d[3] === 0 && T.d[1] === 1, b); }
const the = (d, luot, q) => Object.assign(An.moi(luot), { d, q: q || { 5: 1, 11: 1 }, an: [0, 20, 20] }), di = (S, n) => { const b = []; const T = An.di(S, n, b); return { T, an: b.filter((x) => x.k === 'an').map((x) => x.o + ':' + x.n).join(), b }; };
{ const x = di(the([0, 0, 1, 0, 0, 3, 5, 5, 5, 5, 5, 0], 1), 4); kt('không ăn quan non', x.an === '' && x.T.q[5] === 1 && x.b.some((y) => y.k === 'non'), x.b); }
{ const x = di(the([1, 0, 1, 0, 0, 6, 5, 5, 5, 5, 5, 0], 1), 4); kt('ăn quan đủ 5 dân', x.an === '5:16' && x.T.q[5] === 0, x.b); }
{ const x = di(the([0, 0, 0, 1, 0, 0, 0, 5, 5, 5, 5, 9], 1, { 5: 0, 11: 1 }), 6); kt('hai ô trống liền nhau thì dừng', x.an === '', x.b); }
{ const x = di(the([0, 0, 0, 1, 0, 0, 4, 5, 5, 5, 5, 9], 1, { 5: 0, 11: 1 }), 6); kt('ăn qua ô quan đã trống', x.an === '6:4', x.b); }
{ const x = di(the([1, 0, 3, 0, 4, 0, 5, 5, 5, 5, 5, 9], 1), 0); kt('ăn liên hoàn: rải tới ô 1, ô 2 có quân nên bốc tiếp', x.b[2].k === 'boc' && x.b[2].o === 2, x.b); }
{ const x = di(the([1, 0, 0, 3, 0, 5, 5, 5, 5, 5, 5, 9], 1), 0); kt('ăn hai lần liền', x.an === '3:3,5:15', x.b); }
{ const x = di(the([1, 1, 0, 0, 0, 7, 0, 0, 0, 0, 1, 5], 2), 21); kt('người 2 đi lùi', x.b[1].o === 9 && x.T.luot === 1, x.b); }
{ const x = di(the([0, 0, 0, 0, 1, 0, 5, 5, 5, 5, 5, 9], 1), 9); const y = di(x.T, An.cacNuoc(x.T)[0]); kt('hết dân thì rải lại 5', x.T.luot === 2 && tong(y.T) === tong(x.T), x.T); }
let t2 = [0, 0, 0, 0], g2 = 0; for (let v = 0; v < 40; v++) { let S = An.moi(1 + v % 2), kho = v % 4 < 2 ? 1 : 2; while (!S.het) { const t = Date.now(), n = An.may(S, S.luot === kho ? 3 : 1, R); g2 = Math.max(g2, Date.now() - t); S = An.di(S, n); } t2[S.het === 3 ? 3 : S.het === kho ? 1 : 2]++; } kt('ô ăn quan khó thắng dễ', t2[1] >= 32, t2);
console.log('Ô ăn quan khó – dễ:', t2[1], '–', t2[2], ', nghĩ lâu nhất', g2, 'ms, ván dài nhất', dai, 'nước'); console.log(loi ? 'CÒN ' + loi + ' LỖI' : 'Luật cờ: đúng hết'); process.exit(loi ? 1 : 0);
