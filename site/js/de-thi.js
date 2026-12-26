/* Bảng Xanh – phần lõi của đề thi: trộn mã đề, đọc đề gõ tay, xuất Word/Excel, bản in, đường dẫn làm bài online. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, VP = window.VP, esc = U.esc, fmt = U.fmt, icon = U.icon;
  var CHU = ['A', 'B', 'C', 'D', 'E', 'F'], KIEU = ['mc', 'tf', 'sa', 'ord', 'match'];
  var TEN = { mc: 'Nhiều lựa chọn', tf: 'Đúng/Sai', sa: 'Trả lời ngắn', ord: 'Sắp xếp', match: 'Nối cột' };
  /* Phương án dạng "Cả A và B", "Tất cả đều đúng": giữ nguyên thứ tự */
  var CO_DINH = /(^|\s)(cả|tất cả|không có)\s.{0,28}(đáp án|phương án|\bý\b|trên|đều|câu)|cả\s+(A|B|C|hai|ba|2|3)\b|\bA\s*(,|và|&)\s*B\b|\bB\s*(,|và|&)\s*C\b|\bA\s*(,|và|&)\s*C\b|(all|none|both) of the above|both A/i;
  function giuThuTu(o) { return (o || []).some(function (t) { return CO_DINH.test(String(t).replace(/\*\*/g, '')); }); }
  function nhom(qs) { return KIEU.map(function (t) { return { t: t, qs: qs.filter(function (q) { return q.t === t; }) }; }).filter(function (n) { return n.qs.length; }); }
  function hoanVi(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); return U.shuffle(a); }

  /* Chọn thứ tự phương án sao cho đáp án đúng rải đều A, B, C, D và không có quá 3 câu liền cùng một chữ */
  function xepDapAn(ds) {
    var tot = null, diemTot = 1e9;
    for (var lan = 0; lan < 60 && diemTot > 0; lan++) {
      var pv = ds.map(function (q) { return q.giu ? null : hoanVi(q.n); }), chu = ds.map(function (q, i) { return pv[i] ? pv[i].indexOf(q.a) : q.a; }), d = 0, dem = {}, lien = 1;
      chu.forEach(function (c, i) { if (c === undefined || c === null || c < 0) return; dem[c] = (dem[c] || 0) + 1; lien = i && chu[i - 1] === c ? lien + 1 : 1; if (lien > 3) d += 4; });
      var tb = ds.length / 4; [0, 1, 2, 3].forEach(function (c) { d += Math.max(0, Math.abs((dem[c] || 0) - tb) - 1.5); });
      if (d < diemTot) { diemTot = d; tot = pv; }
    }
    return tot || [];
  }
  /* Tạo một mã đề từ đề gốc. o = { cau: trộn câu, pa: trộn phương án, y: trộn ý Đúng/Sai } */
  function tronMa(qs, o, ma) {
    var ra = [];
    nhom(qs).forEach(function (n) {
      var ds = o.cau ? U.shuffle(n.qs) : n.qs.slice();
      if (n.t === 'mc' && o.pa) {
        var pv = xepDapAn(ds.map(function (q) { return { n: q.o.length, a: q.a, giu: giuThuTu(q.o) }; }));
        ds = ds.map(function (q, i) { return pv[i] ? Object.assign({}, q, { o: pv[i].map(function (k) { return q.o[k]; }), a: pv[i].indexOf(q.a) }) : q; });
      } else if (n.t === 'tf' && o.y) ds = ds.map(function (q) { var p = hoanVi(q.o.length); return Object.assign({}, q, { o: p.map(function (k) { return q.o[k]; }), a: p.map(function (k) { return q.a[k]; }) }); });
      ra = ra.concat(ds);
    });
    return { ma: ma, qs: ra };
  }
  function cacMa(de, o) {
    var n = Math.max(1, Math.min(24, o.so || 1)), dau = parseInt(o.dau, 10) || 101, rong = String(o.dau || '101').length, ra = [];
    for (var i = 0; i < n; i++) ra.push(tronMa(de.qs, n === 1 && !o.tronMot ? {} : o, String(dau + i).padStart(rong, '0')));
    return ra;
  }
  function dapAn(q) {
    if (q.t === 'mc') return q.a === null || q.a === undefined || q.a < 0 ? '?' : CHU[q.a];
    if (q.t === 'tf') return q.a.map(function (v) { return v === null ? '?' : v ? 'Đ' : 'S'; }).join('');
    if (q.t === 'ord') return thuTuOrd(q).map(function (k, i, a) { return CHU[a.indexOf(i)]; }).join(', ');
    if (q.t === 'match') { var r = thuTuMatch(q); return q.o.map(function (_, k) { return (k + 1) + CHU[r.indexOf(k)]; }).join(', '); }
    return gonDa(q.a) || '?';
  }
  /* 0,5 | 0.5 | 1/2 là một đáp án: chỉ in cách viết đầu tiên */
  function gonDa(a) { var ra = []; (a || []).forEach(function (t) { var v = window.Grade.toNumber(t); if (!ra.some(function (z) { return z.t === t || (!isNaN(v) && Math.abs(z.v - v) < 1e-9); })) ra.push({ t: t, v: v }); }); return ra.map(function (z) { return z.t; }).join(' hoặc '); }
  function hash(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 233280; return h; }
  function xaoHat(n, h) { var a = [], i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { h = (h * 9301 + 49297) % 233280; var j = Math.floor(h / 233280 * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } if (n > 1 && a.every(function (v, k) { return v === k; })) a.push(a.shift()); return a; }
  function thuTuOrd(q) { return xaoHat(q.o.length, hash(q.id || q.q)); }
  function thuTuMatch(q) { return xaoHat(q.r.length, hash((q.id || q.q) + 'r')); }

  /* ---------- Bố cục chung của đề ---------- */
  var LA_MA = ['I', 'II', 'III', 'IV', 'V'];
  var HD = {
    mc: ['Câu trắc nghiệm nhiều phương án lựa chọn.', 'Mỗi câu hỏi thí sinh chỉ chọn một phương án.'],
    tf: ['Câu trắc nghiệm đúng sai.', 'Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.'],
    sa: ['Câu trắc nghiệm trả lời ngắn.', 'Thí sinh ghi kết quả vào chỗ trống.'],
    ord: ['Câu sắp xếp.', 'Viết các chữ cái theo thứ tự đúng.'],
    match: ['Câu nối cột.', 'Nối mỗi ý ở cột bên trái với một ý ở cột bên phải.']
  };
  function huongDan(n) { return 'Thí sinh trả lời từ câu 1 đến câu ' + n.qs.length + '. ' + HD[n.t][1]; }
  function soCot(o) { var m = Math.max.apply(null, o.map(function (t) { return String(t).replace(/\*\*|[\^_{}]/g, '').length; })); return m <= 15 ? 4 : m <= 40 ? 2 : 1; }
  function dongMau(s) { return String(s || '').trim(); }

  /* ---------- Bản xem và bản in (HTML) ---------- */
  function cauHtml(q, i, nut) {
    var h = '<div class="t-cau"' + (nut ? ' data-q="' + esc(q._k) + '"' : '') + '><p class="t-hoi"><b>Câu ' + (i + 1) + '.</b> ' + fmt(q.q) + '</p>' + (q.img ? '<p class="t-hinh"><img src="' + esc(q.img.f) + '" alt="' + esc(q.img.c || 'Hình minh họa') + '"></p>' : '');
    if (q.t === 'mc') h += '<div class="t-pa c' + soCot(q.o) + '">' + q.o.map(function (o, k) { return '<span' + (nut && k === q.a ? ' class="dung"' : '') + '><b>' + CHU[k] + '.</b> ' + fmt(o) + '</span>'; }).join('') + '</div>';
    else if (q.t === 'tf') h += '<div class="t-y">' + q.o.map(function (o, k) { return '<p><b>' + 'abcdef'[k] + ')</b> ' + fmt(o) + (nut ? ' <em class="' + (q.a[k] ? 'd' : 's') + '">' + (q.a[k] === null ? '?' : q.a[k] ? 'Đúng' : 'Sai') + '</em>' : '') + '</p>'; }).join('') + '</div>';
    else if (q.t === 'ord') h += '<div class="t-pa c2">' + thuTuOrd(q).map(function (k, j) { return '<span><b>' + CHU[j] + '.</b> ' + fmt(q.o[k]) + '</span>'; }).join('') + '</div><p class="t-tl">Thứ tự đúng: ……………………</p>';
    else if (q.t === 'match') { var r = thuTuMatch(q); h += '<table class="t-noi"><tbody>' + q.o.map(function (o, k) { return '<tr><td>' + (k + 1) + '. ' + fmt(o) + '</td><td>' + CHU[k] + '. ' + fmt(q.r[r[k]]) + '</td></tr>'; }).join('') + '</tbody></table><p class="t-tl">Nối: ' + q.o.map(function (_, k) { return (k + 1) + ' – ……'; }).join('&emsp;') + '</p>'; }
    else h += nut ? '<p class="t-tl">Đáp án: <b>' + esc(gonDa(q.a)) + '</b></p>' : '<p class="t-tl">Trả lời: ……………………</p>';
    return h + (nut ? '<div class="t-nut no-print">' + nut(q) + '</div>' : '') + '</div>';
  }
  function dauDe(de, ma) {
    return '<div class="t-dau"><div>' + (dongMau(de.so) ? '<p>' + esc(de.so) + '</p>' : '') + '<p><b>' + (esc(dongMau(de.truong)) || 'TRƯỜNG ………………………') + '</b></p></div><div><p><b>' + esc(de.ten) + '</b></p><p><b>Môn: ' + esc(de.mon) + '</b></p>' + (de.tg ? '<p><i>Thời gian làm bài: ' + de.tg + ' phút</i></p>' : '') + '</div></div>' +
      '<div class="t-ho"><span>Họ và tên: …………………………………………… Lớp: …………</span>' + (ma ? '<b class="t-ma">Mã đề ' + esc(ma) + '</b>' : '') + '</div>';
  }
  function deHtml(de, v, nut) {
    var ns = nhom(v.qs), nhieu = ns.length > 1;
    return dauDe(de, v.ma) + ns.map(function (n, i) {
      return (nhieu ? '<p class="t-phan"><b>PHẦN ' + LA_MA[i] + '. ' + HD[n.t][0] + '</b> ' + huongDan(n) + '</p>' : '') + n.qs.map(function (q, k) { return cauHtml(q, k, nut); }).join('');
    }).join('') + '<p class="t-het">––––– HẾT –––––</p>';
  }
  function bangDapAn(ds) {
    var ns = nhom(ds[0].qs), h = '';
    ns.forEach(function (n, i) {
      h += '<p class="t-phan"><b>' + (ns.length > 1 ? 'Phần ' + LA_MA[i] + '. ' : '') + TEN[n.t] + '</b></p><div class="t-cuon"><table class="t-da"><thead><tr><th>Câu</th>' + ds.map(function (v) { return '<th>' + esc(v.ma) + '</th>'; }).join('') + '</tr></thead><tbody>' +
        n.qs.map(function (_, k) { return '<tr><th>' + (k + 1) + '</th>' + ds.map(function (v) { return '<td>' + esc(dapAn(nhom(v.qs)[i].qs[k])) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    });
    return h;
  }
  function loiGiaiHtml(v) {
    var ns = nhom(v.qs);
    return ns.map(function (n, i) { return (ns.length > 1 ? '<p class="t-phan"><b>Phần ' + LA_MA[i] + '. ' + TEN[n.t] + '</b></p>' : '') + n.qs.map(function (q, k) { return '<p class="t-lg"><b>Câu ' + (k + 1) + ': ' + esc(dapAn(q)) + '.</b> ' + fmt(q.e || '') + '</p>'; }).join(''); }).join('');
  }

  /* ---------- Xuất Word ---------- */
  function cauWord(q, i, kho) {
    var h = VP.p(VP.run('Câu ' + (i + 1) + '. ', { b: 1 }) + VP.runs(q.q) + (q.t === 'sa' ? VP.run('   Trả lời: ……………………', {}) : ''), { giu: q.t !== 'sa', tr: 80 }), T = [284, 2720, 5100, 7480];
    if (q.img && kho[q.img.f]) h += VP.p(kho[q.img.f], { c: 1, giu: 1 });
    if (q.t === 'mc' || q.t === 'ord') {
      var o = q.t === 'mc' ? q.o : thuTuOrd(q).map(function (k) { return q.o[k]; }), c = q.t === 'mc' ? soCot(o) : 2, tab = c === 4 ? T : c === 2 ? [T[0], T[2]] : [T[0]];
      for (var k = 0; k < o.length; k += c) h += VP.p(o.slice(k, k + c).map(function (t, j) { return VP.run('\t', {}) + VP.run(CHU[k + j] + '. ', { b: 1 }) + VP.runs(t); }).join(''), { t: tab, giu: k + c < o.length || q.t === 'ord', s: 20 });
      if (q.t === 'ord') h += VP.p(VP.run('Thứ tự đúng: ……………………', {}), { l: 284 });
    } else if (q.t === 'tf') q.o.forEach(function (t, k) { h += VP.p(VP.run('abcdef'[k] + ') ', { b: 1 }) + VP.runs(t), { l: 284, giu: k < q.o.length - 1, s: 20 }); });
    else if (q.t === 'match') { var r = thuTuMatch(q); h += VP.bang(q.o.map(function (t, k) { return [VP.p(VP.run((k + 1) + '. ', {}) + VP.runs(t), { s: 20 }), VP.p(VP.run(CHU[k] + '. ', {}) + VP.runs(q.r[r[k]]), { s: 20 })]; }), { rong: [4700, 4700] }) + VP.p(VP.run('Nối: ' + q.o.map(function (_, k) { return (k + 1) + ' – ……'; }).join('    '), {}), { l: 284 }); }
    return h;
  }
  function dauWord(de, ma) {
    var tg = de.tg ? VP.p(VP.run('Thời gian làm bài: ' + de.tg + ' phút', { i: 1 }), { c: 1, s: 0 }) : '';
    return VP.bang([[(dongMau(de.so) ? VP.p(VP.run(de.so, {}), { c: 1, s: 0 }) : '') + VP.p(VP.run(dongMau(de.truong) || 'TRƯỜNG ………………………', { b: 1 }), { c: 1, s: 0 }), VP.p(VP.run(de.ten, { b: 1 }), { c: 1, s: 0 }) + VP.p(VP.run('Môn: ' + de.mon, { b: 1 }), { c: 1, s: 0 }) + tg]], { rong: [4300, 5450] }) +
      VP.p(VP.run('Họ và tên: ……………………………………… Lớp: …………' + (ma ? '\t' : ''), {}) + (ma ? VP.run('Mã đề ' + ma, { b: 1 }) : ''), { tr: 160, s: 80, t: [7600] });
  }
  async function khoHinh(qs) {
    var kho = {}, hinh = [], ds = qs.filter(function (q) { return q.img; });
    for (var i = 0; i < ds.length; i++) { var f = ds[i].img.f; if (kho[f]) continue; var a = await VP.hinhPng(f); if (a) { hinh.push(a); kho[f] = VP.hinhXml(hinh.length, 'h' + hinh.length, a.w, a.h); } }
    return { kho: kho, hinh: hinh };
  }
  async function wordDe(de, v, K) {
    var ns = nhom(v.qs); K = K || await khoHinh(v.qs);
    var than = dauWord(de, v.ma) + ns.map(function (n, i) {
      return (ns.length > 1 ? VP.p(VP.run('PHẦN ' + LA_MA[i] + '. ' + HD[n.t][0] + ' ', { b: 1 }) + VP.run(huongDan(n), {}), { tr: 140, giu: 1, j: 1 }) : '') + n.qs.map(function (q, k) { return cauWord(q, k, K.kho); }).join('');
    }).join('') + VP.p(VP.run('––––– HẾT –––––', { b: 1 }), { c: 1, tr: 160 });
    return VP.docx(than, { co: de.co || 12, hinh: K.hinh, chan: v.ma ? 'Mã đề ' + v.ma : '' });
  }
  function bangWord(ds) {
    var ns = nhom(ds[0].qs), h = '';
    ns.forEach(function (n, i) {
      h += VP.p(VP.run((ns.length > 1 ? 'Phần ' + LA_MA[i] + '. ' : '') + TEN[n.t], { b: 1 }), { tr: 160, giu: 1 });
      for (var c = 0; c < ds.length; c += 8) {
        var lo = ds.slice(c, c + 8), rong = [900].concat(lo.map(function () { return Math.min(1700, Math.floor(8800 / lo.length)); }));
        h += VP.bang([[VP.p(VP.run('Câu', { b: 1 }), { c: 1, s: 0 })].concat(lo.map(function (v) { return VP.p(VP.run(v.ma, { b: 1 }), { c: 1, s: 0 }); }))].concat(n.qs.map(function (_, k) { return [VP.p(VP.run(String(k + 1), { b: 1 }), { c: 1, s: 0 })].concat(lo.map(function (v) { return VP.p(VP.run(dapAn(nhom(v.qs)[i].qs[k]), {}), { c: 1, s: 0 }); })); })), { rong: rong, vien: 1, dau: 1, giua: 1 }) + VP.p('', { s: 60 });
      }
    });
    return h;
  }
  function wordDapAn(de, ds) { return VP.docx(VP.p(VP.run('ĐÁP ÁN', { b: 1, sz: 28 }), { c: 1 }) + VP.p(VP.run(de.ten + ', môn ' + de.mon, { b: 1 }), { c: 1 }) + bangWord(ds), { co: 12 }); }
  function wordLoiGiai(de, v) {
    var ns = nhom(v.qs);
    return VP.docx(VP.p(VP.run('LỜI GIẢI' + (v.ma ? ' MÃ ĐỀ ' + v.ma : ''), { b: 1, sz: 28 }), { c: 1 }) + VP.p(VP.run(de.ten + ', môn ' + de.mon, { b: 1 }), { c: 1 }) + ns.map(function (n, i) {
      return (ns.length > 1 ? VP.p(VP.run('Phần ' + LA_MA[i] + '. ' + TEN[n.t], { b: 1 }), { tr: 140, giu: 1 }) : '') + n.qs.map(function (q, k) { return VP.p(VP.run('Câu ' + (k + 1) + ': ' + dapAn(q) + '. ', { b: 1 }) + VP.runs(q.e || ''), { tr: 40 }); }).join('');
    }).join(''), { co: de.co || 12 });
  }
  /* Bảng đáp án Excel: mỗi hàng một mã đề, mỗi cột một câu; ds = [{ ma, da: [đáp án], nhan: [tên cột] }] */
  function excelDapAn(ds) {
    var a = [['Mã đề'].concat(ds[0].nhan)].concat(ds.map(function (v) { return [v.ma].concat(v.da); })), d = [['Câu'].concat(ds.map(function (v) { return v.ma; }))].concat(ds[0].nhan.map(function (t, k) { return [t].concat(ds.map(function (v) { return v.da[k]; })); }));
    return VP.xlsx([{ ten: 'Theo câu', hang: d, rong: [12].concat(ds.map(function () { return 11; })) }, { ten: 'Theo mã đề', hang: a, rong: [10].concat(ds[0].nhan.map(function () { return 9; })) }]);
  }
  function chiDapAn(v) { var ns = nhom(v.qs), da = [], nhan = []; ns.forEach(function (n, i) { n.qs.forEach(function (q, k) { da.push(dapAn(q)); nhan.push((ns.length > 1 ? LA_MA[i] + '.' : '') + (k + 1)); }); }); return { ma: v.ma, da: da, nhan: nhan }; }
  function tenTep(s) { return U.plain(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'de-thi'; }
  async function taiWord(de, ds, o) {
    U.mon(de.s);
    var K = await khoHinh(de.qs), t = tenTep(de.ten + ' ' + de.mon), tep = [];
    for (var i = 0; i < ds.length; i++) tep.push({ ten: 'De-' + ds[i].ma + '.docx', data: await wordDe(de, ds[i], K) });
    tep.push({ ten: 'Dap-an.docx', data: await wordDapAn(de, ds) }, { ten: 'Dap-an.xlsx', data: await excelDapAn(ds.map(chiDapAn)) });
    if (o && o.giai) for (i = 0; i < ds.length; i++) tep.push({ ten: 'Loi-giai/Loi-giai-' + ds[i].ma + '.docx', data: await wordLoiGiai(de, ds[i]) });
    await VP.luu(t + '.zip', await VP.zip(tep));
    return tep;
  }

  /* ---------- Đọc đề gõ tay hoặc dán từ Word ---------- */
  var DA_DAU = /^\s*(?:đáp\s*án|đáp\s*số|đs|kết\s*quả|answer)\s*[:.]?\s*(.+)$/i, LG_DAU = /^\s*(?:lời\s*giải|hướng\s*dẫn(?:\s*giải)?|giải\s*thích|hdg|giải)\s*[:.]?\s*(.*)$/i;
  var CAU = /^\s*(?:câu(?:\s*hỏi)?|question|bài)\s*(\d+)\s*[.:)\]]?\s*/i, DS_CUOI = /\s*[(\[]\s*(đúng|sai|đ|s|t|f)\s*[)\]]\s*\.?$/i;
  function docDe(vb, g, s) {
    var dong = String(vb || '').replace(/\r/g, '').replace(/\u00a0/g, ' ').split('\n'), qs = [], q = null, loi = [], cuoi = '';
    if (!dong.some(function (d) { return CAU.test(d); })) dong = dong.map(function (d) { return d.replace(/^\s*(\d{1,3})\s*[.)]\s+/, 'Câu $1. '); });
    var m = -1; dong.forEach(function (d, i) { if (/^\s*(bảng\s*)?đáp\s*án\s*:?\s*$/i.test(d)) m = i; });
    if (m >= 0 && qs) { cuoi = dong.slice(m + 1).join(' '); dong = dong.slice(0, m); }
    dong.forEach(function (d) {
      if (!d.trim()) return;
      if (/^\s*(phần|part)\s+[ivx\d]+/i.test(d) && !CAU.test(d)) return;
      var c = d.match(CAU);
      if (c) { q = { so: Number(c[1]), q: '', o: [], y: [], a: null, sa: null, e: '', che: 'q' }; qs.push(q); d = d.slice(c[0].length); if (!d.trim()) return; }
      if (!q) return;
      var g1 = d.match(LG_DAU); if (g1 && (q.o.length || q.y.length || q.sa || /lời\s*giải|hướng/i.test(d))) { q.che = 'e'; q.e = g1[1]; var ch = g1[1].match(/chọn\s*(?:đáp\s*án\s*)?([A-D])\b/i); if (ch && q.a === null) q.a = 'ABCD'.indexOf(ch[1].toUpperCase()); return; }
      if (q.che === 'e') { q.e += (q.e ? '\n' : '') + d.trim(); return; }
      var dm = d.match(DA_DAU);
      if (dm) { var v = dm[1].trim().replace(/\.$/, ''); if (q.o.length && /^[A-D]$/i.test(v)) q.a = 'ABCD'.indexOf(v.toUpperCase()); else if (q.y.length && /^[ĐSđsTFtf\s,;–-]+$/.test(v)) v.replace(/[\s,;–-]/g, '').split('').forEach(function (z, k) { if (q.y[k]) q.y[k].d = /[đt]/i.test(z); }); else q.sa = v.split(/\s+hoặc\s+|\s*\|\s*/); return; }
      var ym = d.match(/^\s*(\*?)\s*([a-d])\s*[)]\s*(.*)$/);
      if (ym && !q.o.length) { var t = ym[3], e = t.match(DS_CUOI); q.y.push({ t: e ? t.slice(0, e.index).trim() : t.trim(), d: ym[1] ? true : e ? /^(đ|t)/i.test(e[1]) : null }); q.che = 'y'; return; }
      var ma = tachPA(d, q.o.length);
      if (ma) { if (ma.dau.trim()) { if (q.o.length) q.o[q.o.length - 1] += ' ' + ma.dau.trim(); else q.q += (q.q ? '\n' : '') + ma.dau.trim(); } ma.pa.forEach(function (z) { if (z.dung) q.a = q.o.length; q.o.push(z.t); }); q.che = 'o'; return; }
      if (q.che === 'o') q.o[q.o.length - 1] += ' ' + d.trim(); else if (q.che === 'y') q.y[q.y.length - 1].t += ' ' + d.trim(); else q.q += (q.q ? '\n' : '') + d.trim();
    });
    var bangDa = {}; cuoi.replace(/(\d{1,3})\s*[.\-:)]?\s*([A-D])(?![\wÀ-ỹ])/g, function (_, n, c) { if (bangDa[n] === undefined) bangDa[n] = 'ABCD'.indexOf(c); });
    var ra = [];
    qs.forEach(function (z, i) {
      var r = { id: 'T' + Date.now().toString(36) + i, g: g, s: s, b: '', q: z.q.trim(), e: z.e.trim() }, ten = 'Câu ' + z.so;
      if (z.o.length) { r.t = 'mc'; r.o = z.o.map(function (t) { return t.trim(); }); r.a = z.a !== null ? z.a : bangDa[z.so]; if (r.o.length < 2) loi.push(ten + ': mới thấy ' + r.o.length + ' phương án.'); if (r.a === undefined || r.a === null) { r.a = null; loi.push(ten + ': chưa đánh dấu đáp án đúng.'); } }
      else if (z.y.length) { r.t = 'tf'; r.o = z.y.map(function (t) { return t.t; }); r.a = z.y.map(function (t) { return t.d; }); if (r.a.some(function (v) { return v === null; })) loi.push(ten + ': có ý chưa ghi (Đ) hoặc (S).'); if (r.o.length !== 4) loi.push(ten + ': câu Đúng/Sai cần đủ 4 ý.'); }
      else { r.t = 'sa'; r.o = []; r.a = z.sa || []; if (!r.a.length) loi.push(ten + ': chưa có dòng "Đáp án:".'); }
      if (!r.q) loi.push(ten + ': chưa có nội dung câu hỏi.');
      ra.push(r);
    });
    return { qs: ra, loi: loi };
  }
  /* Tách "A. … B. … C. … D. …" trên một dòng; bat: số phương án đã có của câu */
  function tachPA(d, bat) {
    var vt = [], tu = 0, k;
    for (k = bat; k < 6; k++) {
      var re = new RegExp('(^|\\s)(\\*?)' + CHU[k] + '\\s*[.)]\\s*', 'g'); re.lastIndex = tu; var m = re.exec(d); if (!m) break;
      if (k === bat && m.index > 0 && m[1] !== '\t' && !/^\s*$/.test(d.slice(0, m.index)) && !(new RegExp('\\s\\*?' + CHU[k + 1] + '\\s*[.)]')).test(d.slice(re.lastIndex))) break;
      vt.push({ i: m.index, s: re.lastIndex, dung: !!m[2] }); tu = re.lastIndex;
    }
    if (!vt.length) return null;
    return { dau: d.slice(0, vt[0].i), pa: vt.map(function (v, i) { return { t: d.slice(v.s, i + 1 < vt.length ? vt[i + 1].i : undefined).trim(), dung: v.dung }; }) };
  }

  /* ---------- Đường dẫn làm bài online: cả đề nằm trong đường dẫn, không cần máy chủ ---------- */
  function b64u(b) { var s = '', i; for (i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function deB64u(t) { var s = atob(t.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  function gonCau(q) { return /^(L\d+-|b|S:)/.test(q.id || '') && !q.sua ? q.id : [q.t, q.q, q.o, q.a, q.e || '']; }
  async function maHoa(de) {
    var j = VP.byte(JSON.stringify({ t: de.ten, n: de.mon, m: de.tg || 0, g: de.g, s: de.s, x: de.tron ? 1 : 0, q: de.qs.filter(function (q) { return q.t === 'mc' || q.t === 'tf' || q.t === 'sa'; }).map(gonCau) })), z = await VP.nen(j);
    return z ? '1' + b64u(z) : '0' + b64u(j);
  }
  async function giaiMa(chuoi) {
    var b = deB64u(chuoi.slice(1)); if (chuoi[0] === '1') b = await VP.giaiNen(b);
    var d = JSON.parse(VP.chu(b)), kho = {}, can = {}, thieu = 0;
    if (!d || !Array.isArray(d.q)) throw new Error('Đường dẫn đề bị thiếu.');
    (App.D.questions || []).forEach(function (q) { kho[q.id] = q; });
    d.q.forEach(function (q) { var m = typeof q === 'string' && q.match(/^L(\d+)-(toan|van|anh|khtn|khxh)-/); if (m) can[m[1] + '-' + m[2]] = 1; });
    var ks = Object.keys(can); for (var i = 0; i < ks.length; i++) { var p = ks[i].split('-'); App.Lessons.flat(await App.Lessons.load(Number(p[0]), p[1])).forEach(function (x) { (x.l.qs || []).forEach(function (q) { kho[q.id] = q; }); }); }
    if (App.Sinh && d.q.some(function (q) { return typeof q === 'string' && /^S:/.test(q) && !App.Sinh.MAU[q.split(':')[1]]; })) await App.napSinh('het');
    var qs = [];
    d.q.forEach(function (q, k) {
      if (typeof q === 'string') { var c = /^S:/.test(q) ? App.Sinh && App.Sinh.tuMa(q) : kho[q]; if (c) qs.push(c); else thieu++; }
      else if (Array.isArray(q) && /^(mc|tf|sa)$/.test(q[0])) qs.push({ id: 'T' + k, t: q[0], q: String(q[1]), o: (q[2] || []).map(String), a: q[3], e: String(q[4] || ''), g: d.g, s: d.s, b: '' });
    });
    return { ten: String(d.t || 'Đề luyện tập').slice(0, 160), mon: String(d.n || ''), tg: Math.max(0, Math.min(300, Number(d.m) || 0)), g: Number(d.g) || 0, s: d.s, tron: !!d.x, qs: qs, thieu: thieu };
  }

  App.De = { CHU: CHU, KIEU: KIEU, TEN: TEN, LA_MA: LA_MA, nhom: nhom, giuThuTu: giuThuTu, xepDapAn: xepDapAn, tronMa: tronMa, cacMa: cacMa, dapAn: dapAn, chiDapAn: chiDapAn, deHtml: deHtml, bangDapAn: bangDapAn, loiGiaiHtml: loiGiaiHtml, wordDe: wordDe, wordDapAn: wordDapAn, excelDapAn: excelDapAn, taiWord: taiWord, tenTep: tenTep, docDe: docDe, tachPA: tachPA, maHoa: maHoa, giaiMa: giaiMa, gonCau: gonCau };

  /* ---------- Trang làm đề được giao: #de/<mã> ---------- */
  App.views.de = async function (main, alive) {
    var ma = String(App.routeArg || ''), de;
    if (!ma) { App.go('taode'); return; }
    try { de = await giaiMa(ma); } catch (e) { de = null; }
    if (!alive()) return;
    if (!de || !de.qs.length) { main.innerHTML = '<div class="page narrow"><section class="card"><h1>Không mở được đề</h1><p>Đường dẫn có thể bị cắt mất một đoạn khi gửi. Em nhờ thầy cô gửi lại, hoặc bấm giữ rồi chép cả đường dẫn.</p><p><a class="btn primary" href="#quiz">Luyện tập đề khác</a></p></section></div>'; return; }
    document.title = de.ten + ' | Bảng Xanh'; U.mon(de.s);
    var dem = nhom(de.qs).map(function (n) { return n.qs.length + ' câu ' + TEN[n.t].toLowerCase(); }).join(', '), ten = '';
    try { ten = localStorage.getItem('bx_ten_nop') || ''; } catch (e) { /* bỏ qua */ }
    main.innerHTML = '<div class="page narrow"><section class="bang"><div class="bang-mat"><p class="bang-ngay">Thầy cô giao cho em một đề</p><p class="bang-mon">' + esc(de.mon || App.subjShort(de.s, de.g) + ' ' + (de.g || '')) + '</p><h1 class="bang-bai">' + esc(de.ten) + '</h1><p class="bang-loi">' + de.qs.length + ' câu' + (de.tg ? ', ' + de.tg + ' phút' : ', không giới hạn thời gian') + '</p></div><div class="bang-mang" aria-hidden="true"><i class="phan trang"></i><i class="phan vang"></i><i class="phan hong"></i><i class="khan"></i></div></section>' +
      '<section class="card"><p>Đề gồm ' + dem + '. Nộp bài xong em biết điểm và xem lời giải ngay.' + (de.thieu ? ' Có ' + de.thieu + ' câu không còn trong kho nên được bỏ qua.' : '') + '</p>' +
      '<label class="field"><span>Tên của em, để gửi kết quả cho thầy cô (không bắt buộc, chỉ lưu trên máy này)</span><input class="input lg" id="de-ten" maxlength="40" autocomplete="off" value="' + esc(ten) + '" placeholder="Ví dụ: Minh, 12A3"></label>' +
      '<div><button class="btn primary lg" id="de-lam">' + icon('play') + 'Bắt đầu làm bài</button></div></section></div>';
    U.$('#de-lam', main).onclick = function () {
      var t = U.$('#de-ten', main).value.trim(); try { localStorage.setItem('bx_ten_nop', t); } catch (e) { /* bỏ qua */ }
      App.startRun({ mode: 'practice', title: de.ten + (de.mon ? ', ' + de.mon : ''), qs: tronMa(de.qs, { cau: de.tron }, '').qs, limit: de.tg * 60, g: de.g, s: de.s, nop: { ten: t } });
    };
  };
})();
