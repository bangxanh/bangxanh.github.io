#!/usr/bin/env node
/* Tạo các trang HTML tĩnh theo từng lớp – môn để Google và các công cụ tìm kiếm đọc được nội dung.
   Cách dùng: node scripts/build-seo.js [thư-mục-trang=public] [địa-chỉ-trang, ví dụ https://ten.github.io/bang-xanh/]
   Khi có địa chỉ trang, tạo thêm sitemap.xml và robots.txt. */
'use strict';
const fs = require('fs');
const path = require('path');

const DIR = path.resolve(process.argv[2] || path.join(__dirname, '..', 'public'));
/* Địa chỉ chính thức của trang nằm ở tệp dia-chi.txt; đổi tên miền thì chỉ sửa tệp đó */
let SITE = process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : process.env.SITE_URL || '';
if (!SITE) try { SITE = fs.readFileSync(path.join(__dirname, '..', 'dia-chi.txt'), 'utf8').trim(); } catch (e) { /* chưa đặt */ }
if (SITE && !SITE.endsWith('/')) SITE += '/';
const src = fs.readFileSync(path.join(DIR, 'data', 'content.js'), 'utf8');
const D = JSON.parse(src.slice(src.indexOf('=') + 1).trim().replace(/;\s*$/, ''));
let siteName = 'Bảng Xanh';
try { siteName = JSON.parse(fs.readFileSync(path.join(DIR, 'data', 'site-data.json'), 'utf8')).settings.siteName || siteName; } catch (e) { /* mặc định */ }

const SUBJ = ['toan', 'van', 'anh', 'khtn', 'khxh'];
const COLOR = { toan: '#2f6fde', van: '#c93a58', anh: '#0b879a', khtn: '#55891b', khxh: '#bd7a12' };
function short(s, g) { return s === 'toan' ? 'Toán' : s === 'van' ? (g <= 5 ? 'Tiếng Việt' : 'Ngữ văn') : s === 'anh' ? 'Tiếng Anh' : s === 'khtn' ? 'Khoa học tự nhiên' : 'Khoa học xã hội'; }
function long(s, g) {
  if (s === 'khtn') return g <= 3 ? 'Tự nhiên và Xã hội' : g <= 5 ? 'Khoa học' : g <= 9 ? 'Khoa học tự nhiên' : 'Vật lí, Hóa học, Sinh học';
  if (s === 'khxh') return g <= 3 ? 'Tự nhiên và Xã hội, Đạo đức' : g <= 5 ? 'Lịch sử và Địa lí, Đạo đức' : g <= 9 ? 'Lịch sử và Địa lí, Giáo dục công dân' : 'Lịch sử, Địa lí, Giáo dục kinh tế và pháp luật';
  return short(s, g);
}
const level = (g) => (g <= 5 ? 'Tiểu học' : g <= 9 ? 'THCS' : 'THPT');
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const CT = require('../site/js/cong-thuc.js');
/* Kiểu chữ công thức và phông Tinos dùng chung với css/app.css */
const CSS_CT = (() => { const c = fs.readFileSync(path.join(DIR, 'css', 'app.css'), 'utf8'), i = c.indexOf('@font-face{font-family:Tinos'), j = c.indexOf('/* CT-KET-THUC */'); if (i < 0 || j < 0) throw new Error('Thiếu khối CT trong app.css'); return c.slice(i, j); })();
function fmt(t) { return CT.html(t); }
function cat(t, n) { t = String(t).replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…'; }
function crumbs(ds) { return { '@type': 'BreadcrumbList', itemListElement: ds.map((d, i) => ({ '@type': 'ListItem', position: i + 1, name: d[0], item: SITE + d[1] })) }; }
function page(title, desc, body, file, ld) {
  desc = cat(desc, 300);
  const canonical = SITE ? '<link rel="canonical" href="' + SITE + 'hoc/' + (file === 'index.html' ? '' : file) + '">' : '';
  return '<!DOCTYPE html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + esc(title) + '</title>\n<meta name="description" content="' + esc(desc) + '">\n' + canonical +
    '\n<meta property="og:title" content="' + esc(title) + '">\n<meta property="og:description" content="' + esc(desc) + '">\n<meta property="og:site_name" content="' + esc(siteName) + '">\n<meta property="og:locale" content="vi_VN">' + (SITE ? '\n<meta property="og:url" content="' + SITE + 'hoc/' + (file === 'index.html' ? '' : file) + '">\n<meta property="og:image" content="' + SITE + 'anh-chia-se.png">\n<meta name="twitter:card" content="summary_large_image">' : '') + '\n<meta name="robots" content="index, follow, max-image-preview:large">' + (SITE && ld ? '\n<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c') + '</script>' : '') + '\n<link rel="icon" href="../icon.svg">\n<link rel="stylesheet" href="style.css">\n</head>\n<body>\n<header class="top"><a class="brand" href="../"><span class="mark">BX</span>' + esc(siteName) + '</a><a class="cta" href="../">Mở trang học tập</a></header>\n<main>\n' + body + '\n</main>\n<footer>Học liệu biên soạn theo Chương trình GDPT 2018, sắp xếp theo mạch bài bộ SGK Kết nối tri thức với cuộc sống (bộ sách dùng thống nhất toàn quốc từ năm học 2026–2027). Miễn phí cho mọi học sinh. <a href="' + (file.startsWith('bai/') ? '../../' : '../') + 'gioi-thieu.html">Giới thiệu Bảng Xanh</a> <a href="' + (file.startsWith('bai/') ? '../../' : '../') + 'chinh-sach.html">Chính sách dữ liệu</a></footer>\n</body>\n</html>\n';
}

