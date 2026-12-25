/* Bảng Xanh – đọc và ghi tệp Word (.docx), Excel (.xlsx), Zip ngay trong trình duyệt.
   Không dùng thư viện ngoài, tệp của thầy cô không rời khỏi máy. */
(function () {
  'use strict';
  var TE = new TextEncoder(), TD = new TextDecoder('utf-8');
  var W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  function x(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''); }

  /* ---------- Zip ---------- */
  var BANG = null;
  function crc32(b) {
    var i, c, n;
    if (!BANG) { BANG = new Uint32Array(256); for (n = 0; n < 256; n++) { c = n; for (i = 0; i < 8; i++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; BANG[n] = c >>> 0; } }
    c = 0xFFFFFFFF; for (i = 0; i < b.length; i++) c = BANG[(c ^ b[i]) & 255] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  async function quaDong(b, dong) {
    var r = new Response(new Blob([b]).stream().pipeThrough(dong));
    return new Uint8Array(await r.arrayBuffer());
  }
  async function nen(b) { return window.CompressionStream ? quaDong(b, new CompressionStream('deflate-raw')) : null; }
  async function giaiNen(b) {
    if (!window.DecompressionStream) throw new Error('Trình duyệt này quá cũ để đọc tệp Word. Thầy cô mở bằng Chrome, Edge, Cốc Cốc hoặc Safari bản mới.');
    return quaDong(b, new DecompressionStream('deflate-raw'));
  }
  /* files: [{ ten, data: Uint8Array | chuỗi }] */
  async function zip(files) {
    var phan = [], muc = [], vt = 0, d = new Date();
    var gio = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), ng = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (var i = 0; i < files.length; i++) {
      var goc = typeof files[i].data === 'string' ? TE.encode(files[i].data) : files[i].data, ten = TE.encode(files[i].ten), crc = crc32(goc), ep = null;
      if (goc.length > 200 && !/\.(docx|xlsx|png|jpe?g|zip)$/i.test(files[i].ten)) { ep = await nen(goc); if (ep && ep.length >= goc.length) ep = null; }
      var data = ep || goc, h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, ep ? 8 : 0, true); h.setUint16(10, gio, true); h.setUint16(12, ng, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, goc.length, true); h.setUint16(26, ten.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, ep ? 8 : 0, true); c.setUint16(12, gio, true); c.setUint16(14, ng, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, goc.length, true); c.setUint16(28, ten.length, true); c.setUint32(42, vt, true);
      phan.push(new Uint8Array(h.buffer), ten, data); muc.push(new Uint8Array(c.buffer), ten); vt += 30 + ten.length + data.length;
    }
    var dai = muc.reduce(function (a, b) { return a + b.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, dai, true); e.setUint32(16, vt, true);
    var tat = phan.concat(muc, [new Uint8Array(e.buffer)]), ra = new Uint8Array(vt + dai + 22), p = 0;
    tat.forEach(function (b) { ra.set(b, p); p += b.length; });
    return ra;
  }
  async function unzip(buf) {
    var b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.length), i = b.length - 22, ra = {};
    while (i >= 0 && v.getUint32(i, true) !== 0x06054b50) i--;
    if (i < 0) throw new Error('Tệp này không phải Word .docx. Nếu là .doc cũ, thầy cô mở bằng Word rồi chọn Lưu thành .docx.');
    var n = v.getUint16(i + 10, true), p = v.getUint32(i + 16, true);
    for (var k = 0; k < n; k++) {
      if (v.getUint32(p, true) !== 0x02014b50) break;
      var kieu = v.getUint16(p + 10, true), cl = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), el = v.getUint16(p + 30, true), cm = v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
      var ten = TD.decode(b.subarray(p + 46, p + 46 + nl)), q = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), data = b.subarray(q, q + cl);
      if (!/\/$/.test(ten)) ra[ten] = kieu === 8 ? await giaiNen(data) : data.slice();
      p += 46 + nl + el + cm;
    }
    return ra;
  }

  /* ---------- Lưu tệp ---------- */
  function b64(b) { var s = '', i; for (i = 0; i < b.length; i += 8190) s += String.fromCharCode.apply(null, b.subarray(i, i + 8190)); return btoa(s); }
  var MIME = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', zip: 'application/zip' };
  function luu(ten, bytes) {
    var mime = MIME[ten.split('.').pop()] || 'application/octet-stream';
    if (window.BXApp && window.BXApp.guiAnh) return window.BXApp.guiAnh(ten, 'data:' + mime + ';base64,' + b64(bytes));
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes], { type: mime })); a.download = ten;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return Promise.resolve();
  }

  /* ---------- Chữ có định dạng của Bảng Xanh → đoạn chạy (run) của Word ----------
     **đậm**, x^{2}, x^(2), H_{2}O, x_1, vectơ (chữ + U+20D7), xuống dòng */
  function rpr(o) {
    o = o || {};
    return '<w:rPr>' + (o.b ? '<w:b/><w:bCs/>' : '') + (o.i ? '<w:i/><w:iCs/>' : '') + (o.mau ? '<w:color w:val="' + o.mau + '"/>' : '') + (o.sz ? '<w:sz w:val="' + o.sz + '"/><w:szCs w:val="' + o.sz + '"/>' : '') + (o.u ? '<w:u w:val="single"/>' : '') + (o.va ? '<w:vertAlign w:val="' + o.va + '"/>' : '') + '</w:rPr>';
  }
  function run(t, o) {
    if (t === '') return '';
    return String(t).split('\n').map(function (dong, i) {
      return (i ? '<w:r>' + rpr(o) + '<w:br/></w:r>' : '') + dong.split('\t').map(function (m, k) { return (k ? '<w:r>' + rpr(o) + '<w:tab/></w:r>' : '') + (m ? '<w:r>' + rpr(o) + '<w:t xml:space="preserve">' + x(m) + '</w:t></w:r>' : ''); }).join('');
    }).join('');
  }
  function omVec(t) { return '<m:oMath><m:acc><m:accPr><m:chr m:val="\u20D7"/></m:accPr><m:e><m:r><m:rPr><m:nor/></m:rPr><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/></w:rPr><m:t>' + x(t) + '</m:t></m:r></m:e></m:acc></m:oMath>'; }
  /* Chữ thường là chữ Word bình thường; phân số, căn, tích phân, giới hạn, hệ, vectơ thành công thức của Word (sửa được), cùng phông Times New Roman */
  function runs(s, o) {
    o = o || {}; var CT = window.CT; return doan(CT.doc(String(s == null ? '' : s).replace(/\r/g, '')), o, { ng: CT.mon === 'toan' });
    function doan(ds, o, c) {
      return ds.map(function (n, i) {
        if (n.k === 't') return CT.chuNghieng(ds, i, c).map(function (x) { return run(x[0], x[1] ? Object.assign({}, o, { i: 1 }) : o); }).join('');
        if (n.k === 'b') return doan(n.c, Object.assign({}, o, { b: 1 }), c);
        if (n.k === 'mu' || n.k === 'chi') return doan(n.c, Object.assign({}, o, { va: n.k === 'mu' ? 'superscript' : 'subscript' }), { ng: c.ng, trong: 1 });
        if (n.k === 'url') return run(n.s, o);
        if (n.k === 'tp') return tichPhan(ds, i, c, o);
        return n.xong ? '' : '<m:oMath>' + CT.omml([n], { ng: c.ng, b: o.b }) + '</m:oMath>';
      }).join('');
    }
    /* ∫ kèm biểu thức tới hết dx nằm chung một công thức */
    function tichPhan(ds, i, c, o) {
      var sau = [], j = i + 1;
      for (; j < ds.length; j++) {
        var y = ds[j]; if (y.k === 't') { var m = y.s.match(/^[\s\S]*?d[a-zα-ω](?![a-zà-öø-ɏḁ-ỹ])/); if (m) { sau.push({ k: 't', s: m[0] }); ds[j] = { k: 't', s: y.s.slice(m[0].length) }; break; } if (/[;.,]\s/.test(y.s)) break; }
        if (y.k === 'tp') break; sau.push(y); ds[j] = { k: 't', s: '', xong: 1 }; if (y.k === 'ps' && /^d[a-z]$/.test((y.t[0] || {}).s || '')) break;
      }
      return '<m:oMath>' + CT.omml([ds[i]].concat(sau), { ng: c.ng, b: o.b }) + '</m:oMath>';
    }
  }

  /* Đoạn văn: o = { c: căn giữa, r: căn phải, j: căn đều, t: điểm dừng tab (twip), l: thụt trái, tr/s: cách trên/dưới, giu: dính đoạn sau, ngat: sang trang mới } */
  function p(noiDung, o) {
    o = o || {};
    return '<w:p><w:pPr>' + (o.giu ? '<w:keepNext/>' : '') + '<w:keepLines/>' + (o.ngat ? '<w:pageBreakBefore/>' : '') + (o.vach ? '<w:pBdr><w:top w:val="single" w:sz="4" w:space="6" w:color="888888"/></w:pBdr>' : '') + (o.t ? '<w:tabs>' + o.t.map(function (v) { return '<w:tab w:val="left" w:pos="' + v + '"/>'; }).join('') + '</w:tabs>' : '') +
      '<w:spacing w:before="' + (o.tr || 0) + '" w:after="' + (o.s === undefined ? 40 : o.s) + '"/>' + (o.l ? '<w:ind w:left="' + o.l + '"/>' : '') + (o.c || o.r || o.j ? '<w:jc w:val="' + (o.c ? 'center' : o.r ? 'right' : 'both') + '"/>' : '') + '</w:pPr>' + noiDung + '</w:p>';
  }
  /* Bảng: hang = mảng các hàng, mỗi ô là chuỗi XML các đoạn; o = { rong: [twip], vien: có kẻ, dau: hàng đầu tô nền } */
  function bang(hang, o) {
    var v = o.vien ? ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (k) { return '<w:' + k + ' w:val="single" w:sz="4" w:space="0" w:color="444444"/>'; }).join('') : '';
    return '<w:tbl><w:tblPr><w:tblW w:w="' + o.rong.reduce(function (a, b) { return a + b; }, 0) + '" w:type="dxa"/>' + (o.giua ? '<w:jc w:val="center"/>' : '') + (v ? '<w:tblBorders>' + v + '</w:tblBorders>' : '') + '<w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>' + o.rong.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' +
      hang.map(function (h, i) { return '<w:tr><w:trPr><w:cantSplit/>' + (o.dau && !i ? '<w:tblHeader/>' : '') + '</w:trPr>' + h.map(function (c, k) { return '<w:tc><w:tcPr><w:tcW w:w="' + o.rong[k] + '" w:type="dxa"/>' + (o.dau && !i ? '<w:shd w:val="clear" w:color="auto" w:fill="E4EFE8"/>' : '') + '<w:vAlign w:val="' + (o.vien ? 'center' : 'top') + '"/></w:tcPr>' + c + '</w:tc>'; }).join('') + '</w:tr>'; }).join('') + '</w:tbl>';
  }
  /* Hình SVG/PNG của trang → PNG nhúng vào Word */
  function hinhPng(src) {
    return new Promise(function (ok) {
      var im = new Image(), het = setTimeout(function () { ok(null); }, 8000);
      im.onload = function () {
        clearTimeout(het);
        try {
          var w = im.naturalWidth || 640, h = im.naturalHeight || 400, k = Math.max(1, Math.min(3, 1400 / w)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
          var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
          c.toBlob(function (bl) { if (!bl) return ok(null); bl.arrayBuffer().then(function (a) { ok({ data: new Uint8Array(a), w: w, h: h }); }); }, 'image/png');
        } catch (e) { ok(null); }
      };
      im.onerror = function () { clearTimeout(het); ok(null); };
      im.src = src;
    });
  }
  function hinhXml(id, rid, w, h) {
    var W = Math.min(w, 420), H = Math.round(h * W / w), cx = Math.round(W * 9525), cy = Math.round(H * 9525);
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="Hinh ' + id + '"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="' + id + '" name="Hinh ' + id + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  /* than: chuỗi XML thân tài liệu; o = { co: cỡ chữ (pt), hinh: [{data}], chan: chữ chân trang } */
  function docx(than, o) {
    o = o || {}; var sz = Math.round((o.co || 12) * 2), hinh = o.hinh || [];
    var ns = 'xmlns:w="' + W_NS + '" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"';
    var dau = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
    return zip([
      { ten: '[Content_Types].xml', data: dau + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>' },
      { ten: '_rels/.rels', data: dau + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
      { ten: 'word/_rels/document.xml.rels', data: dau + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' + hinh.map(function (h, i) { return '<Relationship Id="h' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/h' + (i + 1) + '.png"/>'; }).join('') + '</Relationships>' },
      { ten: 'word/styles.xml', data: dau + '<w:styles xmlns:w="' + W_NS + '"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Times New Roman" w:cs="Times New Roman"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/><w:lang w:val="vi-VN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="40" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>' },
      { ten: 'word/footer1.xml', data: dau + '<w:ftr ' + ns + '><w:p><w:pPr><w:jc w:val="right"/></w:pPr>' + run((o.chan ? o.chan + ' – ' : '') + 'Trang ', { sz: 20 }) + '<w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>' },
      { ten: 'word/document.xml', data: dau + '<w:document ' + ns + '><w:body>' + than + '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1021" w:right="1021" w:bottom="1021" w:left="1134" w:header="567" w:footer="510" w:gutter="0"/></w:sectPr></w:body></w:document>' }
    ].concat(hinh.map(function (h, i) { return { ten: 'word/media/h' + (i + 1) + '.png', data: h.data }; })));
  }

  /* ---------- Excel: trang = [{ ten, hang: [[ô]], rong: [độ rộng cột] }], hàng đầu in đậm ---------- */
  function cot(n) { var s = ''; n++; while (n) { var d = (n - 1) % 26; s = String.fromCharCode(65 + d) + s; n = (n - 1 - d) / 26; } return s; }
  function xlsx(trang) {
    var dau = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    var tep = [
      { ten: '[Content_Types].xml', data: dau + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + trang.map(function (t, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { ten: '_rels/.rels', data: dau + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { ten: 'xl/workbook.xml', data: dau + '<workbook xmlns="' + M + '" xmlns:r="' + R + '"><sheets>' + trang.map(function (t, i) { return '<sheet name="' + x(t.ten) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { ten: 'xl/_rels/workbook.xml.rels', data: dau + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + trang.map(function (t, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (trang.length + 1) + '" Type="' + R + '/styles" Target="styles.xml"/></Relationships>' },
      { ten: 'xl/styles.xml', data: dau + '<styleSheet xmlns="' + M + '"><fonts count="2"><font><sz val="12"/><name val="Times New Roman"/></font><font><b/><sz val="12"/><name val="Times New Roman"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE4EFE8"/></patternFill></fill></fills><borders count="2"><border/><border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/></border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ];
    trang.forEach(function (t, i) {
      tep.push({ ten: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: dau + '<worksheet xmlns="' + M + '"><sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="1" topLeftCell="B2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews><cols>' + (t.rong || []).map(function (w, k) { return '<col min="' + (k + 1) + '" max="' + (k + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + t.hang.map(function (h, r) {
        return '<row r="' + (r + 1) + '">' + h.map(function (c, k) { var v = cot(k) + (r + 1), s = r && k ? 1 : 2; return typeof c === 'number' ? '<c r="' + v + '" s="' + s + '"><v>' + c + '</v></c>' : '<c r="' + v + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + x(c) + '</t></is></c>'; }).join('') + '</row>';
      }).join('') + '</sheetData></worksheet>' });
    });
    return zip(tep);
  }

  window.VP = { W_NS: W_NS, zip: zip, unzip: unzip, nen: nen, giaiNen: giaiNen, luu: luu, x: x, run: run, runs: runs, p: p, bang: bang, docx: docx, xlsx: xlsx, hinhPng: hinhPng, hinhXml: hinhXml, chu: function (b) { return TD.decode(b); }, byte: function (s) { return TE.encode(s); } };
})();
