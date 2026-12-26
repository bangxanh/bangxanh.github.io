/* Bộ nhớ đệm để mở nhanh và học được cả khi mất mạng */
const CACHE = 'bangxanh-v2.12.0';
const SHELL = ['./', 'config.js', 'js/grade.js', 'js/cong-thuc.js', 'js/ui.js', 'js/store.js', 'js/app.js', 'js/quiz.js', 'js/tools.js', 'js/admin.js', 'js/lessons.js', 'js/van-phong.js', 'js/sinh-toan.js', 'js/sinh-toan-2.js', 'js/sinh-mon.js', 'js/sinh-mon-2.js', 'js/sinh-bang.js', 'js/sinh-xh.js', 'js/sinh-xh-2.js', 'js/sinh-kh-2.js', 'js/sinh-toan-3.js', 'js/sinh-van.js', 'js/sinh-anh.js', 'js/de-thi.js', 'js/tron-word.js', 'js/tao-de.js', 'js/luat-co.js', 'js/tro-choi.js', 'js/kho-tro.js', 'js/choi-online.js', 'js/tran-dau.js', 'js/kho-tro-2.js', 'js/luat-co-2.js', 'js/tranh-tro.js', 'js/co-moi.js', 'js/qrcode.js', 'js/diem.js', 'js/thanh-tich.js', 'js/de-moi.js', 'js/nhiem-vu.js', 'js/lop-hs.js', 'js/phong-hoc.js', 'js/thong-bao.js', 'js/nam-moi.js', 'js/trang-chu.js', 'js/tai-khoan.js', 'js/lop-hoc.js', 'js/giao-bai.js', 'js/ai.js', 'css/app.css', 'fonts/be-vietnam-pro-vietnamese-400-normal.woff2', 'fonts/be-vietnam-pro-latin-400-normal.woff2', 'fonts/be-vietnam-pro-vietnamese-600-normal.woff2', 'fonts/be-vietnam-pro-latin-600-normal.woff2', 'fonts/be-vietnam-pro-vietnamese-700-normal.woff2', 'fonts/be-vietnam-pro-latin-700-normal.woff2', 'fonts/patrick-hand-vietnamese-400-normal.woff2', 'fonts/tinos-latin-400-normal.woff2', 'fonts/tinos-vietnamese-400-normal.woff2', 'fonts/tinos-latin-400-italic.woff2', 'fonts/patrick-hand-latin-400-normal.woff2', 'chinh-sach.html', 'data/bai/index.json', 'data/content.js', 'data/site-data.json', 'data/news.json', 'manifest.webmanifest', 'icon-192.png', 'icon.svg'];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null)))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/api/') || url.pathname.includes('/uploads/')) return;
  const networkFirst = req.mode === 'navigate' || /\.(json|html)$/.test(url.pathname) || url.pathname.endsWith('/');
  if (networkFirst) {
    e.respondWith(fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: /\/fonts\//.test(url.pathname) }).then((m) => {
    const net = fetch(req).then((r) => { if (r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); } return r; }).catch(() => m);
    return m || net;
  }));
});
/* Bấm vào thông báo của máy thì mở đúng việc đó */
self.addEventListener('notificationclick', (e) => { e.notification.close(); const di = String((e.notification.data || {}).di || ''); e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((ds) => { const c = ds[0]; if (!c) return self.clients.openWindow('./' + di); return c.focus().then(() => c.navigate ? c.navigate('./' + di) : null); })); });