const lessonPages = [];
function lessonData(g, s) {
  try { return JSON.parse(fs.readFileSync(path.join(DIR, 'data', 'bai', g + '-' + s + '.json'), 'utf8')); } catch (e) { return null; }
}
/* Đường dẫn không có đuôi .html: cả GitHub Pages lẫn Cloudflare Pages đều mở được, và khớp với địa chỉ mà Google ghi nhận */
const gon = (h) => h.replace(/((?:href|content)="|"(?:item|url)":")([^"<>]*?)\.html(?=")/g, (m, a, b) => (/^https?:/.test(b) && !(SITE && b.startsWith(SITE)) ? m : a + b));
const ghi = (f, h) => fs.writeFileSync(f, gon(h));
const out = path.join(DIR, 'hoc');
fs.mkdirSync(out, { recursive: true });
const pages = [];
for (let g = 1; g <= 12; g++) {
  for (const s of SUBJ) {
    const books = (D.curriculum[String(g)] || {})[s] || [];
    if (!books.length) continue;
    CT.mon = s; const file = 'lop-' + g + '-' + s + '.html';
    const nq = D.questions.filter((q) => q.g === g && q.s === s).length;
    const chapters = books.reduce((a, b) => a + b.chapters.length, 0);
    const title = short(s, g) + ' lớp ' + g + ' Kết nối tri thức – Bài giảng, bài tập có lời giải | ' + siteName;
    const firstPoints = books[0].chapters.slice(0, 3).map((c) => c.t).join('; ');
    const desc = 'Kiến thức trọng tâm ' + long(s, g) + ' lớp ' + g + ' (' + level(g) + ', SGK Kết nối tri thức): ' + chapters + ' chương/chủ đề – ' + firstPoints + '. Kèm ' + nq + ' câu trắc nghiệm online miễn phí.';
    let body = '<nav class="crumb"><a href="./">Học liệu</a> › <a href="lop-' + g + '.html">Lớp ' + g + '</a> › ' + esc(short(s, g)) + '</nav>\n<h1 style="--c:' + COLOR[s] + '">' + esc(short(s, g)) + ' lớp ' + g + ' – bài giảng và bài tập (Kết nối tri thức)</h1>\n<p class="lead">' + esc(long(s, g)) + ' · ' + level(g) + ' · ' + chapters + ' chương, chủ đề.</p>\n' +
      '<p class="actions"><a class="btn" href="../?lop=' + g + '&amp;mon=' + s + '#quiz">Làm trắc nghiệm ' + esc(short(s, g)) + ' ' + g + ' (' + nq + ' câu)</a><a class="btn ghost" href="../?lop=' + g + '&amp;mon=' + s + '#learn">Học có đánh dấu tiến độ</a></p>\n';
    for (const b of books) {
      body += '<section><h2>' + esc(b.title) + '</h2>' + (b.note ? '<p class="note">' + fmt(b.note) + '</p>' : '') +
        b.chapters.map((c) => '<article><h3>' + esc(c.t) + '</h3><ul>' + c.items.map((it) => '<li>' + fmt(it) + '</li>').join('') + '</ul></article>').join('\n') + '</section>\n';
    }
    const LD = lessonData(g, s);
    const lessonList = [];
    if (LD) LD.books.forEach((b) => b.units.forEach((u) => u.lessons.forEach((l) => lessonList.push({ l, u, b }))));
    if (lessonList.length) {
      body += '<section><h2>Danh mục bài học (' + lessonList.length + ' bài)</h2><ol class="lessons">' + lessonList.map((x) => '<li>' + (x.l.ready ? '<a href="bai/' + x.l.id + '.html">' : '<a href="../#bai/' + x.l.id + '">') + esc((x.l.n ? x.l.n + '. ' : '') + x.l.t) + '</a>' + (x.l.ready ? ' <small>bài giảng, ví dụ, ' + x.l.qs.length + ' câu luyện tập</small>' : '') + '</li>').join('') + '</ol></section>\n';
      lessonList.filter((x) => x.l.ready).forEach((x, i, arr) => lessonPages.push({ g, s, x, prev: arr[i - 1], next: arr[i + 1] }));
    }
    const others = SUBJ.filter((x) => x !== s && ((D.curriculum[String(g)] || {})[x] || []).length).map((x) => '<a href="lop-' + g + '-' + x + '.html">' + esc(short(x, g)) + ' ' + g + '</a>').join(' · ');
    body += '<p class="more">Các môn khác lớp ' + g + ': ' + others + '</p>';
    ghi(path.join(out, file), page(title, desc, body, file, [crumbs([[siteName, ''], ['Lớp ' + g, 'hoc/lop-' + g + '.html'], [short(s, g) + ' ' + g, 'hoc/' + file]])]));
    pages.push({ g, s, file, chapters, nq, lessons: lessonList.length, ready: lessonList.filter((x) => x.l.ready).length });
  }
}
/* Trang tổng theo lớp: hoc/lop-<lớp>.html */
const hubs = [];
for (let g = 1; g <= 12; g++) {
  const ps = pages.filter((p) => p.g === g), file = 'lop-' + g + '.html'; if (!ps.length) continue;
  const mon = ps.map((p) => short(p.s, g)).join(', ');
  let body = '<nav class="crumb"><a href="./">Học liệu</a> › Lớp ' + g + '</nav>\n<h1>Học lớp ' + g + ' online miễn phí</h1>\n<p class="lead">' + level(g) + ' · ' + esc(mon) + ' · theo SGK Kết nối tri thức với cuộc sống. Mỗi bài có tóm tắt kiến thức, hình minh họa, ví dụ giải mẫu và câu luyện tập có đáp án.</p>\n';
  for (const p of ps) {
    const LD = lessonData(g, p.s); if (!LD) continue;
    body += '<section><h2><a href="' + p.file + '">' + esc(short(p.s, g)) + ' ' + g + '</a></h2>';
    LD.books.forEach((b) => { const rd = []; b.units.forEach((u) => u.lessons.forEach((l) => { if (l.ready) rd.push(l); }));
      if (rd.length) body += (LD.books.length > 1 ? '<h3>' + esc(b.title) + '</h3>' : '') + '<ul class="cot">' + rd.map((l) => '<li><a href="bai/' + l.id + '.html">' + esc((l.n ? l.n + '. ' : '') + l.t) + '</a></li>').join('') + '</ul>'; });
    body += '</section>\n';
  }
  ghi(path.join(out, file), page('Học lớp ' + g + ' online: ' + mon + ' (Kết nối tri thức) | ' + siteName, 'Bài giảng, bài tập lớp ' + g + ' miễn phí theo SGK Kết nối tri thức: ' + mon + '. Có hình minh họa, ví dụ giải mẫu, câu luyện tập kèm đáp án và lời giải.', body, file, [crumbs([[siteName, ''], ['Lớp ' + g, 'hoc/' + file]])]));
  hubs.push(file);
}
let idx = '<h1>Học liệu lớp 1 – 12 theo chương trình mới</h1>\n<p class="lead">Tóm tắt kiến thức trọng tâm từng chương của 5 nhóm môn, kèm câu hỏi trắc nghiệm online miễn phí. Chọn lớp và môn để xem.</p>\n';
for (const lv of [['Tiểu học', [1, 2, 3, 4, 5]], ['Trung học cơ sở', [6, 7, 8, 9]], ['Trung học phổ thông', [10, 11, 12]]]) {
  idx += '<section><h2>' + lv[0] + '</h2><div class="grid">' + lv[1].map((g) => '<div class="grade"><h3><a href="lop-' + g + '.html">Lớp ' + g + '</a></h3><ul>' + pages.filter((p) => p.g === g).map((p) => '<li><a href="' + p.file + '">' + esc(short(p.s, g)) + '</a> <small>' + p.chapters + ' chủ đề</small></li>').join('') + '</ul></div>').join('') + '</div></section>\n';
}
ghi(path.join(out, 'index.html'), page('Học liệu lớp 1 – 12: tóm tắt kiến thức, trắc nghiệm online | ' + siteName, 'Mục lục học liệu miễn phí lớp 1 – 12: Toán, Ngữ văn, Tiếng Anh, Khoa học tự nhiên, Khoa học xã hội theo SGK Kết nối tri thức; trắc nghiệm online và đề luyện thi tốt nghiệp THPT 2027.', idx, 'index.html'));
fs.writeFileSync(path.join(out, 'style.css'), `@font-face{font-family:'Be Vietnam Pro';font-weight:400;font-display:swap;src:url(../fonts/be-vietnam-pro-vietnamese-400-normal.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:'Be Vietnam Pro';font-weight:400;font-display:swap;src:url(../fonts/be-vietnam-pro-latin-400-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:'Be Vietnam Pro';font-weight:700;font-display:swap;src:url(../fonts/be-vietnam-pro-vietnamese-700-normal.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:'Be Vietnam Pro';font-weight:700;font-display:swap;src:url(../fonts/be-vietnam-pro-latin-700-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}
@font-face{font-family:'Patrick Hand';font-display:swap;src:url(../fonts/patrick-hand-vietnamese-400-normal.woff2) format('woff2');unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB}
@font-face{font-family:'Patrick Hand';font-display:swap;src:url(../fonts/patrick-hand-latin-400-normal.woff2) format('woff2');unicode-range:U+0000-00FF,U+2000-206F}
:root{--bg:#f2f5f3;--surface:#fff;--ink:#14211b;--muted:#56675e;--line:#d9e2dc;--board:#1f5640;--chalk:#e8b440;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#0d1511;--surface:#141f19;--ink:#e3ebe6;--muted:#9bb0a4;--line:#283a30;--board:#3f9a73;--chalk:#f0c45a;color-scheme:dark}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.7 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif}
a{color:var(--board)}.top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 20px;background:#1b4a37;color:#fff}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:700}.mark{display:grid;place-items:center;width:34px;height:34px;box-sizing:border-box;border-radius:7px;background:#1f5640;color:#f2cf63;border:3px solid #b07b4d;border-bottom-width:5px;font:400 1.1rem/1 'Patrick Hand',cursive}
.cta{color:#1f5640;background:var(--chalk);padding:7px 14px;border-radius:9px;text-decoration:none;font-weight:700}
main{max-width:860px;margin:0 auto;padding:24px 18px 48px}h1{font:400 clamp(1.8rem,5vw,2.7rem)/1.15 'Patrick Hand','Be Vietnam Pro',cursive;color:#f2cf63;background:#1f5640;border:9px solid #8a5a34;border-bottom-width:15px;border-radius:9px;padding:22px 24px 26px;margin:14px 0 16px;text-wrap:balance}
h2{margin-top:28px;font-size:1.25rem}h3{font-size:1.05rem;margin:0 0 6px}.vt{position:relative;display:inline-block;line-height:1.15;padding-top:.12em}.vt::before{content:"";position:absolute;left:0;right:.08em;top:.02em;border-top:1.4px solid currentColor}.vt::after{content:"";position:absolute;right:-.04em;top:-.1em;border-left:.32em solid currentColor;border-top:.16em solid transparent;border-bottom:.16em solid transparent;margin-top:.7px}.lead{color:var(--muted)}.crumb{font-size:.9rem;color:var(--muted)}
article{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin:12px 0}ul{margin:0;padding-left:1.2em}li{margin:3px 0}
.note{background:var(--surface);border-left:4px solid var(--chalk);padding:10px 14px;border-radius:0 10px 10px 0}
.actions{display:flex;gap:10px;flex-wrap:wrap}.btn{display:inline-block;padding:10px 16px;border-radius:10px;background:var(--board);color:#fff;text-decoration:none;font-weight:600}.btn.ghost{background:transparent;color:var(--board);border:1px solid var(--line)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}.grade{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:12px 16px}.grade small{color:var(--muted)}
.more{margin-top:28px}ul.cot{columns:2 300px;column-gap:28px}ul.cot li{break-inside:avoid}ol.lessons li{margin:4px 0}figure{margin:10px 0;text-align:center}figure img{max-width:100%;height:auto;background:#fff;border-radius:10px}figcaption{font-size:.88rem;color:var(--muted)}ol.lessons small{color:var(--muted)}details summary{cursor:pointer;color:var(--board);font-weight:600}footer{max-width:860px;margin:0 auto;padding:0 18px 40px;color:var(--muted);font-size:.85rem}
${CSS_CT}
.bai article p,.bai article li,.bai section>ul li{font-family:Nunito,'Be Vietnam Pro',system-ui,sans-serif;font-size:1.1rem;line-height:1.75}.bai .mt{font-size:1.09em}h2 a{text-decoration:none}main a{text-underline-offset:3px}.top{position:sticky;top:0;z-index:5}footer a{margin-right:16px}article ol{margin:6px 0;padding-left:1.3em}main section>p{max-width:70ch}
`);
/* Trang tĩnh cho từng bài có bài giảng: hoc/bai/<mã bài>.html */
fs.mkdirSync(path.join(out, 'bai'), { recursive: true });
const L = ['A', 'B', 'C', 'D'];
for (const lp of lessonPages) {
  CT.mon = lp.s; const { g, s } = lp, l = lp.x.l, u = lp.x.u, b = lp.x.b;
  const name = (l.n ? l.n + '. ' : '') + l.t;
  const file = 'bai/' + l.id + '.html';
  const title = name + ' – ' + b.title + ' (Kết nối tri thức) | ' + siteName;
  const desc = name + ' – ' + b.title + ': ' + (l.intro || '') + ' Lý thuyết trọng tâm, ' + l.examples.length + ' ví dụ giải mẫu, ' + l.qs.length + ' câu luyện tập có lời giải.';
  const li = (arr) => '<ul>' + arr.map((t) => '<li>' + fmt(t) + '</li>').join('') + '</ul>';
  const figs = (arr) => (arr || []).map((f) => '<figure><img src="../../' + f.f + '" alt="' + esc((f.c || name).replace(/\u20D7/g, '')) + '" loading="lazy">' + (f.c ? '<figcaption>' + fmt(f.c) + '</figcaption>' : '') + '</figure>').join('');
  let body = '<nav class="crumb"><a href="../">Học liệu</a> › <a href="../lop-' + g + '.html">Lớp ' + g + '</a> › <a href="../lop-' + g + '-' + s + '.html">' + esc(short(s, g)) + ' ' + g + '</a> › ' + esc(u.t) + '</nav>\n<h1 style="--c:' + COLOR[s] + '">' + esc(name) + '</h1>\n<p class="lead">' + esc(b.title) + ' · ' + esc(u.t) + (l.intro ? ' – ' + fmt(l.intro) : '') + '</p>\n' +
    '<p class="actions"><a class="btn" href="../../#bai/' + l.id + '">Học và luyện tập có chấm điểm</a><a class="btn ghost" href="../../#in/bai/' + l.id + '">In / lưu PDF</a></p>\n';
  if (l.figs) body += figs(l.figs);
  if (l.goals.length) body += '<section><h2>Mục tiêu</h2>' + li(l.goals) + '</section>';
  if (l.theory.length) body += '<section><h2>Kiến thức trọng tâm</h2>' + l.theory.map((t) => '<article><h3>' + fmt(t.h) + '</h3>' + li(t.pts) + figs(t.img) + '</article>').join('') + '</section>';
  if ((l.types || []).length) body += '<section><h2>Các dạng bài tập thường gặp</h2>' + l.types.map((t, i) => '<article><h3>Dạng ' + (i + 1) + ': ' + fmt(String(t.h).replace(/^Dạng\s*\d+\s*[.:]\s*/, '')) + '</h3>' + (t.pts.length ? '<ol>' + t.pts.map((x) => '<li>' + fmt(x) + '</li>').join('') + '</ol>' : '') + '</article>').join('') + '</section>';
  if (l.examples.length) body += '<section><h2>Ví dụ giải mẫu</h2>' + l.examples.map((e, i) => '<article><h3>Ví dụ ' + (i + 1) + '</h3><p>' + fmt(e.q) + '</p>' + figs(e.img) + '<details><summary>Xem lời giải</summary><ol>' + e.steps.map((x) => '<li>' + fmt(x) + '</li>').join('') + '</ol>' + (e.ans ? '<p><b>Kết luận:</b> ' + fmt(e.ans) + '</p>' : '') + '</details></article>').join('') + '</section>';
  if (l.notes.length) body += '<section><h2>Ghi nhớ</h2><p class="note">' + l.notes.map(fmt).join('<br>') + '</p></section>';
  if (l.qs.length) body += '<section><h2>Câu hỏi luyện tập</h2>' + l.qs.map((q, i) => '<article><h3>Câu ' + (i + 1) + '</h3><p>' + fmt(q.q) + '</p>' + (q.img ? figs([q.img]) : '') +
    (q.t === 'mc' ? '<ol type="A">' + q.o.map((o) => '<li>' + fmt(o) + '</li>').join('') + '</ol>' : q.t === 'tf' ? '<ol type="a">' + q.o.map((o) => '<li>' + fmt(o) + '</li>').join('') + '</ol>' :
      q.t === 'ord' ? '<p>' + q.o.slice().sort().map((o) => '[' + fmt(o) + ']').join(' ') + '</p>' : q.t === 'match' ? '<ul>' + q.o.map((o) => '<li>' + fmt(o) + '</li>').join('') + '</ul><p>Nối với: ' + q.r.slice().sort().map(fmt).join(' · ') + '</p>' : '') +
    '<details><summary>Đáp án và lời giải</summary><p><b>' + fmt(q.t === 'mc' ? L[q.a] : q.t === 'tf' ? q.a.map((v, k) => 'abcd'[k] + ') ' + (v ? 'Đúng' : 'Sai')).join('; ') : q.t === 'ord' ? q.o.join(' → ').replace(/\*\*/g, '') : q.t === 'match' ? q.o.map((o, k) => o + ' – ' + q.r[k]).join('; ').replace(/\*\*/g, '') : q.a.join(' hoặc ')) + '</b>' + (q.e ? ' – ' + fmt(q.e) : '') + '</p></details></article>').join('') + '</section>';
  body += '<p class="more">' + (lp.prev ? '← <a href="' + lp.prev.l.id + '.html">' + esc((lp.prev.l.n ? lp.prev.l.n + '. ' : '') + lp.prev.l.t) + '</a>' : '') + (lp.prev && lp.next ? ' · ' : '') + (lp.next ? '<a href="' + lp.next.l.id + '.html">' + esc((lp.next.l.n ? lp.next.l.n + '. ' : '') + lp.next.l.t) + '</a> →' : '') + '</p>';
  const ld = [crumbs([[siteName, ''], [short(s, g) + ' ' + g, 'hoc/lop-' + g + '-' + s + '.html'], [cat(name, 90), 'hoc/' + file]]),
    { '@type': 'LearningResource', name: cat(name + ' – ' + b.title, 110), description: cat(desc, 280), url: SITE + 'hoc/' + file, inLanguage: 'vi', learningResourceType: ['Bài giảng', 'Bài tập'], educationalLevel: 'Lớp ' + g, about: short(s, g), isAccessibleForFree: true, provider: { '@id': SITE + '#org' }, teaches: l.goals.slice(0, 3).map((x) => cat(x, 160)) }];
  const html = page(title, desc, '<div class="bai">' + body + '</div>', file, ld).replace('href="../icon.svg"', 'href="../../icon.svg"').replace('href="style.css"', 'href="../style.css"').replace('class="brand" href="../"', 'class="brand" href="../../"').replace('class="cta" href="../"', 'class="cta" href="../../#bai/' + l.id + '"');
  ghi(path.join(out, file), html);
}
/* Ngày sửa của từng trang: chỉ đổi khi nội dung bài đổi (scripts/ngay-sua.json, ghi lại bằng tham số --luu) */
const LM = path.join(__dirname, 'ngay-sua.json');
let mods = {}; try { mods = JSON.parse(fs.readFileSync(LM, 'utf8')); } catch (e) { /* chưa có */ }
const day = new Date().toISOString().slice(0, 10), next = {};
function ngay(url, content) {
  const h = require('crypto').createHash('sha1').update(content).digest('hex').slice(0, 10), o = mods[url];
  next[url] = o && o[0] === h ? o : [h, day]; return next[url][1];
}
const tinh = require('./trang-tinh.js')(DIR, SITE, { bai: lessonPages.length, cau: lessonPages.reduce((a, p) => a + p.x.l.qs.length, 0) });
if (SITE) {
  const doc = (f) => fs.readFileSync(path.join(out, f), 'utf8');
  const urls = [];
  const them = (u, m, imgs) => urls.push('  <url><loc>' + SITE + u.replace(/\.html$/, '') + '</loc><lastmod>' + m + '</lastmod>' + (imgs || []).map((x) => '<image:image><image:loc>' + SITE + x + '</image:loc></image:image>').join('') + '</url>');
  them('', day); tinh.forEach((f) => them(f, ngay(f, fs.readFileSync(path.join(DIR, f), 'utf8')))); them('hoc/', ngay('hoc/', doc('index.html')));
  hubs.forEach((f) => them('hoc/' + f, ngay('hoc/' + f, doc(f))));
  pages.forEach((p) => them('hoc/' + p.file, ngay('hoc/' + p.file, doc(p.file))));
  lessonPages.forEach((p) => {
    const l = p.x.l, u = 'hoc/bai/' + l.id + '.html', imgs = [];
    (l.figs || []).forEach((f) => imgs.push(f.f)); l.theory.concat(l.examples).forEach((x) => (x.img || []).forEach((f) => imgs.push(f.f)));
    them(u, ngay(u, JSON.stringify(l)), Array.from(new Set(imgs)).slice(0, 5));
  });
  fs.writeFileSync(path.join(DIR, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + urls.join('\n') + '\n</urlset>\n');
  /* Bản văn bản thuần: dự phòng khi Google không đọc được sitemap.xml */
  fs.writeFileSync(path.join(DIR, 'sitemap.txt'), urls.map((x) => x.match(/<loc>(.*?)<\/loc>/)[1]).join('\n') + '\n');
  fs.writeFileSync(path.join(DIR, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE + 'sitemap.xml\nSitemap: ' + SITE + 'sitemap.txt\n');
  if (process.argv.includes('--luu')) fs.writeFileSync(LM, JSON.stringify(next, null, 0).replace(/\],"/g, '],\n"'));
}
/* Trang chủ: chèn mục lục tĩnh cho công cụ tìm kiếm và người tắt JavaScript */
const HOME = path.join(DIR, 'index.html');
let home = fs.readFileSync(HOME, 'utf8');
const ml = '<!--MUC-LUC-->' + pages.reduce((a, p) => { (a[p.g] = a[p.g] || []).push('<a href="hoc/' + p.file + '">' + esc(short(p.s, p.g)) + ' ' + p.g + '</a>'); return a; }, []).map((x, g) => '<p><a href="hoc/lop-' + g + '.html"><b>Lớp ' + g + '</b></a>: ' + x.join(' · ') + '</p>').join('') + '<!--/MUC-LUC-->';
home = gon(home.replace(/<!--MUC-LUC-->([\s\S]*?<!--\/MUC-LUC-->)?/, ml));
if (process.env.GITHUB_ACTIONS || process.env.CF_PAGES || process.argv.includes('--trang-chu')) {
  /* Đổi địa chỉ mặc định trong trang chủ và config.js sang tên miền đang cài ở GitHub Pages */
  const CU = 'https://bangxanh.github.io/', mien = (x) => x.replace(/^https?:\/\/|\/$/g, '');
  const doi = (t) => (SITE && SITE !== CU ? t.split(CU).join(SITE).split('(' + mien(CU) + ')').join('(' + mien(SITE) + ')') : t);
  fs.writeFileSync(HOME, doi(home));
  const CF = path.join(DIR, 'config.js'); fs.writeFileSync(CF, doi(fs.readFileSync(CF, 'utf8')));
}
/* Trang 404 dẫn về mục lục */
fs.writeFileSync(path.join(DIR, '404.html'), '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Không tìm thấy trang | ' + esc(siteName) + '</title><link rel="stylesheet" href="/hoc/style.css"></head><body><main><h1>Không tìm thấy trang này</h1><p>Có thể đường dẫn đã thay đổi. Mời bạn về <a href="/">trang chủ</a> hoặc xem <a href="/hoc/">mục lục tất cả bài học</a>.</p></main></body></html>');
console.log('Đã tạo ' + pages.length + ' trang học liệu, ' + lessonPages.length + ' trang bài học' + (SITE ? ' + sitemap.xml, robots.txt cho ' + SITE : ''));
