/* Kiểm tra cách tính điểm: bản trên trang và bản trên máy chủ phải giống hệt nhau, và ra đúng các ví dụ tính tay.
   Chạy: node scripts/thu-tinh-diem.js */
'use strict';
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '..');
const doan = (f) => { const s = fs.readFileSync(path.join(G, f), 'utf8'); return s.slice(s.indexOf('/*DIEM*/'), s.indexOf('/*HET*/')); };
const a = doan('site/js/diem.js'), b = doan('worker/may-chu/diem.js'); let sai = 0, n = 0;
const kt = (ten, ok, x) => { n++; if (!ok) { sai++; console.log('SAI', ten, x === undefined ? '' : JSON.stringify(x)); } };
kt('hai bản giống nhau', a.length > 500 && a === b);
const { tinhDiem: T, GAME } = require('../site/js/diem.js');
/* [loại, bản ghi, học tập, giải trí, phấn, mục đếm] */
[['results', { kind: 'practice', title: 'Đại số 8 · 20 câu', correct: 15, count: 20, score: 7.5 }, 30, 0, 1, 'de'],
  ['results', { kind: 'practice', title: 'Đề ngày 26/12', correct: 18, count: 20, score: 9 }, 41, 0, 1, 'de'],
  ['results', { kind: 'practice', title: 'Đề giao', correct: 10, count: 20, score: 5, giao: 'x' }, 30, 0, 1, 'de'],
  ['results', { kind: 'practice', title: 'Đề giao', correct: 4, count: 20, score: 2, giao: 'x' }, 8, 0, 1, 'de'],
  ['results', { kind: 'exam', title: 'Đề thi', correct: 50, count: 50, score: 10 }, 80, 0, 1, 'de'],
  ['results', { kind: 'practice', title: 'Luyện tập · Bài 1', correct: 3, count: 6, score: 5 }, 6, 0, 1, 'bt'],
  ['results', { kind: 'drill', title: 'Tính nhẩm', correct: 20, count: 20, score: 10 }, 20, 0, 1, 'bt'],
  ['results', { kind: 'vocab', title: 'Từ vựng', correct: 7, count: 10, score: 7 }, 7, 0, 1, 'bt'],
  ['results', { kind: 'game', title: 'Trò chơi: Đua thuyền rồng', correct: 8, count: 10, score: 8, hang: 1, nguoi: 5 }, 0, 38, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Đua thuyền rồng', correct: 8, count: 10, score: 8, hang: 2, nguoi: 2 }, 0, 13, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Rung chuông vàng', correct: 10, count: 10, score: 10, hang: 3, nguoi: 30 }, 0, 34, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Rung chuông vàng', correct: 10, count: 10, score: 10, thang: 15 }, 0, 35, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Cờ ca-rô', correct: 0, count: 1, score: 0, hang: 1, nguoi: 2 }, 0, 30, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Cờ ca-rô', correct: 0, count: 1, score: 0, hoa: 1, nguoi: 2 }, 0, 12, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Ô ăn quan', correct: 0, count: 1, score: 0, thang: 10 }, 0, 10, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Ô ăn quan', correct: 0, count: 1, score: 0, thang: 0 }, 0, 0, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Mưa phép tính', correct: 31, count: 40, score: 7.75 }, 0, 15, 1, 'choi'],
  ['results', { kind: 'game', title: 'Trò chơi: Leo đỉnh Fansipan', correct: 13, count: 14, score: 9, thang: 15 }, 0, 28, 1, 'choi'],
  ['progress', { key: 'L:8-toan-bai-1' }, 0, 0, 1, 'bai'], ['progress', { key: 'D:2026-12-26' }, 0, 0, 1], ['progress', { key: 'N:2026-12-26:cau' }, 0, 0, 2], ['progress', { key: 'N:T2026-12-21:cau' }, 0, 0, 5], ['notes', { x: 1 }, 0, 0, 0]
].forEach((v) => { const d = T(v[0], v[1]); kt(JSON.stringify(v[1]), d.ht === v[2] && d.gt === v[3] && d.xp === v[4] && (!v[5] || d[v[5]] === 1) && d.bai + d.choi + d.de + d.bt <= 1, d); });
/* Tên trò trong bảng cộng điểm phải khớp các trò có lưu kết quả */
const tro = fs.readFileSync(path.join(G, 'site/js/tro-choi.js'), 'utf8'), ten = [...tro.matchAll(/\{ id: '([\w-]+)', tu: \d+, den: \d+, m: '\w+', ten: '([^']+)'[^}]*\}/g)].filter((m) => !/lop: 1/.test(m[0])).map((m) => m[2]);
kt('đủ trò chơi', ten.length === 43 && ten.every((t) => GAME[t]) && Object.keys(GAME).every((t) => ten.includes(t)), ten.filter((t) => !GAME[t]).concat(Object.keys(GAME).filter((t) => !ten.includes(t))));
/* Dữ liệu xấu không làm hỏng phép cộng */
for (const x of [{}, { correct: 'a', score: null }, { kind: 'game', hang: -3, nguoi: 1e9, correct: 1e9 }, { correct: -5, count: -1 }]) { const d = T('results', x); kt('dữ liệu xấu ' + JSON.stringify(x), Object.values(d).every((v) => Number.isInteger(v) && v >= 0 && v <= 200), d); }
console.log('Đã kiểm ' + n + ' mục, sai ' + sai); process.exit(sai ? 1 : 0);
