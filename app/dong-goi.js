/* Đóng gói trang web thành thư mục www của ứng dụng: bài học và hình có sẵn trong máy nên học được khi không có mạng.
   Chạy sau khi đã dựng trang: node scripts/build-lessons.js noi-dung/bai site && node scripts/build-seo.js site <địa chỉ trang> */
'use strict';
const fs = require('fs'), path = require('path');
const SITE = path.join(__dirname, '..', 'site'), WWW = path.join(__dirname, 'www');
const BO = new Set(['hoc', 'sw.js', 'sitemap.xml', 'sitemap.txt', 'robots.txt', '404.html', 'to-roi.html', 'gioi-thieu.html', 'cai-dat.html', 'tao-de-trac-nghiem.html', 'tron-de-trac-nghiem.html', 'tro-choi-hoc-tap.html', 'quan-li-lop-hoc.html', 'anh', 'anh-chia-se.png', 'CNAME', '_headers']);
fs.rmSync(WWW, { recursive: true, force: true });
fs.cpSync(SITE, WWW, { recursive: true, filter: (f) => { const r = path.relative(SITE, f); return !r || !(BO.has(r) || /^google[0-9a-f]+\.html$/.test(r)); } });
fs.mkdirSync(path.join(WWW, 'hoc')); fs.copyFileSync(path.join(SITE, 'hoc', 'style.css'), path.join(WWW, 'hoc', 'style.css'));
fs.copyFileSync(path.join(__dirname, 'web', 'ung-dung.js'), path.join(WWW, 'js', 'ung-dung.js'));
const DIA_CHI = (process.argv[2] || fs.readFileSync(path.join(__dirname, '..', 'dia-chi.txt'), 'utf8').trim()).replace(/\/?$/, '/');
let h = fs.readFileSync(path.join(WWW, 'index.html'), 'utf8');
const nguon = Array.from(new Set([DIA_CHI, 'https://bangxanh.github.io/', 'https://bangxanh.pages.dev/', 'https://bangxanh.net/', 'https://bangxanh.io.vn/'].map((x) => new URL(x).origin))).join(' ');
h = h.replace("connect-src 'self'", "connect-src 'self' " + nguon).replace("img-src 'self'", "img-src 'self' " + nguon)
  .replace(/<link rel="canonical"[^>]*>\n/, '').replace(/<link rel="manifest"[^>]*>\n/, '').replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n/, '')
  .replace(/(<script src="config\.js[^>]*><\/script>)/, '$1\n<script src="js/ung-dung.js"></script>');
if (!/ung-dung\.js/.test(h) || !h.includes(nguon)) throw new Error('Không chèn được phần ứng dụng vào index.html');
fs.writeFileSync(path.join(WWW, 'index.html'), h);
const cf = path.join(WWW, 'config.js'); fs.writeFileSync(cf, fs.readFileSync(cf, 'utf8').replace(/siteUrl: '[^']*'/, "siteUrl: '" + DIA_CHI + "'"));
let n = 0, b = 0; (function di(d) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) di(p); else { n++; b += fs.statSync(p).size; } } })(WWW);
console.log('Đã đóng gói ' + n + ' tệp, ' + (b / 1048576).toFixed(1) + ' MB, địa chỉ trang ' + DIA_CHI);
