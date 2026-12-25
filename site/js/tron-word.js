/* Bảng Xanh – trộn đề trắc nghiệm ngay trên tệp Word.
   Làm việc trực tiếp trên nội dung .docx: chỉ đổi chỗ câu và phương án nên công thức MathType, Equation, hình, bảng giữ nguyên. */
(function () {
  'use strict';
  var App = window.App, U = window.UI, De = App.De, VP = window.VP, esc = U.esc, icon = U.icon, $ = U.$, $$ = U.$$;
  var W = VP.W_NS, XMLNS = 'http://www.w3.org/XML/1998/namespace', VAT = '\uFFFC', CHU = De.CHU;
  var CAU = /^[\s\uFFFC]*(?:câu(?:\s*hỏi)?|question|bài)\s*(\d+)\s*(?:[.:)\]]|(?=\s|\(|\[|$))\s*/i, LOI_GIAI = /^\s*(?:lời\s*giải|hướng\s*dẫn(?:\s*giải)?|giải\s*thích|hdg|giải)\s*(?:[:.]|$|chọn)/i, DAP = /^\s*(?:đáp\s*án|đáp\s*số|đs|answer|key)\s*[:.]\s*(\S.*)$/i;
  var PHAN = /^\s*(?:phần|part)\s+(?:[ivx]+|\d+)\b/i, LA_MA = /^\s*[IVX]+\s*[.\-:)]\s*\S/, HET = /^[\s\-–—_.*=()]*(?:h[ếẾ]t(?:\s*đề)?|the\s+end|end)[\s\-–—_.*=()]*$/i, BANG_DA = /^\s*(?:bảng\s*)?đáp\s*án(?:\s+(?:đề|và|chi\s*tiết|trắc|tham\s*khảo|phần).*)?\s*[:.]?\s*$/i;
  var DAN = /câu\s*\d+\s*(?:đến|–|-|—|và|tới)\s*(?:câu\s*)?(\d+)|questions?\s*(?:from\s*)?\d+\s*(?:to|–|-|—|and)\s*(\d+)|(?:đọc|dựa\s*vào|cho|sử\s*dụng)\s.{0,60}(?:đoạn|văn\s*bản|thông\s*tin|dữ\s*kiện|bảng|biểu\s*đồ|tư\s*liệu)|trả\s*lời\s*(?:các\s*)?câu|read\s+the|mark\s+the\s+letter|choose\s+the|circle\s+the/i;

  /* ---------- Tiện ích XML ---------- */
  function la(n, t) { return n && n.nodeType === 1 && n.namespaceURI === W && n.localName === t; }
  function con(n, t) { for (var c = n.firstElementChild; c; c = c.nextElementSibling) if (la(c, t)) return c; return null; }
  function thuoc(n, t) { return n ? n.getAttributeNS(W, t) || n.getAttribute('w:' + t) || '' : ''; }
  function goBo(n) { while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n); n.remove(); }
  /* Chuẩn hóa một đoạn: bỏ dấu vết soát lỗi, tách mỗi run chỉ còn một phần tử */
  function chuan(p) {
    Array.from(p.children).forEach(function (c) {
      if (c.namespaceURI !== W) return;
      if (/^(proofErr|bookmarkStart|bookmarkEnd|del|moveFrom|commentRangeStart|commentRangeEnd|permStart|permEnd)$/.test(c.localName)) c.remove();
      else if (/^(ins|moveTo|smartTag)$/.test(c.localName)) { Array.from(c.children).forEach(function (x) { if (/^(smartTagPr|customXmlPr)$/.test(x.localName)) x.remove(); }); goBo(c); }
    });
    Array.from(p.children).forEach(function (r) {
      if (!la(r, 'r')) return;
      var pr = con(r, 'rPr'), ds = Array.from(r.children).filter(function (c) { if (la(c, 'lastRenderedPageBreak')) { c.remove(); return false; } return c !== pr; });
      if (!ds.length) { r.remove(); return; }
      for (var i = 1, sau = r; i < ds.length; i++) { var m = r.cloneNode(false); if (pr) m.appendChild(pr.cloneNode(true)); m.appendChild(ds[i]); p.insertBefore(m, sau.nextSibling); sau = m; }
    });
  }
  function chuNguyenTo(el) {
    if (la(el, 'r')) { var c = el.lastElementChild; if (la(c, 't')) return c.textContent; if (la(c, 'tab')) return '\t'; if (la(c, 'br') || la(c, 'cr')) return '\n'; if (la(c, 'noBreakHyphen')) return '-'; if (la(c, 'rPr') || la(c, 'instrText') || (la(c, 'fldChar') && thuoc(c, 'fldCharType') !== 'begin')) return ''; return VAT; }
    if (la(el, 'pPr')) return ''; if (el.localName === 'hyperlink') return el.textContent; return VAT;
  }
  function chu(p) { var s = ''; for (var c = p.firstElementChild; c; c = c.nextElementSibling) s += chuNguyenTo(c); return s.replace(/\u00a0/g, ' '); }
  /* Phần nối tiếp của trường (EQ, liên kết): luôn đi liền với phần đứng trước */
  function noiTiep(c) { return la(c, 'r') && !!c.lastElementChild && chuNguyenTo(c) === '' && !la(c.lastElementChild, 't'); }
  /* Tách tại vị trí off, trả về nút bắt đầu từ đó (null nếu là cuối đoạn) */
  function catTai(p, off) {
    var n = 0;
    for (var c = p.firstElementChild; c; c = c.nextElementSibling) {
      if (la(c, 'pPr')) continue; var t = chuNguyenTo(c).length; if (n >= off) { if (noiTiep(c)) continue; return c; }
      if (n + t > off) { if (!la(c, 'r')) return c; var s = c.lastElementChild, m = c.cloneNode(true), k = off - n; m.lastElementChild.textContent = s.textContent.slice(k); s.textContent = s.textContent.slice(0, k); s.setAttributeNS(XMLNS, 'xml:space', 'preserve'); m.lastElementChild.setAttributeNS(XMLNS, 'xml:space', 'preserve'); p.insertBefore(m, c.nextSibling); return m; }
      n += t;
    }
    return null;
  }
  function doan(p, tu, den) { var b = catTai(p, den), a = catTai(p, tu), ra = []; if (den > tu) for (var c = a; c && c !== b; c = c.nextElementSibling) ra.push(c); return { nut: ra, sau: b }; }
  function thayChu(p, tu, den, moi) {
    if (den === tu) { var t = catTai(p, tu), nguon = t ? t.previousElementSibling : p.lastElementChild; if (!nguon || !la(nguon, 'r')) nguon = t; var r = p.ownerDocument.createElementNS(W, 'w:r'), pr = nguon && la(nguon, 'r') && con(nguon, 'rPr'), x = p.ownerDocument.createElementNS(W, 'w:t'); if (pr) r.appendChild(pr.cloneNode(true)); x.textContent = moi; x.setAttributeNS(XMLNS, 'xml:space', 'preserve'); r.appendChild(x); p.insertBefore(r, t); return; }
    var d = doan(p, tu, den).nut; d.forEach(function (n, i) { if (i) n.remove(); else if (la(n, 'r') && la(n.lastElementChild, 't')) n.lastElementChild.textContent = moi; });
  }
  function cacDoan(khoi) { if (la(khoi, 'p')) return [khoi]; return Array.from(khoi.getElementsByTagNameNS(W, 'p')).filter(function (p) { for (var c = p.parentNode; c && c !== khoi; c = c.parentNode) if (c.localName === 'txbxContent') return false; return true; }); }

  /* ---------- Đánh số tự động của Word ---------- */
  function docSo(tep, P) {
    var num = {}, kieu = {}, abs = {};
    if (tep['word/numbering.xml']) {
      var d = P(VP.chu(tep['word/numbering.xml']));
      Array.from(d.getElementsByTagNameNS(W, 'abstractNum')).forEach(function (a) { var l = {}; Array.from(a.getElementsByTagNameNS(W, 'lvl')).forEach(function (v) { l[thuoc(v, 'ilvl')] = { f: thuoc(con(v, 'numFmt'), 'val'), t: thuoc(con(v, 'lvlText'), 'val') }; }); abs[thuoc(a, 'abstractNumId')] = l; });
      Array.from(d.getElementsByTagNameNS(W, 'num')).forEach(function (n) { num[thuoc(n, 'numId')] = abs[thuoc(con(n, 'abstractNumId'), 'val')] || {}; });
    }
    if (tep['word/styles.xml']) Array.from(P(VP.chu(tep['word/styles.xml'])).getElementsByTagNameNS(W, 'style')).forEach(function (s) { var pp = con(s, 'pPr'), np = pp && con(pp, 'numPr'); kieu[thuoc(s, 'styleId')] = { cha: thuoc(con(s, 'basedOn'), 'val'), id: np && thuoc(con(np, 'numId'), 'val'), lv: np && thuoc(con(np, 'ilvl'), 'val') }; });
    return function (p) {
      var pp = con(p, 'pPr'), np = pp && con(pp, 'numPr'), id = np && thuoc(con(np, 'numId'), 'val'), lv = np && thuoc(con(np, 'ilvl'), 'val');
      if (!id && pp) { var k = kieu[thuoc(con(pp, 'pStyle'), 'val')], n = 0; while (k && !k.id && n++ < 8) k = kieu[k.cha]; if (k) { id = k.id; lv = lv || k.lv; } }
      return id && id !== '0' && num[id] ? num[id][lv || '0'] || null : null;
    };
  }

  /* ---------- Tìm phương án trong một đoạn ---------- */
  function timPA(s, bat) {
    var ra = [], tu = 0;
    for (var k = bat; k < 6; k++) {
      var re = new RegExp('(^|[\\s\\uFFFC])(\\*?)\\s*' + CHU[k] + '\\s*[.):]', 'g'), m; re.lastIndex = Math.max(0, tu - 1); m = re.exec(s); if (!m) break;
      var dau = m.index + m[1].length, truoc = s.slice(ra.length ? tu : 0, dau);
      if (k === bat && !/^\s*$/.test(truoc) && !/(\t|\n|\s\s)$/.test(truoc)) { var sau = s.slice(re.lastIndex); if (!(new RegExp('[\\s\\uFFFC]\\*?\\s*' + CHU[k + 1] + '\\s*[.):]')).test(sau) || (k === 0 && !(new RegExp('[\\s\\uFFFC]\\*?\\s*C\\s*[.):]')).test(sau))) break; }
      var nd = re.lastIndex; while (/\s/.test(s[nd] || '') && nd < s.length) nd++;
      ra.push({ dau: dau, nd: nd, sao: !!m[2] }); tu = re.lastIndex;
    }
    ra.forEach(function (x, i) { var c = i + 1 < ra.length ? ra[i + 1].dau : s.length; while (c > x.nd && /\s/.test(s[c - 1])) c--; x.cuoi = Math.max(x.nd, c); });
    return ra;
  }
  function dangRun(nut) {
    var g = { u: 0, uAll: true, mau: '', hl: 0, b: true, co: 0 };
    nut.forEach(function (n) {
      if (!la(n, 'r') || !la(n.lastElementChild, 't') || !n.lastElementChild.textContent.trim()) return; g.co = 1;
      var pr = con(n, 'rPr'), u = pr && con(pr, 'u'), c = pr && con(pr, 'color'), h = pr && (con(pr, 'highlight') || con(pr, 'shd')), b = pr && con(pr, 'b');
      if (u && thuoc(u, 'val') !== 'none') g.u = 1; else g.uAll = false;
      var m = c ? thuoc(c, 'val').toUpperCase() : ''; if (m && m !== 'AUTO' && m !== '000000') g.mau = m;
      if (h && !/^(none|clear|auto|FFFFFF|)$/i.test(thuoc(h, 'val') === 'clear' ? thuoc(h, 'fill') : thuoc(h, 'val'))) g.hl = 1;
      if (!b || /^(0|false)$/.test(thuoc(b, 'val'))) g.b = false;
    });
    if (!g.co) { g.uAll = false; g.b = false; }
    return g;
  }
  function motMinh(ds) { var i = -1, n = 0; ds.forEach(function (v, k) { if (v) { n++; i = k; } }); return n === 1 ? i : -1; }
  function khac(ds) { var d = {}; ds.forEach(function (v) { d[v] = (d[v] || 0) + 1; }); var ks = Object.keys(d); if (ks.length !== 2 || ds.length < 3) return -1; var it = d[ks[0]] === 1 ? ks[0] : d[ks[1]] === 1 ? ks[1] : null; return it === null ? -1 : ds.indexOf(it); }
  function boDang(nut, ten) { nut.forEach(function (n) { var pr = la(n, 'r') && con(n, 'rPr'); if (pr) ten.forEach(function (t) { var c = con(pr, t); if (c) c.remove(); }); }); }

  var THU_TU = ['rStyle', 'rFonts', 'b', 'bCs', 'i', 'iCs', 'caps', 'smallCaps', 'strike', 'dstrike', 'outline', 'shadow', 'emboss', 'imprint', 'noProof', 'snapToGrid', 'vanish', 'webHidden', 'color', 'spacing', 'w', 'kern', 'position', 'sz', 'szCs', 'highlight', 'u', 'effect', 'bdr', 'shd'];
  /* Gỡ các thuộc tính trong ten rồi chép lại đúng như phương án khác (mau) đang có */
  function nhuKia(nut, ten, mau) {
    boDang(nut, ten); var m = (mau || []).filter(function (n) { return la(n, 'r') && la(n.lastElementChild, 't') && n.lastElementChild.textContent.trim(); })[0], mp = m && con(m, 'rPr'); if (!mp) return;
    ten.forEach(function (t) {
      var c = con(mp, t); if (!c || (t === 'u' && nut.length > 1)) return;
      nut.forEach(function (n) { if (!la(n, 'r')) return; var pr = con(n, 'rPr'); if (!pr) { pr = n.ownerDocument.createElementNS(W, 'w:rPr'); n.insertBefore(pr, n.firstChild); } var sau = Array.from(pr.children).filter(function (z) { var v = THU_TU.indexOf(z.localName); return v < 0 || v > THU_TU.indexOf(t); })[0]; pr.insertBefore(c.cloneNode(true), sau || null); });
    });
  }

  /* ---------- Đọc cấu trúc đề ---------- */
  function phanTich(d, so) {
    var body = d.getElementsByTagNameNS(W, 'body')[0];
    Array.from(body.children).forEach(function (c) { if (la(c, 'sdt')) { var ct = con(c, 'sdtContent'); if (ct) { while (ct.firstChild) body.insertBefore(ct.firstChild, c); } c.remove(); } else if (/^(bookmarkStart|bookmarkEnd|proofErr)$/.test(c.localName)) c.remove(); });
    var khoi = Array.from(body.children).filter(function (c) { return !(la(c, 'sectPr')); }), sect = con(body, 'sectPr');
    khoi.forEach(function (k) { cacDoan(k).forEach(chuan); });
    var coChu = khoi.some(function (k) { return la(k, 'p') && CAU.test(chu(k)); });
    function dauCau(k) {
      if (!la(k, 'p')) return null; var s = chu(k), m = s.match(CAU);
      if (m) return { so: Number(m[1]), tu: m[0].search(/\d/), dai: m[1].length, nd: m[0].length };
      var n = so(k); if (n && n.f === 'decimal' && /^\s*(câu|question|bài)\s*%1/i.test(n.t)) return { tuDong: true, nd: 0 };
      if (!coChu) { m = s.match(/^\s*(\d{1,3})\s*[.)]\s+\S/); if (m) return { so: Number(m[1]), tu: s.search(/\d/), dai: m[1].length, nd: m[0].length - 1 }; if (n && n.f === 'decimal' && /^%1[.)]?$/.test(n.t)) return { tuDong: true, nd: 0 }; }
      return null;
    }
    var R = { body: body, sect: sect, dau: [], phan: [], cuoi: [], dapAn: [], cau: [] }, ph = null, q = null, i, hetRoi = false, khoa = false;
    function phanMoi(kieu, tl) { ph = { dau: [], cau: [], kieu: kieu, tuLuan: !!tl, den: 0 }; R.phan.push(ph); q = null; }
    for (i = 0; i < khoi.length; i++) {
      var k = khoi[i], s = la(k, 'p') ? chu(k) : '', c = !hetRoi && dauCau(k);
      if (R.cau.length && la(k, 'p') && BANG_DA.test(s) && !khoi.slice(i + 1).some(function (z, j) { return j < 400 && dauCau(z) && !/đáp|chọn|giải/i.test(chu(z)) && timPA(chu(z), 0).length > 1; })) { khoa = true; hetRoi = true; }
      if (khoa) { R.dapAn.push(k); continue; }
      if (!hetRoi && R.cau.length && la(k, 'p') && HET.test(s)) { hetRoi = true; }
      if (hetRoi) { R.cuoi.push(k); continue; }
      if (c) {
        if (!ph) phanMoi('dau');
        else if (ph.den && c.so && c.so > ph.den) phanMoi('tiep', false);
        q = { dau: c, khoi: [k], phan: ph }; ph.cau.push(q); R.cau.push(q); continue;
      }
      if (la(k, 'p') && (PHAN.test(s) || (LA_MA.test(s) && /trắc|tự luận|phần|câu|reading|writing|pronun|listening|điểm/i.test(s) && (!q || xongPA(q))))) { phanMoi('de', /tự\s*luận/i.test(s)); ph.dau.push(k); continue; }
      if (!q) { if (ph) ph.dau.push(k); else R.dau.push(k); continue; }
      /* Đoạn dẫn chung cho vài câu, đứng sau câu đã đủ phương án */
      var dan = la(k, 'p') && s.length > 12 && xongPA(q) && !LOI_GIAI.test(s) && !DAP.test(s) && !q.giai && s.match(DAN);
      if (dan) { var tl = ph.tuLuan; phanMoi('dan', tl); ph.dau.push(k); var den = Number(dan[1] || dan[2]); ph.den = den || 0; continue; }
      if (la(k, 'p') && LOI_GIAI.test(s)) q.giai = true;
      q.khoi.push(k);
    }
    /* Sau HẾT: nếu còn bảng đáp án thì tách riêng */
    if (R.cuoi.length > 1) { var bd = R.cuoi.findIndex(function (z, j) { return j && la(z, 'p') && /đáp\s*án/i.test(chu(z)) && chu(z).length < 80; }); if (bd < 0) bd = R.cuoi.findIndex(function (z, j) { return j && la(z, 'tbl') && capDa(chuKhoi(z)).n >= 5; }); if (bd > 0) { R.dapAn = R.cuoi.slice(bd).concat(R.dapAn); R.cuoi = R.cuoi.slice(0, bd); } }
    R.cau.forEach(function (z, j) { z.i = j; docCau(z, so); });
    ganBangDa(R);
    /* Câu Đúng/Sai không có dấu nào trong khi đề có đánh dấu ở câu khác: để thầy cô xác nhận */
    return R;
  }
  function xongPA(q) { if (q._xong) return true; var n = 0, a = 0; q.khoi.forEach(function (k) { cacDoan(k).forEach(function (p) { var s = chu(p); n += timPA(s, n).length; if (/^\s*\*?\s*[a-d]\s*[)]/.test(s)) a++; if (DAP.test(s) || LOI_GIAI.test(s)) q._xong = true; }); }); if (n >= 3 || a >= 4) q._xong = true; return !!q._xong; }
  function chuKhoi(k) { return la(k, 'p') ? chu(k) : Array.from(k.getElementsByTagNameNS(W, 'tr')).map(function (r) { return Array.from(r.children).filter(function (c) { return la(c, 'tc'); }).map(function (c) { return cacDoan(c).map(chu).join(' '); }).join(' | '); }).join('\n'); }
  function capDa(s) { var d = {}, n = 0; s.replace(/(?:^|[^\d.,])(\d{1,3})[ \t\u00a0]*[.\-–:)|]?[ \t\u00a0]*([A-D])(?![\wÀ-ỹ])/g, function (_, a, c) { if (d[a] === undefined) { d[a] = 'ABCD'.indexOf(c); n++; } }); return { d: d, n: n }; }
  function ganBangDa(R) {
    var can = R.cau.filter(function (q) { return q.t === 'mc' && q.a === null; }); if (!can.length || !R.dapAn.length) return;
    var vb = R.dapAn.map(chuKhoi).join('\n'), x = capDa(vb);
    /* Bảng hai hàng: hàng số câu, hàng chữ cái */
    R.dapAn.forEach(function (k) { if (!la(k, 'tbl')) return; var h = chuKhoi(k).split('\n').map(function (r) { return r.split('|').map(function (c) { return c.trim(); }); }); for (var i = 0; i + 1 < h.length; i++) h[i].forEach(function (c, j) { var m = c.match(/^(?:câu\s*)?(\d{1,3})\.?$/i), v = (h[i + 1][j] || '').match(/^([A-D])$/); if (m && v && x.d[m[1]] === undefined) { x.d[m[1]] = 'ABCD'.indexOf(v[1]); x.n++; } }); });
    var dung = {}; can.forEach(function (q, i) { var n = q.dau.so || i + 1; if (!dung[n] && x.d[n] !== undefined) { q.a = x.d[n]; dung[n] = 1; q.tuBang = true; } });
  }
  function docCau(q, so) {
    var ps = [], bo = false; q.bo = []; q.pa = []; q.y = []; q.a = null; q.sa = null; q.coDinh = q.phan.tuLuan;
    q.khoi.forEach(function (k, ki) {
      if (ki && la(k, 'p') && LOI_GIAI.test(chu(k))) bo = true;
      if (bo) { q.bo.push(k); var ch = chuKhoi(k).match(/chọn\s*(?:đáp\s*án\s*|phương\s*án\s*)?:?\s*([A-D])\b/i); if (ch && q.a === null) q.a = 'ABCD'.indexOf(ch[1].toUpperCase()); return; }
      if (ki && la(k, 'p')) { var m = chu(k).match(DAP); if (m) { q.bo.push(k); q.dap = m[1].trim().replace(/\.$/, ''); return; } }
      cacDoan(k).forEach(function (p) { ps.push(p); });
    });
    var stem = '', xong = 0;
    ps.forEach(function (p, i) {
      var s = chu(p), bd = i === 0 ? q.dau.nd : 0, n = i ? so(p) : null, che = bd ? ' '.repeat(bd) + s.slice(bd) : s;
      if (n && n.f === 'upperLetter' && q.pa.length < 6 && s.trim()) { q.pa.push({ p: p, dau: 0, nd: 0, cuoi: s.replace(/\s+$/, '').length, sao: false, chu: s.trim() }); return; }
      if (n && n.f === 'lowerLetter' && !q.pa.length && q.y.length < 4 && s.trim()) { q.y.push({ p: p, dau: 0, nd: 0, cuoi: s.replace(/\s+$/, '').length, chu: s.trim() }); return; }
      var ds = timPA(che, q.pa.length);
      if (ds.length && !(q.y.length && !q.pa.length)) { if (che.slice(0, ds[0].dau).trim()) { if (q.pa.length) { q.pa[q.pa.length - 1].chu += ' ' + che.slice(0, ds[0].dau).trim(); q.dai = true; } else stem += ' ' + che.slice(0, ds[0].dau).trim(); } ds.forEach(function (x) { q.pa.push({ p: p, dau: x.dau, nd: x.nd, cuoi: x.cuoi, sao: x.sao, chu: s.slice(x.nd, x.cuoi) }); }); return; }
      var m = !q.pa.length && che.match(/^(\s*)(\*?)\s*([a-d])\s*[).]\s*/);
      if (m && 'abcd'.indexOf(m[3]) === q.y.length) { var c = s.replace(/\s+$/, ''), e = c.match(/\s*[(\[]\s*(đúng|sai|đ|s|t|f)\s*[)\]]\s*\.?$/i); q.y.push({ p: p, dau: m[1].length, nd: m[0].length, cuoi: e ? e.index : c.length, het: c.length, sao: !!m[2], v: e ? /^(đ|t)/i.test(e[1]) : undefined, chu: s.slice(m[0].length, e ? e.index : c.length) }); return; }
      if (!s.trim()) return;
      if (q.pa.length || q.y.length) { q.dai = true; var L = q.pa.length ? q.pa : q.y; L[L.length - 1].chu += ' ' + s.trim(); } else stem += ' ' + (i ? s : s.slice(bd)).trim();
    });
    q.chu = stem.trim();
    if (q.pa.length >= 2) { q.t = 'mc'; q.y = []; } else if (q.y.length >= 2 && q.y.length <= 6) { q.t = 'tf'; q.pa = []; } else { q.t = 'sa'; q.pa = []; q.y = []; if (q.dap) q.sa = q.dap; }
    if (q.phan.tuLuan && q.t === 'sa') q.t = 'tl';
    /* Đổi vị trí chữ thành nút XML: xử lí từ phải sang trái để vị trí không lệch */
    var L = q.t === 'mc' ? q.pa : q.y;
    L.slice().reverse().forEach(function (x) {
      if (x.het > x.cuoi) doan(x.p, x.cuoi, x.het).nut.forEach(function (n) { n.setAttribute('data-bx', 'bo'); });
      var nd = doan(x.p, x.nd, x.cuoi), nh = doan(x.p, x.dau, x.nd); x.nut = nd.nut; x.nhan = nh.nut;
    });
    /* Tìm đáp án theo dấu hiệu: dấu *, gạch chân, tô màu, tô nền, in đậm */
    L.forEach(function (x) { x.dn = dangRun(x.nhan); x.dd = dangRun(x.nut); });
    if (q.t === 'mc') {
      var cach = [[function (x) { return x.sao; }, []], [function (x) { return x.dn.u; }, ['u']], [function (x) { return x.dd.uAll; }, ['u']], [function (x) { return x.dn.hl || x.dd.hl; }, ['highlight', 'shd']]], k = -1, bo2 = [];
      for (var j = 0; j < cach.length && k < 0; j++) { k = motMinh(L.map(cach[j][0])); bo2 = cach[j][1]; }
      if (k < 0) { k = khac(L.map(function (x) { return x.dn.co ? x.dn.mau || '-' : '-'; })); if (k < 0) k = khac(L.map(function (x) { return x.dd.co ? x.dd.mau || '-' : '-'; })); bo2 = ['color']; }
      if (k < 0) { k = motMinh(L.map(function (x) { return x.dd.b; })); bo2 = ['b', 'bCs']; if (k < 0) k = motMinh(L.map(function (x) { return x.dn.b; })); }
      if (k >= 0) { q.a = k; q.boDang = bo2; } else if (q.dap && /^[A-D]$/i.test(q.dap)) q.a = 'ABCD'.indexOf(q.dap.toUpperCase());
      if (q.dai) q.coDinh = true;
      if (De.giuThuTu(L.map(function (x) { return x.chu; }))) q.coDinh = true;
    } else if (q.t === 'tf') {
      if (L.every(function (x) { return x.dn.mau === L[0].dn.mau; })) L.forEach(function (x) { x.dn.mau = ''; }); if (L.every(function (x) { return x.dd.mau === L[0].dd.mau; })) L.forEach(function (x) { x.dd.mau = ''; });
      var co = L.map(function (x) { return x.v !== undefined ? x.v : x.sao || x.dn.u || x.dn.hl || x.dd.hl || x.dd.uAll || (x.dn.mau && x.dn.mau !== '') || (x.dd.mau && x.dd.mau !== '') ? true : null; }), v = q.dap && q.dap.replace(/[a-d]\s*[).]|[\s,;–-]/gi, '').split('').filter(function (z) { return /[đsdtf]/i.test(z); });
      if (v && v.length === L.length) co = v.map(function (z) { return /[đdt]/i.test(z); });
      else if (co.some(function (z) { return z === true; })) co = co.map(function (z) { return z === null ? false : z; });
      q.a = co; q.boDang = ['u', 'highlight', 'color'];
      if (q.dai) q.coDinh = true;
    } else if (q.t === 'sa' && !q.sa) q.sa = '';
  }

  /* ---------- Sinh một mã đề ---------- */
  function boSectPr(R) {
    /* Ngắt phần (hai cột, khổ ngang) nằm trong câu hỏi: giữ đúng vị trí, không chạy theo câu */
    R.phan.forEach(function (ph) { ph.ngat = {}; ph.cau.forEach(function (q, i) { q.khoi.forEach(function (k) { var pp = la(k, 'p') && con(k, 'pPr'), sp = pp && con(pp, 'sectPr'); if (!sp) return; var p = R.body.ownerDocument.createElementNS(W, 'w:p'), n = R.body.ownerDocument.createElementNS(W, 'w:pPr'); n.appendChild(sp); p.appendChild(n); ph.ngat[i] = p; }); }); });
  }
  function doiCho(L, pv) {
    var mocs = L.map(function (x) { var m = x.p.ownerDocument.createElementNS(W, 'w:r'); if (x.nut.length) x.p.insertBefore(m, x.nut[0]); else if (x.nhan.length) x.p.insertBefore(m, x.nhan[x.nhan.length - 1].nextSibling); else x.p.appendChild(m); return m; });
    pv.forEach(function (k, i) { L[k].nut.forEach(function (n) { mocs[i].parentNode.insertBefore(n, mocs[i]); }); });
    mocs.forEach(function (m) { m.remove(); });
  }
  function xoaMa(q) {
    (q.t === 'mc' ? q.pa : q.y).forEach(function (x, i) {
      if (x.sao) x.nhan.forEach(function (n) { if (la(n, 'r') && la(n.lastElementChild, 't')) n.lastElementChild.textContent = n.lastElementChild.textContent.replace('*', ''); });
      if (!q.boDang || !(q.t === 'tf' || i === q.goc)) return;
      /* Chỉ gỡ đúng dấu đáp án; phần gạch chân, tô màu vốn có của đề (ví dụ câu phát âm) phải giữ lại,
         và nhãn, chữ của phương án đúng phải giống hệt các phương án còn lại để không lộ đáp án. */
      var kia = q.t === 'mc' ? q.pa[i ? 0 : 1] : null;
      nhuKia(x.nhan, q.boDang, kia && kia.nhan);
      if (q.t === 'mc') { var goBo = q.boDang.filter(function (t) { return t === 'u' ? x.dd.uAll && !kia.dd.uAll : t === 'color' ? x.dd.mau !== kia.dd.mau : true; }); nhuKia(x.nut, goBo, kia.nut); }
      else boDang(x.nut, q.boDang.filter(function (t) { return t !== 'u' || x.dd.uAll; }));
      if (!x.nhan.length) { var pp = con(x.p, 'pPr'), rp = pp && con(pp, 'rPr'); if (rp) q.boDang.forEach(function (t) { var c = con(rp, t); if (c) c.remove(); }); }
    });
    q.khoi.forEach(function (k) { Array.from(k.querySelectorAll('[data-bx]')).forEach(function (n) { n.remove(); }); });
  }
  function ghiMa(P, R, ma) {
    var co = 0;
    function doi(p) { chuan(p); var s = chu(p), m = s.match(/mã\s*đề(?:\s*thi)?\s*[:.]?\s*/i); if (!m) return; var tu = m.index + m[0].length, z = s.slice(tu).match(/^(\d+|[.…_]{2,})/); thayChu(p, tu, tu + (z ? z[0].length : 0), (z || /\s$/.test(m[0]) ? '' : ' ') + ma); co++; }
    R.dau.concat(R.phan[0] ? R.phan[0].dau : []).forEach(function (k) { Array.from(la(k, 'p') ? [k] : []).concat(Array.from(k.getElementsByTagNameNS(W, 'p'))).forEach(doi); });
    var phu = {}; Object.keys(P.tep).forEach(function (t) { if (!/^word\/(header|footer)\d*\.xml$/.test(t)) return; var d = P.doc(VP.chu(P.tep[t])), n = co; Array.from(d.getElementsByTagNameNS(W, 'p')).forEach(doi); if (co > n) phu[t] = new XMLSerializer().serializeToString(d); });
    return { co: co, phu: phu };
  }
  /* P = { tep, doc(chuỗi)→XML, so, xml }, tl = đáp án đã xác nhận theo thứ tự câu gốc */
  async function taoMa(P, tl, o, ma) {
    var d = P.doc(P.xml), R = phanTich(d, P.so), da = [], nhan = [], body = R.body;
    boSectPr(R);
    var soPhan = R.phan.filter(function (x) { return x.kieu === 'de'; }).length > 1, tp = 0, dem = 0;
    var ds = R.dau.slice();
    R.phan.forEach(function (ph) {
      if (ph.kieu === 'de') { tp++; if (soPhan) dem = 0; }
      ph.dau.forEach(function (k) { ds.push(k); });
      var goc = ph.cau.map(function (q) { return q.dau.so; }), thu = o.cau && !ph.tuLuan ? U.shuffle(ph.cau) : ph.cau;
      thu.forEach(function (q) { var a = tl[q.i]; q.goc = q.t === 'mc' && q.boDang ? q.a : -1; if (a !== undefined) { if (q.t === 'sa') q.sa = a; else q.a = a; } if (q.a === undefined) q.a = null; xoaMa(q); });
      var mc = thu.filter(function (q) { return q.t === 'mc'; }), pv = o.pa ? De.xepDapAn(mc.map(function (q) { return { n: q.pa.length, a: q.a === null ? undefined : q.a, giu: q.coDinh }; })) : [];
      mc.forEach(function (q, i) { if (pv[i]) { doiCho(q.pa, pv[i]); if (q.a !== null) q.a = pv[i].indexOf(q.a); } });
      if (o.y) thu.forEach(function (q) { if (q.t !== 'tf' || q.coDinh) return; var p = U.shuffle(q.y.map(function (_, i) { return i; })); doiCho(q.y, p); q.a = p.map(function (k) { return q.a[k]; }); });
      thu.forEach(function (q, i) {
        if (!q.dau.tuDong && goc[i] !== undefined) thayChu(q.khoi[0], q.dau.tu, q.dau.tu + q.dau.dai, String(goc[i]));
        q.khoi.forEach(function (k) { if (q.bo.indexOf(k) < 0) ds.push(k); }); if (ph.ngat[i]) ds.push(ph.ngat[i]);
        dem++; if (q.t !== 'tl') { da.push(q.t === 'mc' ? (q.a === null ? '?' : CHU[q.a]) : q.t === 'tf' ? q.a.map(function (v) { return v === null ? '?' : v ? 'Đ' : 'S'; }).join('') : q.sa || '?'); nhan.push((soPhan ? De.LA_MA[Math.max(0, tp - 1)] + '.' : '') + (goc[i] || dem)); }
      });
    });
    ds = ds.concat(R.cuoi);
    while (body.firstChild) body.removeChild(body.firstChild);
    ds.forEach(function (k) { body.appendChild(k); });
    var g = ghiMa(P, R, ma);
    if (!g.co) { var p = d.createElementNS(W, 'w:p'); body.insertBefore(p, body.firstChild); var mau = P.doc('<x xmlns:w="' + W + '"><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:b/></w:rPr><w:t>Mã đề ' + ma + '</w:t></w:r></x>').documentElement; Array.from(mau.children).forEach(function (c) { p.appendChild(d.importNode(c, true)); }); }
    if (R.sect) body.appendChild(R.sect);
    var xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + new XMLSerializer().serializeToString(d.documentElement);
    var files = Object.keys(P.tep).map(function (t) { return { ten: t, data: t === 'word/document.xml' ? xml : g.phu[t] ? '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + g.phu[t].replace(/^<\?xml[^>]*\?>\s*/, '') : P.tep[t] }; });
    return { ma: ma, da: da, nhan: nhan, docx: await VP.zip(files) };
  }
  async function moTep(buf) {
    var tep = await VP.unzip(buf); if (!tep['word/document.xml']) throw new Error('Tệp này không phải Word .docx.');
    var doc = function (s) { return new DOMParser().parseFromString(s, 'application/xml'); };
    var P = { tep: tep, doc: doc, xml: VP.chu(tep['word/document.xml']) }; P.so = docSo(tep, doc);
    var R = phanTich(doc(P.xml), P.so);
    P.cau = R.cau.map(function (q, i) { return { i: i, t: q.t, so: q.dau.so || i + 1, chu: q.chu, pa: (q.t === 'mc' ? q.pa : q.y).map(function (x) { return x.chu; }), a: q.t === 'sa' ? q.sa : q.a, coDinh: q.coDinh, phan: R.phan.indexOf(q.phan) }; });
    P.phan = R.phan.map(function (x) { return { kieu: x.kieu, n: x.cau.length, tuLuan: x.tuLuan, ten: x.dau.length ? chuKhoi(x.dau[0]).trim().slice(0, 90) : '' }; });
    P.boDa = R.dapAn.length > 0; P.boGiai = R.cau.some(function (q) { return q.bo.length; });
    return P;
  }

  /* ---------- Đề mẫu để tải về thử ---------- */
  function deMau() {
    var r = VP.run, p = VP.p, T = [284, 2720, 5100, 7480], u = function (t, d) { return r(t, d ? { b: 1, u: 1 } : { b: 1 }); };
    function mc(n, q, o, a) { return p(r('Câu ' + n + '. ', { b: 1 }) + VP.runs(q), { tr: 80 }) + p(o.map(function (t, k) { return r('\t', {}) + u(CHU[k] + '.', k === a) + r(' ', {}) + VP.runs(t); }).join(''), { t: T }); }
    function tf(n, q, o) { return p(r('Câu ' + n + '. ', { b: 1 }) + VP.runs(q), { tr: 80 }) + o.map(function (t, k) { return p(u('abcd'[k] + ')', t[1]) + r(' ', {}) + VP.runs(t[0]), { l: 284 }); }).join(''); }
    return VP.docx(VP.bang([[p(r('SỞ GD&ĐT ………………', {}), { c: 1, s: 0 }) + p(r('TRƯỜNG ………………', { b: 1 }), { c: 1, s: 0 }), p(r('KIỂM TRA CUỐI HỌC KÌ I', { b: 1 }), { c: 1, s: 0 }) + p(r('Môn: Toán 12', { b: 1 }), { c: 1, s: 0 }) + p(r('Mã đề: 000', { b: 1 }), { c: 1, s: 0 })]], { rong: [4300, 5450] }) + p(r('Họ và tên: ……………………………………… Lớp: …………', {}), { tr: 160 }) +
      p(r('PHẦN I. Câu trắc nghiệm nhiều phương án lựa chọn. ', { b: 1 }) + r('Thí sinh trả lời từ câu 1 đến câu 4. Mỗi câu hỏi thí sinh chỉ chọn một phương án.', {}), { tr: 120 }) +
      mc(1, 'Hàm số y = x³ − 3x² nghịch biến trên khoảng nào?', ['(−∞; 0)', '(0; 2)', '(2; +∞)', '(−∞; +∞)'], 1) + mc(2, 'Tiệm cận ngang của đồ thị hàm số y = (2x + 1)/(x − 1) là', ['y = 2', 'y = 1', 'x = 1', 'x = 2'], 0) + mc(3, 'Trong không gian Oxyz, độ dài của vectơ a\u20D7 = (2; −1; 2) bằng', ['9', '5', '1', '3'], 3) + mc(4, 'Họ nguyên hàm của hàm số f(x) = 2x là', ['2 + C', '2x^{2} + C', 'x^{2} + C', 'x + C'], 2) +
      p(r('PHẦN II. Câu trắc nghiệm đúng sai. ', { b: 1 }) + r('Thí sinh trả lời từ câu 1 đến câu 2. Trong mỗi ý a), b), c), d) ở mỗi câu, thí sinh chọn đúng hoặc sai.', {}), { tr: 120 }) +
      tf(1, 'Cho hàm số f(x) = x³ − 3x + 2.', [['f\'(x) = 3x² − 3.', true], ['Hàm số đồng biến trên khoảng (−1; 1).', false], ['Giá trị cực đại của hàm số bằng 4.', true], ['Đồ thị hàm số đi qua điểm (0; 2).', true]]) + tf(2, 'Gieo một con xúc xắc cân đối.', [['Không gian mẫu có 6 phần tử.', true], ['Xác suất ra mặt 6 chấm là 1/3.', false], ['Xác suất ra số chấm chẵn là 1/2.', true], ['Xác suất ra mặt 7 chấm là 1/7.', false]]) +
      p(r('PHẦN III. Câu trắc nghiệm trả lời ngắn. ', { b: 1 }) + r('Thí sinh trả lời từ câu 1 đến câu 2.', {}), { tr: 120 }) +
      p(r('Câu 1. ', { b: 1 }) + r('Giá trị lớn nhất của hàm số y = −x² + 4x + 1 trên đoạn [0; 3] bằng bao nhiêu?', {}), { tr: 80 }) + p(r('Đáp án: 5', {}), {}) + p(r('Câu 2. ', { b: 1 }) + r('Một hộp có 3 bi đỏ và 5 bi xanh. Số cách chọn 2 viên bi khác màu là bao nhiêu?', {}), { tr: 80 }) + p(r('Đáp án: 15', {}), {}) + p(r('––––– HẾT –––––', { b: 1 }), { c: 1, tr: 160 }), { co: 12 });
  }

  /* ---------- Giao diện ---------- */
  var T = null;
  function ve(el) {
    if (T) return veKq(el);
    el.innerHTML = '<label class="tha" id="tha"><input type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" id="tw-tep">' + icon('upload') + '<b>Chọn tệp Word .docx hoặc kéo thả vào đây</b><span>Tệp không gửi lên mạng, chỉ xử lí trên máy của thầy cô.</span></label><p class="err" id="tw-loi" role="alert"></p>' +
      '<div class="cols"><section class="card"><h2>Đề cần viết thế nào?</h2><ul class="points"><li>Mỗi câu bắt đầu bằng <b>Câu 1.</b>, <b>Câu 2.</b>… gõ tay hay đánh số tự động đều được.</li><li>Phương án ghi <b>A. B. C. D.</b> trên một dòng, hai dòng, bốn dòng hoặc trong bảng.</li><li>Đáp án đúng: <b><u>gạch chân</u></b> chữ cái, hoặc tô màu, hoặc để bảng đáp án ở cuối đề.</li><li>Câu Đúng/Sai: gạch chân ý đúng, hoặc ghi (Đ), (S) cuối ý. Câu trả lời ngắn: thêm dòng <b>Đáp án: 5</b>.</li><li>Có chữ <b>Mã đề</b> ở đầu trang, trang sẽ tự điền mã mới.</li></ul></section>' +
      '<section class="card"><h2>Trang giữ lại những gì?</h2><ul class="points"><li>Công thức MathType và Equation, hình vẽ, bảng, phông chữ, lề trang.</li><li>Thứ tự các phần I, II, III. Câu chỉ trộn trong phần của nó.</li><li>Nhóm câu dùng chung một đoạn dẫn vẫn đứng cạnh nhau.</li><li>Phương án kiểu "Cả A và B" không bị đảo.</li></ul><p>Đáp án, lời giải trong tệp gốc được gỡ khỏi đề phát cho học sinh.</p><div><button class="btn ghost" id="tw-mau">' + icon('download') + 'Tải đề mẫu để thử</button></div></section></div>';
    var inp = $('#tw-tep', el), tha = $('#tha', el);
    inp.onchange = function () { if (inp.files[0]) nhan(inp.files[0], el); };
    ['dragover', 'dragenter'].forEach(function (e) { tha.addEventListener(e, function (v) { v.preventDefault(); tha.classList.add('vao'); }); });
    ['dragleave', 'drop'].forEach(function (e) { tha.addEventListener(e, function (v) { v.preventDefault(); tha.classList.remove('vao'); }); });
    tha.addEventListener('drop', function (v) { var f = v.dataTransfer.files[0]; if (f) nhan(f, el); });
    $('#tw-mau', el).onclick = async function () { try { await VP.luu('De-mau-Bang-Xanh.docx', await deMau()); } catch (e) { App.fail(e); } };
  }
  async function nhan(f, el) {
    var loi = $('#tw-loi', el); loi.textContent = '';
    if (/\.doc$/i.test(f.name)) { loi.textContent = 'Đây là tệp .doc cũ. Thầy cô mở bằng Word, chọn Lưu thành, kiểu .docx rồi chọn lại.'; return; }
    try {
      var P = await moTep(await f.arrayBuffer());
      if (!P.cau.length) { loi.textContent = 'Chưa thấy câu hỏi nào. Mỗi câu cần bắt đầu bằng "Câu 1.", "Câu 2."… Thầy cô tải đề mẫu bên dưới để xem cách viết.'; return; }
      T = { ten: f.name.replace(/\.docx$/i, ''), P: P, tl: P.cau.map(function (q) { return Array.isArray(q.a) ? q.a.slice() : q.a; }), o: { so: 4, dau: '101', cau: true, pa: true, y: false } };
      veKq(el); window.scrollTo(0, 0);
    } catch (e) { console.error(e); loi.textContent = (e && e.message && /[À-ỹ]/.test(e.message)) ? e.message : 'Không đọc được tệp này. Thầy cô mở bằng Word, lưu lại thành .docx mới rồi thử lần nữa.'; }
  }
  function thieu(i) { var q = T.P.cau[i], a = T.tl[i]; return q.t === 'tl' ? false : q.t === 'mc' ? a === null || a === undefined : q.t === 'tf' ? a.some(function (v) { return v === null; }) : !String(a || '').trim(); }
  function vat(s) { return esc(s).replace(/\uFFFC+/g, '<i class="vat">công thức/hình</i>'); }
  function veKq(el) {
    var P = T.P, n = { mc: 0, tf: 0, sa: 0, tl: 0 }, o = T.o; P.cau.forEach(function (q) { n[q.t]++; });
    var tt = [['mc', 'nhiều lựa chọn'], ['tf', 'Đúng/Sai'], ['sa', 'trả lời ngắn'], ['tl', 'tự luận (giữ nguyên)']].filter(function (x) { return n[x[0]]; }).map(function (x) { return n[x[0]] + ' câu ' + x[1]; }).join(', ');
    var ct = P.cau.filter(function (q) { return q.coDinh && q.t === 'mc'; }).map(function (q) { return q.so; }), phan = -1;
    el.innerHTML = '<div class="td-hai"><div class="stack"><section class="card"><div class="card-head"><h2>' + esc(T.ten) + '</h2><button class="btn ghost sm" id="tw-khac">Chọn tệp khác</button></div><p>Đọc được <b>' + P.cau.length + ' câu</b>: ' + tt + '.' + (P.boDa ? ' Bảng đáp án cuối đề sẽ được gỡ khỏi đề phát.' : '') + (P.boGiai ? ' Lời giải và dòng đáp án trong câu cũng được gỡ.' : '') + '</p>' + (ct.length ? '<p class="muted small">Giữ nguyên thứ tự phương án ở câu ' + ct.slice(0, 12).join(', ') + (ct.length > 12 ? '…' : '') + ' vì có phương án kiểu "Cả A và B" hoặc phương án dài nhiều đoạn.</p>' : '') + '<div id="tw-tb"></div></section>' +
      '<section class="card"><h2>Kiểm tra đáp án</h2><p class="muted small">Bấm vào chữ cái để sửa nếu trang nhận nhầm.</p><ol class="tw-ds">' + P.cau.map(function (q, i) {
        var dau = q.phan !== phan && P.phan[q.phan].ten ? '<li class="tw-phan">' + vat(P.phan[q.phan].ten) + '</li>' : ''; phan = q.phan;
        return dau + '<li class="tw-c" data-c="' + i + '"><span class="tw-so">' + q.so + '</span><div><p>' + vat(q.chu.slice(0, 180) + (q.chu.length > 180 ? '…' : '')) + '</p><div class="tw-da">' + nutDa(q, i) + '</div></div></li>';
      }).join('') + '</ol></section></div>' +
      '<aside class="td-phai"><section class="card"><h2>Trộn mã đề</h2><div class="row2"><label class="field"><span>Số mã đề</span><input class="input" inputmode="numeric" id="tw-so" value="' + o.so + '"></label><label class="field"><span>Mã đầu tiên</span><input class="input" inputmode="numeric" id="tw-dau" value="' + esc(o.dau) + '"></label></div>' +
      [['cau', 'Trộn thứ tự câu trong từng phần'], ['pa', 'Trộn phương án A, B, C, D']].concat(n.tf ? [['y', 'Trộn các ý a, b, c, d của câu Đúng/Sai']] : []).map(function (c) { return '<label class="check"><input type="checkbox" data-x="' + c[0] + '"' + (o[c[0]] ? ' checked' : '') + '> ' + c[1] + '</label>'; }).join('') +
      '<button class="btn primary lg block" id="tw-tron">' + icon('tron') + 'Trộn và tải về</button><p class="muted small">Nhận một tệp .zip gồm các đề Word và bảng đáp án Excel, Word.</p></section></aside></div>';
    function bao() { var t = P.cau.filter(function (_, i) { return thieu(i); }).map(function (q) { return q.so; }); $('#tw-tb', el).innerHTML = t.length ? '<p class="callout warn">Còn ' + t.length + ' câu chưa rõ đáp án: ' + t.slice(0, 15).join(', ') + (t.length > 15 ? '…' : '') + '. Bấm chọn ở danh sách dưới, hoặc cứ trộn, bảng đáp án sẽ ghi dấu "?" ở các câu này.</p>' : '<p class="callout">Đã nhận đủ đáp án của mọi câu.</p>'; $$('.tw-c', el).forEach(function (c) { c.classList.toggle('thieu', thieu(Number(c.dataset.c))); }); }
    bao();
    $('.tw-ds', el).addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; var c = b.closest('.tw-c'), i = Number(c.dataset.c), q = P.cau[i], v = b.dataset.v; if (q.t === 'mc') T.tl[i] = Number(v); else { var k = Number(v.slice(1)); T.tl[i][k] = v[0] === 'd'; } $('.tw-da', c).innerHTML = nutDa(q, i); bao(); });
    $('.tw-ds', el).addEventListener('change', function (e) { var c = e.target.closest('.tw-c'); if (c && e.target.matches('input')) { T.tl[Number(c.dataset.c)] = e.target.value.trim(); bao(); } });
    $('#tw-khac', el).onclick = function () { T = null; ve(el); };
    $('#tw-so', el).onchange = function () { o.so = Math.max(1, Math.min(24, parseInt(this.value, 10) || 1)); this.value = o.so; };
    $('#tw-dau', el).onchange = function () { o.dau = (this.value.replace(/\D/g, '') || '101').slice(0, 6); this.value = o.dau; };
    $$('[data-x]', el).forEach(function (c) { c.onchange = function () { o[c.dataset.x] = c.checked; }; });
    $('#tw-tron', el).onclick = async function () {
      var b = this; b.disabled = true; b.innerHTML = icon('hourglass') + 'Đang trộn…'; await new Promise(function (r) { setTimeout(r, 30); });
      try { var kq = await App.TronWord.tron(T.P, T.tl, o); await VP.luu(De.tenTep(T.ten) + '-da-tron.zip', await VP.zip(await dongGoi(T.ten, kq))); U.toast('Đã trộn xong ' + kq.length + ' mã đề.', 'ok'); } catch (e) { console.error(e); U.toast('Chưa trộn được đề này. Thầy cô mở lại tệp bằng Word, lưu mới rồi thử lại.', 'bad'); }
      b.disabled = false; b.innerHTML = icon('tron') + 'Trộn và tải về';
    };
  }
  function nutDa(q, i) {
    var a = T.tl[i];
    if (q.t === 'tl') return '<span class="muted small">Câu tự luận</span>';
    if (q.t === 'mc') return q.pa.map(function (t, k) { return '<button data-v="' + k + '" class="' + (a === k ? 'on' : '') + '" aria-pressed="' + (a === k) + '"><b>' + CHU[k] + '</b>' + vat(t.slice(0, 40)) + '</button>'; }).join('');
    if (q.t === 'tf') return q.pa.map(function (t, k) { return '<span class="tw-y"><b>' + 'abcdef'[k] + ')</b> ' + vat(t.slice(0, 60)) + '<button data-v="d' + k + '" class="' + (a[k] === true ? 'on' : '') + '">Đúng</button><button data-v="s' + k + '" class="' + (a[k] === false ? 'on sai' : '') + '">Sai</button></span>'; }).join('');
    return '<label>Đáp án <input class="input sm" value="' + esc(a || '') + '" aria-label="Đáp án câu ' + q.so + '"></label>';
  }
  async function dongGoi(ten, kq) {
    var tep = kq.map(function (v) { return { ten: 'De-' + v.ma + '.docx', data: v.docx }; }), r = VP.run, p = VP.p, h = p(r('ĐÁP ÁN', { b: 1, sz: 28 }), { c: 1 }) + p(r(ten, { b: 1 }), { c: 1 });
    for (var c = 0; c < kq.length; c += 8) { var lo = kq.slice(c, c + 8); h += VP.bang([[p(r('Câu', { b: 1 }), { c: 1, s: 0 })].concat(lo.map(function (v) { return p(r(v.ma, { b: 1 }), { c: 1, s: 0 }); }))].concat(kq[0].nhan.map(function (t, k) { return [p(r(t, { b: 1 }), { c: 1, s: 0 })].concat(lo.map(function (v) { return p(r(v.da[k], {}), { c: 1, s: 0 }); })); })), { rong: [1000].concat(lo.map(function () { return Math.min(1700, Math.floor(8700 / lo.length)); })), vien: 1, dau: 1, giua: 1 }) + p('', {}); }
    tep.push({ ten: 'Dap-an.docx', data: await VP.docx(h, { co: 12 }) }, { ten: 'Dap-an.xlsx', data: await De.excelDapAn(kq) });
    return tep;
  }
  App.TronWord = {
    ve: ve, mo: moTep, deMau: deMau, dongGoi: dongGoi,
    tron: async function (P, tl, o) { var n = Math.max(1, Math.min(24, o.so || 1)), dau = parseInt(o.dau, 10) || 101, rong = String(o.dau || '101').length, ra = []; for (var i = 0; i < n; i++) ra.push(await taoMa(P, tl, o, String(dau + i).padStart(rong, '0'))); return ra; }
  };
})();
