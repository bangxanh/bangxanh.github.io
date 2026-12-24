/* Báo cho Bing và các công cụ dùng IndexNow biết trang nào vừa đổi (Google không dùng IndexNow, đọc sitemap.xml). */
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.resolve(process.argv[2] || 'site'), KHOA = '8fcbd1d9723c6dd48630437ae8a66c06';
const x = fs.readFileSync(path.join(DIR, 'sitemap.xml'), 'utf8'), nay = new Date().toISOString().slice(0, 10);
const ds = Array.from(x.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)).filter((m) => m[2] === nay).map((m) => m[1]).slice(0, 9000);
if (!ds.length) process.exit(0);
const goc = new URL(ds[0]);
fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: goc.host, key: KHOA, keyLocation: goc.origin + '/' + KHOA + '.txt', urlList: ds }) })
  .then(async (r) => console.log('IndexNow: gửi ' + ds.length + ' trang, trả lời ' + r.status + ' ' + (await r.text()).slice(0, 200))).catch((e) => console.log('IndexNow chưa gửi được: ' + e.message));
