/* Kiểm thử độc lập kho câu tự sinh các môn ngoài Toán: node scripts/thu-sinh-mon.js [số hạt mỗi mẫu]
   Không dùng lại hàm sinh để chấm: tính lại phép tính ghi trong lời giải, tính lại đáp số từ lời đề, cân bằng nguyên tử,
   số oxi hóa, và soi từng bảng dữ kiện để phương án sai không bao giờ là phương án đúng. */
'use strict';
var fs = require('fs'), path = require('path'), S = require('../site/js/sinh-mon.js');
['sinh-mon-2', 'sinh-bang', 'sinh-xh', 'sinh-xh-2', 'sinh-kh-2', 'sinh-van', 'sinh-anh'].forEach(function (f) { require('../site/js/' + f + '.js'); });
var B = S.B, N = Number(process.argv[2]) || 60, loi = 0, dem = {}, inra = {};
function sai(loai, id, chu) { loi++; inra[loai + id] = (inra[loai + id] || 0) + 1; if (inra[loai + id] <= 2) console.log('SAI [' + loai + '] ' + id + ': ' + chu); }
function them(k, n) { dem[k] = (dem[k] || 0) + (n || 1); }

/* ---------- Đọc số kiểu Việt Nam, tính biểu thức số ---------- */
function gon(s) {
  return s.replace(/½/g, '0,5').replace(/(\d)√/g, '$1 · √').replace(/√\(([^()]*)\)/g, '(($1)^)').replace(/√([\d,]+)/g, '($1^)').replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/(\d)\s*:\s*(?=[\d(])/g, '$1/').replace(/(\d) (?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, function (m) { return '**(' + m.replace(/./g, function (c) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) >= 0 ? '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c) : '-'; }) + ')'; }).replace(/\)\s*:\s*/g, ')/').replace(/\^/g, '**0.5').replace(/(\d)\s*:\s*(?=\()/g, '$1/');
}
function tinhBt(s) { s = s.trim(); if (!/^[\d.+\-*/() ]+$/.test(s) || !/\d/.test(s)) return NaN; try { return Function('return (' + s.replace(/-\(/g, '-1*(').replace(/^-([\d.]+)\*\*/, '-1*$1**') + ')')(); } catch (e) { return NaN; } }
function soiPhepTinh(id, e, q) {
  var t = gon(e).replace(/%/g, '%'), re = /((?:[\d.+\-*/() ]|%)+)([=≈])(\s*)(-?[\d.]+)(\s?%)?(?!\d)/g, m;
  while ((m = re.exec(t))) {
    var ve = m[1], ph = Number(m[4].replace(/\.$/, '')), tr = t.charAt(m.index - 1), saus = t.slice(m.index + m[0].length); re.lastIndex = m.index + m[1].length + m[2].length + m[3].length;
    if (/^\s*[*/+(]|^\s*-\s*[\d(]/.test(saus)) continue;
    if (/[A-Za-zÀ-ỹ_°Ω]/.test(tr) && /^\s*[*/+-]/.test(ve)) continue;
    ve = ve.replace(/([\d.]+)\s*%/g, '($1/100)').replace(/^[\s)*/+]+/, '').replace(/^-\s+/, ''); if (!/[+*/]|\d\s*-/.test(ve)) continue; while ((ve.match(/\(/g) || []).length > (ve.match(/\)/g) || []).length && /^\(/.test(ve)) ve = ve.slice(1);
    var v = tinhBt(ve); if (!isFinite(v)) continue; them('phép tính trong lời giải');
    var le = (m[4].replace(/\.$/, '').split('.')[1] || '').length, sst = m[2] === '≈' ? Math.pow(10, -le) * 0.51 : Math.max(1e-6, Math.pow(10, -le) * (le >= 2 ? 0.51 : 1e-6)), ok = Math.abs(v - ph) <= sst + Math.abs(v) * 1e-9 || m[5] && Math.abs(v * 100 - ph) <= sst || Math.abs(v / 100 - ph) < 1e-9 && /%/.test(m[1]);
    if (!ok) sai('phép tính', id, ve + ' = ' + v + ' chứ không phải ' + ph + ' | ' + q.slice(0, 160) + ' | ' + e.slice(0, 260));
  }
}
function soTu(s) { var m = gon(s).match(/-?\d+(?:\.\d+)?/); return m ? Number(m[0]) : NaN; }

/* ---------- 1. Khung câu ---------- */
var ids = Object.keys(S.MAU).filter(function (k) { return S.MAU[k].bai.split('-')[1] !== 'toan'; }), vt = [0, 0, 0, 0];
ids.forEach(function (id) {
  var khac = {}, n = 0;
  for (var h = 1; h <= N; h++) {
    var q = S.dung(id, h * 7 + 1); if (!q) { sai('rỗng', id, 'không dựng được câu, hạt ' + (h * 7 + 1)); continue; } n++; them('câu');
    var tat = [q.q, q.e].concat(q.o, q.t === 'sa' ? q.a : []); if (tat.some(function (x) { return typeof x !== 'string' || !x.trim() || /undefined|NaN|Infinity|null|\[object/.test(x); })) sai('chữ hỏng', id, JSON.stringify(q).slice(0, 300));
    if (q.t === 'mc') { if (q.o.length !== 4 || new Set(q.o.map(function (o) { return o.trim().toLowerCase() === o.trim() ? o.trim() : o.trim(); })).size !== 4) sai('phương án', id, q.o.join(' ; ')); if (!(q.a >= 0 && q.a < 4)) sai('đáp án', id, q.a); vt[q.a]++; }
    if (q.t === 'tf' && (q.o.length !== 4 || new Set(q.o).size !== 4 || q.a.length !== 4)) sai('đúng sai', id, JSON.stringify(q.o));
    if (S.dung(id, h * 7 + 1).q !== q.q) sai('không lặp lại được', id, q.q);
    soiPhepTinh(id, q.e, q.q); khac[q.q + q.o.slice().sort().join()] = 1;
    /* câu số: đáp số phải có mặt trong lời giải; không phương án sai nào bằng đáp số */
    if (q.t === 'sa' && /^[−\d]/.test(q.a[0])) { var a = soTu(q.a[0]), co = (gon(q.e).match(/-?\d+(?:\.\d+)?/g) || []).some(function (x) { return Math.abs(Math.abs(Number(x)) - Math.abs(a)) < 1e-9; }); if (!co && !/^Đó là|^Không có/.test(q.e)) sai('thiếu đáp số trong lời giải', id, q.a[0] + ' | ' + q.e); them('đáp số đối chiếu lời giải'); }
    if (q.t === 'mc' && /^[−\d]/.test(q.o[q.a]) && q.o.every(function (o) { return /^[−\d][\d ,]*( \D+)?$/.test(o); })) { var d = soTu(q.o[q.a]); q.o.forEach(function (o, i) { if (i !== q.a && Math.abs(soTu(o) - d) < 1e-9 && o.replace(/[\d ,−]/g, '') === q.o[q.a].replace(/[\d ,−]/g, '')) sai('trùng trị số', id, q.o.join(' ; ')); }); }
  }
});

/* ---------- 2. Bảng cặp: phương án sai không được là cặp đúng; bảng không tự mâu thuẫn ---------- */
/* Tìm mục của bảng có mặt trong câu, ưu tiên mục dài, đúng chữ hoa chữ thường, đứng thành từ riêng */
function tim(T, i, s) { var kho = T.slice().sort(function (a, b) { return b[i].length - a[i].length; }), chu = /[\p{L}\d]/u; function co(s, x) { var p = -1; while ((p = s.indexOf(x, p + 1)) >= 0) if (!(p && chu.test(s.charAt(p - 1)) && chu.test(x.charAt(0))) && !(chu.test(s.charAt(p + x.length)) && chu.test(x.slice(-1)))) return true; return false; } return kho.filter(function (c) { return co(s, c[i]); })[0] || kho.filter(function (c) { return co(s.toLowerCase(), c[i].toLowerCase()); })[0]; }
Object.keys(B.CAP).forEach(function (k) {
  var T = B.CAP[k], co = {}; T.forEach(function (c) { if (co[c[0] + '|' + c[1]]) sai('cặp lặp', k, c.join(' – ')); co[c[0] + '|' + c[1]] = 1; });
  ['x', 'n'].forEach(function (l) {
    if (!S.MAU[k + l]) return; for (var h = 1; h <= N; h++) {
      var q = S.dung(k + l, h), i = l === 'x' ? 0 : 1, hoi = tim(T, i, q.q); if (!hoi) continue; them('câu cặp đối chiếu bảng');
      var hop = function (o) { return T.some(function (c) { return c[i] === hoi[i] && c[1 - i] === o; }); };
      if (!hop(q.o[q.a])) sai('cặp: đáp án không có trong bảng', k + l, q.q + ' → ' + q.o[q.a]); q.o.forEach(function (o, j) { if (j !== q.a && hop(o)) sai('cặp: hai đáp án đúng', k + l, q.q + ' → ' + o); });
    }
  });
});

/* ---------- 3. Bảng phân nhóm ---------- */
Object.keys(B.NHOM).forEach(function (k) {
  var T = B.NHOM[k], thuoc = {}; T.forEach(function (n) { if (new Set(n[1]).size !== n[1].length) sai('nhóm: mục lặp', k, n[0]); n[1].forEach(function (x) { (thuoc[x] = thuoc[x] || []).push(n[0]); }); });
  if (S.MAU[k + 'x']) for (var h = 1; h <= N; h++) { var q = S.dung(k + 'x', h), g = thuoc[q.o[q.a]]; if (!g) { sai('nhóm: đáp án lạ', k, q.o[q.a]); continue; } them('câu nhóm đối chiếu bảng'); var ten = g.filter(function (t) { return q.o.every(function (o, j) { return j === q.a || (thuoc[o] || []).indexOf(t) < 0; }); }); if (!ten.length) sai('nhóm: hai đáp án đúng', k, q.q + ' ' + q.o.join(' ; ')); }
  if (S.MAU[k + 's']) for (h = 1; h <= N; h++) { /* danh sách nằm sau dấu hai chấm: đọc lần lượt từng mục có trong bảng */
    q = S.dung(k + 's', h); var c0 = q.q.indexOf(': '), duoi = q.q.slice(c0 + 2), ds = [], tenMuc = Object.keys(thuoc).sort(function (a, b) { return b.length - a.length; });
    for (;;) { var m = tenMuc.filter(function (x) { return duoi.indexOf(x) === 0; })[0]; if (!m) break; ds.push(m); duoi = duoi.slice(m.length).replace(/^[,;] /, ''); }
    var ngoai = q.q.slice(0, c0) + ' ' + duoi, hoi = T.map(function (n) { return n[0]; }).filter(function (t) { return ngoai.indexOf(t) >= 0; }).sort(function (a, b) { return b.length - a.length; })[0];
    if (!hoi || ds.length < 4) { sai('nhóm: không đọc được câu đếm', k, q.q); continue; }
    var n = ds.filter(function (x) { return thuoc[x].indexOf(hoi) >= 0; }).length; them('câu đếm tính lại'); if (String(n) !== q.a[0]) sai('nhóm: đếm sai', k, q.q + ' → ' + q.a[0] + ', đếm lại ' + n);
  }
});

/* ---------- 4. Câu đúng sai của bảng: tính lại từng ý ---------- */
Object.keys(B.CAP).forEach(function (k) {
  if (!S.MAU[k + 't']) return; var T = B.CAP[k];
  for (var h = 1; h <= N; h++) { var q = S.dung(k + 't', h); q.o.forEach(function (o, i) { var A = tim(T, 0, o); if (!A) return; var vt0 = o.toLowerCase().indexOf(A[0].toLowerCase()), con = o.slice(0, vt0) + '¤' + o.slice(vt0 + A[0].length), Bv = tim(T, 1, con); if (!Bv) return; them('ý đúng sai tính lại'); var d = T.some(function (c) { return c[0] === A[0] && c[1] === Bv[1]; }); if (d !== q.a[i]) sai('ý đúng sai', k + 't', o + ' ghi ' + q.a[i]); }); }
});

/* ---------- 5. Hóa học: cân bằng nguyên tử, số oxi hóa ---------- */
function dem1(ct) { var m = {}, st = [m]; ct.replace(/([A-Z][a-z]?)(\d*)|(\()|(\))(\d*)/g, function (_, e, n, mo, dg, k) { if (e) st[st.length - 1][e] = (st[st.length - 1][e] || 0) + (Number(n) || 1); else if (mo) st.push({}); else if (dg) { var x = st.pop(); Object.keys(x).forEach(function (z) { st[st.length - 1][z] = (st[st.length - 1][z] || 0) + x[z] * (Number(k) || 1); }); } return ''; }); return m; }
(B.PT || []).forEach(function (p) { var t = p[0].split(' + '), s = p[1].split(' + '), h = p[2].split(' ').map(Number), c = {}; t.forEach(function (x, i) { var m = dem1(x); Object.keys(m).forEach(function (z) { c[z] = (c[z] || 0) + m[z] * h[i]; }); }); s.forEach(function (x, i) { var m = dem1(x); Object.keys(m).forEach(function (z) { c[z] = (c[z] || 0) - m[z] * h[t.length + i]; }); }); them('phương trình cân bằng lại'); if (h.length !== t.length + s.length || Object.keys(c).some(function (z) { return c[z]; })) sai('cân bằng', p[0], JSON.stringify(c)); if (h.reduce(function (a, b) { while (b) { var r = a % b; a = b; b = r; } return a; }) !== 1) sai('hệ số chưa tối giản', p[0], p[2]); });
(B.OXH || []).forEach(function (x) { var goc = /SO4/.test(x[0]) && x[1] !== 'S', m = dem1(x[0].replace(goc ? /\(?SO4\)?/ : /^$/, '')), kl = { Na: 1, K: 1, Li: 1, Ag: 1, H: 1, O: -2, Mg: 2, Ca: 2, Ba: 2, Zn: 2, Al: 3, F: -1 }, t = goc ? -2 * (Number((x[0].match(/\(SO4\)(\d)/) || [])[1]) || 1) : 0; Object.keys(m).forEach(function (e) { if (e !== x[1]) { if (kl[e] === undefined) { if (e === 'Cl' && x[1] !== 'Cl') t += -m[e]; else if (e === 'S') t += -2 * m[e]; else t = NaN; } else t += kl[e] * m[e]; } }); them('số oxi hóa tính lại'); if (Math.abs(t + x[2] * m[x[1]]) > 1e-9) sai('số oxi hóa', x[0], x[1] + ' ghi ' + x[2]); });

/* ---------- 6. Lịch sử: thế kỉ, thứ tự năm; Địa lí, GDCD: tính lại từ lời đề ---------- */
function moi(id, f) { if (!S.MAU[id]) return sai('mất mẫu', id, ''); for (var h = 1; h <= N * 3; h++) { var q = S.dung(id, h), so = (gon(q.q).match(/-?\d+(?:\.\d+)?/g) || []).map(Number), v = f(q.q, so, q); if (v === undefined) continue; them('đáp số tính lại từ lời đề'); if (Math.abs(v - soTu(q.a[0])) > 1e-6 + Math.abs(v) * 1e-9) sai('tính lại', id, q.q + ' → ' + q.a[0] + ', tính lại ' + v); } }
moi('x6b', function (_, n) { return Math.floor((n[0] - 1) / 100) + 1; });
moi('x6c', function (q, n) { return /thế kỉ/.test(q) ? undefined : n[1] - n[0]; });
moi('x6e', function (q, n) { return /thực địa bằng/.test(q) ? n[1] * n[2] / 1e5 : n[0] * 1e5 / n[2]; });
moi('x6f', function (q) { var m = q.match(/GMT([+−]\d+)?/g).map(function (x) { return Number(x.slice(3).replace('−', '-') || 0); }); return Number(q.match(/Lúc (\d+)/)[1]) + m[1] - m[0]; });
moi('x6g', function (q, n) { return /chân núi/.test(q) ? Math.round((n[0] - n[3] / 100 * 0.6) * 10) / 10 : (n[4] + n[5] + n[6] + n[7]) / 4; });
moi('x9c', function (q, n) { return /tỉ suất/.test(q) ? (n[0] - n[1]) / 10 : /diện tích/.test(q) ? n[2] * 1000 / n[0] : n[1] / n[0] * 100; });
moi('xab', function (q, n) { return /trồng/.test(q) ? n[1] / n[0] * 10 : /xuất khẩu/.test(q) ? n[0] - n[1] : /luân chuyển/.test(q) ? n[1] / n[0] : n[1] / n[0] * 100; });
moi('x8d', function (q, n) { return /nóng nhất/.test(q) ? Math.round((n[1] - n[0]) * 10) / 10 : n[0] - n[1]; });
moi('xg1', function (q, n) { return /Minh/.test(q) ? n[1] / n[0] : n[0] - (n[2] + n[3]) * n[1]; });
moi('xg2', function (_, n) { return n[0] * (100 - n[1]) / 100; });
moi('xg3', function (q, n) { return /thuế suất/.test(q) ? n[0] * (100 + n[1]) / 100 : /tiết kiệm \d/.test(q) ? Math.round(n[0] * n[1] / 100 * n[2] / 12 * 1e4) / 1e4 : /doanh thu/.test(q) ? n[0] - n[1] : Math.round(n[0] * (/thiết yếu bằng/.test(q) ? .5 : /cá nhân bằng/.test(q) ? .3 : .2) * 1000) / 1000; });
moi('xg4', function (q, n) { return /thất nghiệp/.test(q) ? Math.round(n[1] / n[0] * 1000) / 10 : Math.round((n[1] - n[0]) / n[0] * 1e4) / 100; });
Object.keys(S.MAU).filter(function (k) { return /^x[5-9abc][abc]k$/.test(k); }).forEach(function (k) { for (var h = 1; h <= N; h++) { var q = S.dung(k, h), n = q.o.map(function (o) { return Number(q.e.split(o + ' (')[1].split(')')[0]); }), d = /sớm/.test(q.q) ? Math.min.apply(0, n) : Math.max.apply(0, n); them('câu thứ tự năm'); if (n[q.a] !== d || n.filter(function (x) { return x === d; }).length > 1) sai('thứ tự năm', k, q.q + q.o.join(' ; ')); } });
/* Cùng một sự kiện thì ở mọi lớp phải cùng một năm */
var nam = {}; Object.keys(B.CAP).filter(function (k) { return /^x[5-9abc][abc]$/.test(k); }).forEach(function (k) { B.CAP[k].forEach(function (c) { if (/^\d+$/.test(c[1])) { if (nam[c[0]] && nam[c[0]] !== c[1]) sai('năm không khớp', k, c[0] + ': ' + nam[c[0]] + ' và ' + c[1]); nam[c[0]] = c[1]; } }); });

/* ---------- 7. Tiếng Việt: vần, âm đầu; thơ ---------- */
Object.keys(B.VAN).forEach(function (b) { Object.keys(B.VAN[b]).forEach(function (v) { B.VAN[b][v].forEach(function (w) { them('từ kiểm vần'); if (!B.coVan(w, v)) sai('vần', b, v + ' ' + w); }); }); });
moi('w6g', function (q, n) { return /cặp câu\./.test(q) ? 14 * n[0] : n[0] / 7; });
moi('w8g', function (q, n) { return (/^Một/.test(q) ? 1 : n[0]) * (/thất/.test(q) ? 7 : 5) * (/bát cú/.test(q) ? 8 : 4); });
Object.keys(B.DIEN).concat(Object.keys(B.DIENA)).forEach(function (k) { (B.DIEN[k] || B.DIENA[k]).forEach(function (c) { them('câu điền soát khung'); if (!Array.isArray(c[2]) || c[2].length < 3 || c[2].indexOf(c[1]) >= 0 || new Set(c[2]).size !== c[2].length) sai('câu điền', k, c[0]); if (k !== 'w4g' && !/……|______/.test(c[0])) sai('câu điền thiếu chỗ trống', k, c[0]); }); });

/* ---------- 8. Tiếng Anh: tính lại dạng từ theo quy tắc ---------- */
var BAT = {}; B.BQT.forEach(function (v) { BAT[v[0]] = v; });
function gapDoi(v) { return /^(swim|run|sit|get|stop|plan|begin|cut|put)$/.test(v); }
function ing(v) { return gapDoi(v) ? v + v.slice(-1) + 'ing' : /ie$/.test(v) ? v.slice(0, -2) + 'ying' : /[^eoy]e$/.test(v) ? v.slice(0, -1) + 'ing' : v + 'ing'; }
function ngoi3(v) { return /(s|x|z|ch|sh|o)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's'; }
function ed(v) { return /e$/.test(v) ? v + 'd' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ied' : v + 'ed'; }
B.DT.forEach(function (v) { them('động từ tính lại', 4); if (v[1] !== ngoi3(v[0])) sai('ngôi 3', v[0], v[1]); if (v[2] !== ing(v[0])) sai('V-ing', v[0], v[2]); var q2 = BAT[v[0]] ? BAT[v[0]][1] : ed(v[0]), q3 = BAT[v[0]] ? BAT[v[0]][2] : ed(v[0]); if (v[3] !== q2 || v[4] !== q3) sai('quá khứ', v[0], v[3] + ' ' + v[4]); });
B.SS.forEach(function (a) { them('tính từ tính lại'); if (/^(good|bad)$/.test(a[0])) return; var t = a[0], ng = !/^more/.test(a[1]), g = /y$/.test(t) ? t.slice(0, -1) + 'i' : /e$/.test(t) ? t.slice(0, -1) : /^(big|hot)$/.test(t) ? t + t.slice(-1) : t; if (ng ? a[1] !== g + 'er' || a[2] !== g + 'est' : a[1] !== 'more ' + t || a[2] !== 'most ' + t) sai('so sánh', t, a[1] + ' ' + a[2]); });
/* Vật lí, Hóa học: tính lại từ số liệu trong lời đề bằng công thức viết độc lập */
moi('k7a', function (q, n) { return /tốc độ \d/.test(q) && /quãng đường \d/i.test(q) ? n[0] / n[1] : /tốc độ \d/.test(q) ? n[0] * n[1] : n[0] / n[1]; });
moi('k9a', function (q, n) { return /thế năng/i.test(q) ? n[0] * n[1] * 10 : n[0] * n[1] * n[1] / 2; });
moi('k8b', function (q, n) { return /mol khí/.test(q) && /thể tích của/.test(q) ? Math.round(n.filter(function (x) { return x < 1; })[0] * 24.79 * 1e4) / 1e4 : undefined; });
moi('v0e', function (q, n) { return /thời gian rơi/i.test(q) ? Math.sqrt(n[0] / 5) : /vận tốc/i.test(q) ? Math.sqrt(20 * n[0]) : 5 * n[0] * n[0]; });
moi('v0g', function (q, n) { return /vuông góc/.test(q) ? Math.hypot(n[0], n[1]) : /cùng chiều/.test(q) ? n[0] + n[1] : Math.abs(n[0] - n[1]); });
moi('v1d', function (_, n) { return Math.round(n[0] * n[1] * n[1] / 2 * 1e-4 * 1e6) / 1e6; });
moi('v1i', function (q, n) { return /^Hai bản/.test(q) ? n[1] / n[0] * 100 : n[0] * n[1] / 100; });
moi('v1j', function (q, n) { return /nối tiếp/.test(q) ? n[0] * n[1] / (n[0] + n[1]) : /song song/.test(q) ? n[0] + n[1] : n[0] * n[1]; });
moi('v1k', function (q, n) { return /^Điện lượng/.test(q) ? n[0] / n[1] : n[0] * n[1]; });
moi('v2f', function (_, n) { return n[0] * (n[2] + 273) / (n[1] + 273); });
moi('v2k', function (_, n) { return n[0] - n[1]; });
moi('h2e', function (_, n) { return n[0] * n[1] - 18 * (n[0] - 1); });
moi('s2a', function (q, n) { return /tái bản/.test(q) ? n[0] * (Math.pow(2, n[1]) - 1) : /hydrogen/.test(q) ? 2 * n[0] + 3 * n[1] : undefined; });
moi('s2f', function (q, n) { return Math.round((/thành phần kiểu gene/.test(q) ? n[0] + n[1] / 2 : /tự thụ phấn/.test(q) ? n[0] / Math.pow(2, n[1]) : /kiểu hình lặn/.test(q) ? Math.sqrt(n[0] / 100) : 2 * n[0] * (1 - n[0])) * 1e4) / 1e4; });
moi('eh1', function (q) { return ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(q.slice(0, 3)) + 1; });
function docSo(s) { var D = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), C = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 }; return s.split('-').reduce(function (t, w) { return t + (C[w] || Math.max(0, D.indexOf(w))); }, 0); }
['eg1s', 'eg2s', 'eg3s', 'eg4s'].forEach(function (k) { moi(k, function (q) { var m = q.match(/: ([a-z-]+) \+ ([a-z-]+) =/); return docSo(m[1]) + docSo(m[2]); }); });
/* Câu chia động từ: chủ ngữ số ít hay số nhiều phải hợp với động từ */
['e1a', 'e2a', 'e5b', 'e6a', 'e2c', 'eg6'].forEach(function (k) { for (var h = 1; h <= N * 3; h++) { var q = S.dung(k, h), c = q.q.replace(/^Chọn đáp án đúng: (Look! )?(What ______ )?/, ''), nhieu = /^(my friends|they|we|the students|lan and mai|my parents)\b/i.test(c), d = q.o[q.a], it = /^(is|was|has)\b/.test(d) || k === 'e1a' && /s$/.test(d), nh = /^(are|were|have)\b/.test(d) || k === 'e1a' && !it; them('hòa hợp chủ ngữ, động từ'); if (nhieu ? !nh : !it) sai('chủ ngữ', k, q.q + ' → ' + d); } });

/* ---------- 9. Mã bài học có thật ---------- */
var BAI = {}; [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].forEach(function (g) { ['khtn', 'khxh', 'van', 'anh'].forEach(function (s) { var f = path.join(__dirname, '../site/data/bai/' + g + '-' + s + '.json'); if (!fs.existsSync(f)) return; (function di(x) { if (Array.isArray(x)) return x.forEach(di); if (x && typeof x === 'object') { if (x.id && x.theory) BAI[x.id] = 1; Object.keys(x).forEach(function (k) { if (typeof x[k] === 'object') di(x[k]); }); } })(JSON.parse(fs.readFileSync(f, 'utf8'))); }); });
Object.keys(BAI).forEach(function (b) { S.mauCua(b).forEach(function (m) { if (!S.MAU[m]) sai('mẫu đã mất vẫn còn trong bài', b, m); }); });
var coMau = {}; ids.forEach(function (k) { S.MAU[k].ds.forEach(function (b) { coMau[b] = 1; if (!BAI[b]) sai('mã bài', k, b); }); });
var mon = {}; Object.keys(BAI).forEach(function (b) { var k = b.split('-')[1]; mon[k] = mon[k] || [0, 0]; mon[k][1]++; if (coMau[b]) mon[k][0]++; });

console.log(ids.length + ' mẫu câu, mỗi mẫu ' + N + ' hạt.'); Object.keys(dem).forEach(function (k) { console.log('  ' + k + ': ' + dem[k].toLocaleString('vi-VN')); });
console.log('Vị trí đáp án A, B, C, D: ' + vt.map(function (x) { return Math.round(x / (vt[0] + vt[1] + vt[2] + vt[3]) * 1000) / 10 + '%'; }).join(', '));
Object.keys(mon).forEach(function (k) { console.log('  ' + k + ': ' + mon[k][0] + '/' + mon[k][1] + ' bài học có câu tự sinh'); });
console.log(loi ? 'CÒN ' + loi + ' LỖI' : 'Không có lỗi.'); process.exit(loi ? 1 : 0);
