/* Phần nối giữa trang Bảng Xanh và điện thoại (chỉ có trong ứng dụng Android, iOS).
   Bài học có sẵn trong máy; khi có mạng, ứng dụng hỏi trang chính xem có bản mới hơn thì tải về và giữ lại. */
(function () {
  'use strict';
  var CFG = window.BX_CONFIG || {}, SITE = String(CFG.siteUrl || 'https://bangxanh.github.io/'), KHO = 'bangxanh-bai-moi';
  CFG.noSW = true;
  var cap = function () { return (window.Capacitor && window.Capacitor.Plugins) || {}; };
  function cho(p, ms) { return new Promise(function (ok, loi) { var t = setTimeout(function () { loi(new Error('Quá thời gian')); }, ms); p.then(function (v) { clearTimeout(t); ok(v); }, function (e) { clearTimeout(t); loi(e); }); }); }
  function trongMay(path) { return fetch(path).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  function kho() { return window.caches ? caches.open(KHO).catch(function () { return null; }) : Promise.resolve(null); }
  function daTai(path) { return kho().then(function (c) { return c ? c.match(SITE + path) : null; }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }); }
  function tuMang(path, ms) {
    if (navigator.onLine === false) return Promise.reject(new Error('Mất mạng'));
    return cho(fetch(SITE + path + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store', credentials: 'omit' }), ms || 6000).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var ban = r.clone(); kho().then(function (c) { if (c) c.put(SITE + path, ban); }).catch(function () { /* bộ nhớ đầy */ });
      return r.json();
    });
  }
  var ban = null;
  /* 'cu': dùng bài trong máy, 'moi': trang chính có bài mới hơn */
  function coBaiMoi() {
    if (!ban) ban = Promise.all([trongMay('data/version.json'), tuMang('data/version.json', 4000).catch(function () { return daTai('data/version.json'); })]).then(function (v) { return v[1] && v[1].lessons !== v[0].lessons ? v[1].lessons : ''; }).catch(function () { return ''; });
    return ban;
  }
  async function json(path) {
    if (/^data\/(news|version|site-data)\.json$/.test(path)) { try { return await tuMang(path, 4000); } catch (e) { return (await daTai(path)) || trongMay(path); } }
    var moi = /^data\/bai\//.test(path) ? await coBaiMoi() : '';
    if (!moi) return trongMay(path);
    try { return await tuMang(path, 9000); } catch (e) { return (await daTai(path)) || trongMay(path); }
  }
  window.BXApp = { native: true, json: json, siteUrl: SITE };

  /* Hình của bài mới chưa có trong máy: lấy từ trang chính */
  document.addEventListener('error', function (e) {
    var im = e.target; if (!im || im.tagName !== 'IMG' || im.dataset.lai) return;
    var s = im.getAttribute('src') || ''; if (/^hinh\//.test(s)) { im.dataset.lai = '1'; im.src = SITE + s; }
  }, true);

  document.addEventListener('DOMContentLoaded', function () {
    var App = window.App, U = window.UI; document.documentElement.classList.add('trong-app');
    App.native = true;
    /* Trang có sẵn trong ứng dụng thì mở ngay tại chỗ, còn lại mở bằng trình duyệt */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
      var h = a.getAttribute('href');
      if (/^chinh-sach(\.html)?$/.test(h)) {
        e.preventDefault();
        fetch('chinh-sach.html').then(function (r) { return r.text(); }).then(function (t) { var m = new DOMParser().parseFromString(t, 'text/html').querySelector('main'); U.openModal({ title: 'Chính sách dữ liệu', wide: true, body: '<div class="bai-viet">' + m.innerHTML.replace(/<h1>.*?<\/h1>/, '') + '</div>' }); });
      } else if (/^(hoc\/|gioi-thieu|cai-dat|to-roi|chinh-sach|tao-de|tron-de|tro-choi)/.test(h) && !e.defaultPrevented) { e.preventDefault(); window.open(SITE + h, '_blank'); }
    });
    /* Chia sẻ, lưu tệp, in: dùng chức năng của máy */
    var S = function () { return cap().Share; }, F = function () { return cap().Filesystem; };
    App.chiaSe = async function (o) { try { await S().share({ title: o.title, text: o.text, url: o.url || SITE, dialogTitle: 'Gửi cho bạn' }); } catch (e) { if (!/cancel/i.test(String(e && e.message))) U.copyText((o.text ? o.text + '\n' : '') + (o.url || SITE)); } };
    async function guiTep(ten, data, laChu) { var r = await F().writeFile({ path: ten, data: data, directory: 'CACHE', encoding: laChu ? 'utf8' : undefined }); await S().share({ title: ten, files: [r.uri], dialogTitle: 'Lưu hoặc gửi tệp' }); }
    U.download = function (ten, chu) { guiTep(ten, chu, true).catch(function (e) { if (!/cancel/i.test(String(e && e.message))) U.toast('Không lưu được tệp trên máy này.', 'bad'); }); };
    window.BXApp.guiAnh = function (ten, dataUrl) { return guiTep(ten, String(dataUrl).split(',')[1], false).catch(function (e) { if (!/cancel/i.test(String(e && e.message))) throw e; }); };
    window.print = function () { window.open(SITE + location.hash, '_blank'); U.toast('Mở trang trên trình duyệt để in hoặc lưu PDF.', 'ok'); };
    /* Nút Quay lại của Android: đóng hộp thoại, rồi lùi trang, ở trang chủ thì thu nhỏ ứng dụng */
    if (cap().App) cap().App.addListener('backButton', function (x) {
      var m = document.querySelector('.modal-back .icon-btn[aria-label="Đóng"], .modal-back [data-close]'); if (m) { m.click(); return; }
      if (document.querySelector('.modal-back')) return;
      if (document.body.classList.contains('nav-open')) { document.body.classList.remove('nav-open'); return; }
      if (x.canGoBack && (location.hash || '#home') !== '#home') history.back(); else cap().App.minimizeApp();
    });
    if (cap().App) cap().App.addListener('resume', function () { ban = null; if (App.store && App.store.dongBo) App.store.dongBo().catch(function () { /* thử lại sau */ }); });
  });
})();
