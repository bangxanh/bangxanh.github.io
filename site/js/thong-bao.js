/* Bảng Xanh – Chuông thông báo cạnh ảnh đại diện.
   Học sinh: việc mới được giao, đổi hạn nộp, lời mời vào lớp, phòng học đang mở, việc sắp hết hạn.
   Thầy cô: em nào vừa nộp bài, xong nhiệm vụ, vừa vào lớp. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, $ = U.$, $$ = U.$$, esc = U.esc, icon = U.icon, G = App.GB, T = { n: 0, at: 0, luc: 0, ds: null }, hen = null;
  function bat() { return !!(App.store && App.store.mode === 'cloud' && App.user && !App.isGuest()); }
  function goi(m, p, b) { return App.store.goi(m, p, b); }
  function truoc(ms) { var d = Math.max(0, Date.now() - ms), p = Math.floor(d / 60000); return p < 1 ? 'vừa xong' : p < 60 ? p + ' phút trước' : p < 1440 ? Math.floor(p / 60) + ' giờ trước' : p < 10080 ? Math.floor(p / 1440) + ' ngày trước' : G.luc(ms); }
  App.nutChuong = function () { return bat() ? '<button class="chuong" id="chuong" aria-label="Thông báo" aria-expanded="false">' + icon('bell') + '<b hidden></b></button>' : ''; };
  function ve() {
    var c = $('#chuong'); if (c) { var s = $('b', c); s.hidden = !T.n; s.textContent = T.n > 99 ? '99+' : T.n; c.setAttribute('aria-label', T.n ? T.n + ' thông báo mới' : 'Thông báo'); }
    document.title = document.title.replace(/^\(\d+\+?\) /, ''); if (T.n) document.title = '(' + (T.n > 99 ? '99+' : T.n) + ') ' + document.title;
  }
  App.veChuong = ve;

  /* ---------- Hỏi máy chủ có gì mới ---------- */
  var dang = false;
  async function dem(ep) {
    if (!bat() || dang || (!ep && Date.now() - T.luc < 25000)) return; dang = true; T.luc = Date.now();
    try { var u = App.user.id, j = await goi('GET', '/v1/bao/dem'); if (!App.user || App.user.id !== u) return; var moi = T.u === u && j.n && j.at > T.at; T.n = j.n; if (T.u !== u) { T.u = u; T.ds = null; } T.at = Math.max(T.u === u ? T.at : 0, j.at); ve(); if (moi) { App._giao = null; if (!App.user.gv) App._lopToi = null; bao(); } } catch (e) { /* mất mạng: lần sau hỏi lại */ } finally { dang = false; }
  }
  App.demBao = dem;
  async function bao() {
    try { await tai(); var x = nhom(T.ds.filter(function (d) { return !d.doc; }))[0]; if (!x) return; var c = chu(x); if (document.hidden) { baoMay(c); return; }
      var el = document.createElement('a'); el.className = 'tb-moi'; el.href = c.di; el.setAttribute('role', 'status'); el.innerHTML = '<span class="tb-ic">' + icon(c.ic) + '</span><span>' + c.chu + (c.nho ? '<small>' + c.nho + '</small>' : '') + '</span>'; document.body.appendChild(el);
      var tat = function () { el.classList.add('out'); setTimeout(function () { el.remove(); }, 300); }; el.onclick = function () { doc([x]); tat(); }; setTimeout(tat, 9000);
      if ($('.lh-dau') && !App.vung && !document.querySelector('.modal-back')) App.rerender();
    } catch (e) { /* bỏ qua */ }
  }
  /* Báo của máy khi thẻ đang ẩn, chỉ khi người dùng đã cho phép */
  function baoMay(c) { if (!('Notification' in window) || Notification.permission !== 'granted' || !navigator.serviceWorker) return; navigator.serviceWorker.ready.then(function (r) { return r.showNotification('Bảng Xanh', { body: U.plainText ? U.plainText(c.chu) : c.chu.replace(/<[^>]+>/g, ''), icon: 'icon-192.png', tag: 'bx-bao', data: { di: c.di } }); }).catch(function () { /* máy không hỗ trợ */ }); }
  async function tai() { T.ds = (await goi('GET', '/v1/bao')).ds; return T.ds; }
  async function doc(ds) { var ids = [].concat.apply([], ds.map(function (x) { return x.ids; })); T.n = Math.max(0, T.n - ds.reduce(function (a, x) { return a + x.moi; }, 0)); ve(); try { await goi('POST', '/v1/bao', { doc: ids }); } catch (e) { /* lần sau */ } }

  /* Gộp các lượt nộp của cùng một bài thành một dòng */
  function nhom(ds) {
    var ra = [], M = {};
    ds.forEach(function (d) { var k = d.loai === 'nop' ? 'n' + d.ref : d.loai === 'vao' ? 'v' + d.lop : d.id, x = M[k]; if (!x) { x = M[k] = { loai: d.loai, d: d, ds: [], ids: [], moi: 0, at: d.at }; ra.push(x); } x.ds.push(d); x.ids.push(d.id); if (!d.doc) x.moi++; }); return ra;
  }
  function chu(x) {
    var d = x.d, l = esc(G.tenLop(d.lopTen)), mot = x.ds.length === 1, coD = function (y) { return y.so && y.so.d !== null && y.so.d !== undefined; }, ai = x.ds.slice(0, 3).map(function (y) { return '<b>' + esc(y.ai || '') + '</b>' + (!mot && coD(y) ? ' (' + U.num(y.so.d, 1) + ')' : ''); }).join(', ') + (x.ds.length > 3 ? ' và ' + (x.ds.length - 3) + ' em khác' : ''), viec = d.kieu === 'nv' ? 'nhiệm vụ' : d.kieu === 'bai' ? 'bài học' : 'bài';
    if (d.loai === 'nop') return { ic: 'check', di: '#lophoc/' + d.lop + '/bai/' + d.ref, chu: ai + (d.kieu === 'de' ? ' đã nộp ' : ' đã xong ') + '<b>' + esc(d.ten) + '</b>' + (mot && coD(d) ? ', được <b>' + U.num(d.so.d, 1) + '</b> điểm' : ''), nho: l + (d.dem ? ', ' + d.dem[0] + '/' + d.dem[1] + ' em đã xong' : '') + (x.ds.some(function (y) { return y.so && y.so.t; }) ? ', có bài nộp trễ' : ''), pt: d.dem && d.dem[1] ? d.dem[0] / d.dem[1] : null };
    if (d.loai === 'vao') return { ic: 'users', di: '#lophoc/' + d.lop, chu: ai + ' vừa vào <b>' + l + '</b>', nho: '' };
    if (d.loai === 'moi') return { ic: 'users', di: '#lophoc', chu: '<b>' + esc(d.gv) + '</b> mời em vào <b>' + l + '</b>', nho: 'Bấm để xem lời mời' };
    if (d.loai === 'phong') return { ic: 'play', di: '#lophoc/' + d.lop + '/phong/' + d.ref, chu: '<b>' + esc(d.gv) + '</b> mở phòng <b>' + esc(d.so && d.so.ten || '') + '</b>', nho: l + (d.het ? ', đã kết thúc' : ', vào ngay kẻo lỡ') };
    if (d.loai === 'sua') return { ic: 'clock', di: '#lophoc/' + d.lop + '/viec/' + d.ref, chu: '<b>' + esc(d.gv) + '</b> đổi hạn <b>' + esc(d.ten) + '</b>', nho: l + ', ' + (d.han ? 'hạn mới ' + G.luc(d.han) : 'không còn hạn nộp') };
    return { ic: G.bieuTuong({ loai: d.kieu }), di: '#lophoc/' + d.lop + '/viec/' + d.ref, chu: '<b>' + esc(d.gv) + '</b> giao ' + viec + ' <b>' + esc(d.ten) + '</b>', nho: l + (d.han ? ', ' + G.nho(G.conLai(d.han)) : ', không hạn') };
  }
  function dong(x) { var c = chu(x); return '<li class="' + (x.moi ? 'moi' : '') + '"><a href="' + esc(c.di) + '" data-ids="' + esc(x.ids.join('|')) + '"><span class="tb-ic l-' + x.loai + '">' + icon(c.ic) + '</span><span class="tb-chu"><span>' + c.chu + '</span>' + (c.pt === null || c.pt === undefined ? '' : '<span class="bar"><i style="width:' + Math.round(c.pt * 100) + '%"></i></span>') + '<small>' + [c.nho, truoc(x.at)].filter(Boolean).join(', ') + '</small></span></a></li>'; }

  /* ---------- Hộp thông báo ---------- */
  function dongHop() { var h = $('#tb-hop'); if (h) h.remove(); var c = $('#chuong'); if (c) c.setAttribute('aria-expanded', 'false'); document.removeEventListener('click', ngoai, true); document.removeEventListener('keydown', esc_); }
  function ngoai(e) { if (!e.target.closest('#tb-hop,#chuong')) dongHop(); }
  function esc_(e) { if (e.key === 'Escape') { dongHop(); var c = $('#chuong'); if (c) c.focus(); } }
  async function moHop() {
    if ($('#tb-hop')) { dongHop(); return; }
    $$('.tb-moi').forEach(function (x) { x.remove(); }); var h = document.createElement('section'); h.id = 'tb-hop'; h.className = 'tb-hop'; h.setAttribute('aria-label', 'Thông báo'); h.innerHTML = '<header><h2>Thông báo</h2></header><div class="tb-than"><div class="loading small">Đang tải…</div></div>'; document.body.appendChild(h); $('#chuong').setAttribute('aria-expanded', 'true');
    setTimeout(function () { document.addEventListener('click', ngoai, true); document.addEventListener('keydown', esc_); }, 0);
    var gap = []; try { await tai(); if (!App.user.gv) gap = (await App.baiGiao()).filter(function (b) { return !G.xong(b) && b.han && b.han > Date.now() && b.han - Date.now() < 86400000; }); } catch (e) { if (h.isConnected) $('.tb-than', h).innerHTML = '<p class="tb-trong">' + esc(e.userMessage || 'Chưa tải được thông báo.') + '</p>'; return; }
    if (!h.isConnected) return; var ds = nhom(T.ds), xin = 'Notification' in window && Notification.permission === 'default' && navigator.serviceWorker;
    $('.tb-than', h).innerHTML = (gap.length ? '<h3>Sắp hết hạn</h3><ul>' + gap.map(function (b) { return '<li class="gap"><a href="#lophoc/' + esc(b.lopId) + '/viec/' + esc(b.id) + '"><span class="tb-ic l-gap">' + icon('clock') + '</span><span class="tb-chu"><span><b>' + esc(b.ten) + '</b></span><small>' + G.conLai(b.han) + '</small></span></a></li>'; }).join('') + '</ul>' : '') +
      (ds.length ? (gap.length ? '<h3>Gần đây</h3>' : '') + '<ul>' + ds.map(dong).join('') + '</ul>' : gap.length ? '' : '<p class="tb-trong">' + (App.user.gv ? 'Chưa có thông báo. Khi học sinh nộp bài hoặc xong nhiệm vụ, thầy cô thấy ở đây.' : 'Chưa có thông báo. Khi thầy cô giao bài, em thấy ở đây.') + '</p>');
    if (xin) { h.insertAdjacentHTML('beforeend', '<footer><button class="btn sm ghost" id="tb-xin">' + icon('bell') + 'Báo cả khi tôi đang mở thẻ khác</button></footer>'); $('#tb-xin').onclick = async function () { var p = await Notification.requestPermission(); this.parentNode.remove(); U.toast(p === 'granted' ? 'Đã bật. Trang còn mở thì máy vẫn báo.' : 'Trình duyệt chưa cho phép báo.', p === 'granted' ? 'ok' : 'warn'); }; }
    $$('a', h).forEach(function (a) { a.addEventListener('click', function () { dongHop(); if (location.hash === a.getAttribute('href')) App.rerender(); }); });
    if (T.n) { T.n = 0; ve(); goi('POST', '/v1/bao', {}).then(function () { T.ds.forEach(function (d) { d.doc = true; }); }).catch(function () { /* lần sau */ }); }
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#chuong')) moHop(); });
  window.addEventListener('hashchange', function () { dongHop(); $$('.tb-moi').forEach(function (x) { x.remove(); }); setTimeout(ve, 300); dem(); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) dem(); });
  hen = setInterval(function () { if (!document.hidden) dem(); else if (Date.now() - T.luc > 170000 && 'Notification' in window && Notification.permission === 'granted') dem(); }, 60000);
})();
