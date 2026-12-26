/* Bảng Xanh – trình bày công thức toán. Bài học và câu hỏi viết bằng chữ thường dễ gõ: (x + 1)/(x − 2), √(x² + 1), ∫_{0}^{1}, x^{2n}, u⃗, { x + y = 1 ; x − y = 3 }.
   Tệp này đọc cách viết đó thành cây rồi vẽ ra HTML (trang web) hoặc OMML (Word): phân số có gạch ngang, căn có mái, tích phân có cận, hệ có ngoặc nhọn.
   Dùng chung cho trình duyệt và cho scripts/build-seo.js (Node). */
(function (goc) {
  'use strict';
  var MU = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '−', '⁼': '=', '⁽': '(', '⁾': ')', 'ⁿ': 'n', 'ⁱ': 'i', 'ᵃ': 'a', 'ᵇ': 'b', 'ᶜ': 'c', 'ᵈ': 'd', 'ᵉ': 'e', 'ᶠ': 'f', 'ᵍ': 'g', 'ʰ': 'h', 'ʲ': 'j', 'ᵏ': 'k', 'ˡ': 'l', 'ᵐ': 'm', 'ᵒ': 'o', 'ᵖ': 'p', 'ʳ': 'r', 'ˢ': 's', 'ᵗ': 't', 'ᵘ': 'u', 'ᵛ': 'v', 'ʷ': 'w', 'ˣ': 'x', 'ʸ': 'y', 'ᶻ': 'z', 'ᵅ': 'α', 'ᵝ': 'β', 'ᵞ': 'γ', 'ᵠ': 'φ', 'ᵀ': 'T', 'ᴬ': 'A', 'ᴮ': 'B', 'ᴺ': 'N', 'ᵁ': 'U' };
  var CHI = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '−', '₌': '=', '₍': '(', '₎': ')', 'ₐ': 'a', 'ₑ': 'e', 'ₕ': 'h', 'ᵢ': 'i', 'ⱼ': 'j', 'ₖ': 'k', 'ₗ': 'l', 'ₘ': 'm', 'ₙ': 'n', 'ₒ': 'o', 'ₚ': 'p', 'ᵣ': 'r', 'ₛ': 's', 'ₜ': 't', 'ᵤ': 'u', 'ᵥ': 'v', 'ₓ': 'x', 'ᵦ': 'β' };
  var RMU = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁼⁽⁾ⁿⁱᵃᵇᶜᵈᵉᶠᵍʰʲᵏˡᵐᵒᵖʳˢᵗᵘᵛʷˣʸᶻᵅᵝᵞᵠᵀᴬᴮᴺᵁ', RCHI = '₀₁₂₃₄₅₆₇₈₉₊₋₌₍₎ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦ';
  var HAM = ['sin', 'cos', 'tan', 'cot', 'log', 'ln', 'lg', 'lim', 'max', 'min', 'arcsin', 'arccos', 'arctan'];
  var MO = { ')': '(', ']': '[', '}': '{' }, DONG = { '(': ')', '[': ']', '{': '}' };
  /* Đơn vị đo giữ nguyên dạng m/s, km/h */
  var DV_TREN = /^(km|hm|dam|m|dm|cm|mm|nm|µm|μm|kg|hg|g|mg|tấn|tạ|yến|mol|N|kN|J|kJ|MJ|cal|kcal|W|kW|MW|V|mV|kV|A|mA|C|rad|vòng|lít|L|l|mL|ml|đồng|người|lần|bài|trang|nghìn|triệu|tr|MeV|eV|Wb|T|Hz|Ω)$/;
  var DV_DUOI = /^(h|s|giờ|phút|giây|ngày|tuần|tháng|năm|kg|g|mg|tấn|L|l|lít|mL|ml|m|dm|cm|mm|km|mol|K|C|°C|A|V|N|J|người|nuclôn|vòng|đêm|hộp|quyển|cái|chiếc|c)[²³]?$/;
  var CHINH_TA = /^(c\/k|k\/c|g\/gh|ng\/ngh|s\/x|x\/s|d\/gi|r\/d|d\/r|l\/n|n\/l|i\/y|y\/i|c\/q|a\/an|v\/d|t\/c)$/i;
  var CHU = /[A-Za-zĀāΑ-Ωα-ωϕϑµµℓ∞%‰°□△]/, DAU = /[\u0300-\u036f\u20d7]/, SO = /[0-9]/, VIET = /[À-ÖØ-öø-ÿĂ-ɏḀ-ỹ]/;
  function laMu(c) { return c && RMU.indexOf(c) >= 0; }
  function laChi(c) { return c && RCHI.indexOf(c) >= 0; }

  function dongNgoac(s, i) { var mo = s[i], d = DONG[mo], n = 0; for (var k = i; k < s.length; k++) { if (s[k] === mo) n++; else if (s[k] === d && !--n) return k; } return -1; }
  function moNgoac(s, i) { var d = s[i], mo = MO[d], n = 0; for (var k = i; k >= 0; k--) { if (s[k] === d) n++; else if (s[k] === mo && !--n) return k; } return -1; }
  function hamTruoc(s, p) { var m = s.slice(Math.max(0, p - 7), p).match(/(arcsin|arccos|arctan|sin|cos|tan|cot|log|ln|lg)$/); return m ? m[1].length : 0; }

  /* ---- Tìm tử số: đi lùi từ dấu / ---- */
  function lui(s, j) {
    var p = j, atom = 0;
    for (var v = 0; v < 24; v++) {
      var q = p - 1, c = s[q]; if (q < 0) break;
      if (laMu(c) || laChi(c) || c === "'" || c === '′' || c === '!' || DAU.test(c)) { p = q; continue; }
      if (c === '}') { var a = moNgoac(s, q); if (a > 0 && (s[a - 1] === '^' || s[a - 1] === '_')) { p = a - 1; continue; } break; }
      if (c === ')' || c === ']') { a = moNgoac(s, q); if (a < 0) break; p = a; atom++; if (s[p - 1] === '^') { p--; continue; } var h = hamTruoc(s, p); if (h) p -= h; continue; }
      if (c === '|' || c === '∣') { if (atom) break; a = s.lastIndexOf(c, q - 1); if (a < 0 || q - a > 40 || q - a < 2) break; p = a; atom++; continue; }
      if (SO.test(c)) {
        var m = s.slice(0, p).match(/(?:^|[^\d,.])(\d{1,3}(?:[ \u00a0]\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?)$/); if (!m) break;
        p -= m[1].length; atom++; if (s[p - 1] === '_') { p--; while (p > 0 && /[\p{L}\p{N}]/u.test(s[p - 1])) p--; } continue;
      }
      if (c === '√') { p = q; while (laMu(s[p - 1])) p--; atom++; continue; }
      if (CHU.test(c) || VIET.test(c)) {
        var e = q; while (e > 0 && (CHU.test(s[e - 1]) || DAU.test(s[e - 1]) || VIET.test(s[e - 1]))) e--;
        var tu = s.slice(e, p), f = tu.match(/(arcsin|arccos|arctan|sin|cos|tan|cot|log|ln|lg)$/);
        if (s[e - 1] === '_' && /[\p{L}\p{N}]/u.test(s[e - 2] || '')) { p = e - 1; continue; }
        if (VIET.test(tu) || (!f && /[a-z]{4,}/.test(tu)) || /[a-z]{3,}/.test(tu.replace(/arcsin|arccos|arctan|sin|cos|tan|cot|log|ln|lg/g, '')) ) { if (!DV_TREN.test(tu)) return -1; }
        p = e; atom++; continue;
      }
      if ((c === ' ' || c === '\u00a0') && atom === 1) { /* sin x, log_a b */
        var g = s.slice(Math.max(0, q - 12), q).match(/(?:^|[^\p{L}])((?:sin|cos|tan|cot|log|ln|lg)(?:[²³⁴ⁿ]|_[\p{L}\p{N}]|[₀-₉ₐ])*)$/u); if (g) { p = q - g[1].length; continue; }
      }
      break;
    }
    if (!atom) return -1;
    if (s[p - 1] === '√') { p--; while (laMu(s[p - 1])) p--; }
    return p;
  }
  /* ---- Tìm mẫu số: đi tới từ dấu / ---- */
  function toi(s, j) {
    var p = j + 1, atom = 0; if (/[−-]/.test(s[p]) && /[\dA-Za-z(√]/.test(s[p + 1] || '')) p++;
    for (var v = 0; v < 24 && p < s.length; v++) {
      var c = s[p], a, m = s.slice(p).match(/^(arcsin|arccos|arctan|sin|cos|tan|cot|log|ln|lg)(?![a-z]{2})/);
      if (m) { p += m[1].length; while (laMu(s[p]) || laChi(s[p])) p++; if (s[p] === '_') { p++; while (/[\p{L}\p{N}]/u.test(s[p] || '')) p++; } if ((s[p] === ' ' || s[p] === '\u00a0') && /[A-Za-zα-ω\d(]/.test(s[p + 1] || '')) p++; atom++; m = s.slice(p).match(/^(\d*[A-Za-zα-ω]|\d+°?)/); if (m) p += m[0].length; continue; }
      if (laMu(c) && s.slice(p).match(new RegExp('^[' + RMU + ']+√'))) { p++; continue; }
      if (atom && (laMu(c) || laChi(c) || c === "'" || c === '′' || c === '!' || DAU.test(c))) { p++; continue; }
      if (atom && (c === '^' || c === '_') && s[p + 1] === '{') { a = dongNgoac(s, p + 1); if (a < 0) break; p = a + 1; continue; }
      if (atom && c === '^' && s[p + 1] === '(') { a = dongNgoac(s, p + 1); if (a < 0) break; p = a + 1; continue; }
      if (atom && (c === '_' || c === '^') && /[\p{L}\p{N}]/u.test(s[p + 1] || '')) { p++; if (c === '^') p++; else while (/[\p{L}\p{N}]/u.test(s[p] || '')) p++; continue; }
      if (c === '√') { p++; atom++; if (s[p] !== '(' && s[p] !== '[') { m = s.slice(p).match(new RegExp('^(\\d+(?:,\\d+)?|[A-Za-zα-ωΑ-Ω][' + RMU + RCHI + ']*)')); if (m) p += m[0].length; } continue; }
      if (c === '(' || c === '[') { a = dongNgoac(s, p); if (a < 0) break; p = a + 1; atom++; continue; }
      if (c === '|' || c === '∣') { a = s.indexOf(c, p + 1); if (a < 0 || a - p > 40) break; if (atom) break; p = a + 1; atom++; continue; }
      if (SO.test(c)) { m = s.slice(p).match(/^(\d{1,3}(?:[ \u00a0]\d{3})+(?!\d)(?:,\d+)?|\d+(?:,\d+|\.\d+)?)/); p += m[0].length; atom++; continue; }
      if (CHU.test(c) || VIET.test(c)) {
        var e = p; while (e < s.length && (CHU.test(s[e]) || DAU.test(s[e]) || VIET.test(s[e]))) e++;
        var tu = s.slice(p, e); if (VIET.test(tu) || /[a-z]{3,}/.test(tu)) { if (!DV_DUOI.test(tu)) return -1; }
        p = e; atom++; continue;
      }
      break;
    }
    return atom ? p : -1;
  }
  function timPhanSo(s, trongCan) {
    var ds = [];
    for (var j = s.indexOf('/'); j >= 0; j = s.indexOf('/', j + 1)) {
      if (s[j + 1] === '/' || s[j - 1] === '/' || s[j - 1] === ' ' || s[j + 1] === ' ') continue;
      var a = lui(s, j), b = toi(s, j); if (a < 0 || b < 0) continue;
      if (s[a - 1] === '/' || (s[b] === '/' && s[b + 1] !== ' ')) { j = Math.max(j, b); continue; } // ngày tháng, nhịp thơ 2/2/2
      var tu = s.slice(a, j), mau = s.slice(j + 1, b), ca = tu + '/' + mau;
      if (/^\d{4}$/.test(tu) && /^\d{4}$/.test(mau)) continue;
      if (CHINH_TA.test(ca)) continue;
      if (/[a-z]{2}/.test(tu) && !/[\dA-Z(√Α-Ωα-ω²³⁴ⁿ₀-₉]/.test(ca) && !/^(sin|cos|tan|cot|ln|log)/.test(mau) && !DV_TREN.test(tu) && !HAM.some(function (h) { return tu.indexOf(h) === 0; }) && !/^[a-e]{2}\/[a-e]{2}$/.test(ca) && !/^(bv|ab|ad|bd|ae|be)\/\1$/.test(ca)) continue;
      var dvT = tu.replace(/[²³]$/, ''), dvM = mau.replace(/^\(|\)$/g, '').split(/[·.]/)[0];
      if (!trongCan && DV_TREN.test(dvT) && DV_DUOI.test(dvM)) {
        /* m/s, N/m là đơn vị; nhưng l/g, C/m trong công thức chữ thì vẫn là phân số */
        var tr = s.slice(Math.max(0, a - 14), a); if (!/[=·+−(]\s*$/.test(tr) || /[\d(,]\s*$/.test(tr) || /·$/.test(tr)) continue;
        if (/^(km|cm|mm|dm|kg|mg|mol|kJ|kW|kN|mL|đồng|người|lít|vòng|tấn|m)$/.test(dvT) && /^(h|s|giờ|phút|giây|năm|ngày|kg|L|lít|mol|người|km)/.test(dvM)) continue;
      }
      ds.push([a, b, j]);
    }
    return ds;
  }

  /* ---- Đọc chuỗi thành cây ---- */
  function bocNgoac(s) { s = s.trim(); if ((s[0] === '(' || s[0] === '[') && dongNgoac(s, 0) === s.length - 1) return s.slice(1, -1); return s; }
  var RVT = /^((?:[A-Z]'?){2}|[A-Za-z0][₀-₉]?'?)\u20D7/;
  function doc(s, o) {
    o = o || {}; var ra = [], dem = '', i = 0, ps = o.chu || o.phang ? [] : timPhanSo(s, o.can), m, a;
    ps.sort(function (x, y) { return x[0] - y[0] || y[1] - x[1]; });
    function xa() { if (dem) { ra.push({ k: 't', s: dem }); dem = ''; } }
    function them(n) { xa(); ra.push(n); }
    while (i < s.length) {
      var c = s[i];
      if (c === '*' && s[i + 1] === '*') { a = s.indexOf('**', i + 2); if (a > i + 2) { them({ k: 'b', c: doc(s.slice(i + 2, a), o) }); i = a + 2; continue; } }
      if (c === 'h' && (m = s.slice(i).match(/^https?:\/\/[^\s<>"']+/))) { var url = m[0].replace(/[.,;)]+$/, ''); them({ k: 'url', s: url }); i += url.length; continue; }
      var f = ps.find(function (x) { return x[0] === i; });
      if (f && !/^\*\*/.test(s.slice(i)) && s.slice(f[0], f[1]).split('**').length % 2) {
        them({ k: 'ps', t: doc(bocNgoac(s.slice(f[0], f[2])), o), m: doc(bocNgoac(s.slice(f[2] + 1, f[1])), o) }); i = f[1]; continue;
      }
      if (!o.chu) {
        if ((c >= 'A' && c <= 'z' || c === '0') && (m = s.slice(i).match(RVT)) && !/[A-Za-zÀ-ÖØ-öø-ɏḀ-ỹ]/.test(s[i - 1] || '')) { them({ k: 'vt', c: doc(m[1], { phang: 1 }) }); i += m[0].length; continue; }
        if (c === '√' || (laMu(c) && (m = s.slice(i).match(new RegExp('^([' + RMU + ']+)√'))))) {
          var bac = null, k = i; if (c !== '√') { bac = doi(m[1], MU); k += m[1].length; } k++;
          var trong = undefined; if (s[k] === '(' || s[k] === '[') { a = dongNgoac(s, k); if (a > 0) { trong = s.slice(k + 1, a); k = a + 1; } }
          if (trong === undefined) { m = s.slice(k).match(new RegExp('^(\\d+(?:,\\d+)?|[A-Za-zα-ωΑ-Ω□](?:\\([^()]*\\))?[' + RMU + RCHI + "'\u0304\u0305]*)")); if (m) { trong = m[0]; k += m[0].length; } }
          if (trong !== undefined) { them({ k: 'can', b: bac, c: doc(trong, Object.assign({}, o, { can: 1 })) }); i = k; continue; }
        }
        if (c === '∫' || c === '∑') {
          k = i + 1; var duoi = '', tren = '';
          for (var v = 0; v < 2; v++) {
            if (s[k] === '_' && s[k + 1] === '{') { a = dongNgoac(s, k + 1); duoi = s.slice(k + 2, a); k = a + 1; }
            else if (s[k] === '^' && s[k + 1] === '{') { a = dongNgoac(s, k + 1); tren = s.slice(k + 2, a); k = a + 1; }
            else if (laChi(s[k])) { while (laChi(s[k])) duoi += CHI[s[k++]]; }
            else if (laMu(s[k])) { while (laMu(s[k])) tren += MU[s[k++]]; }
          }
          them({ k: 'tp', d: c, a: duoi ? doc(duoi, { phang: 1 }) : null, b: tren ? doc(tren, { phang: 1 }) : null }); i = k; continue;
        }
        if (c === 'l' && (m = s.slice(i).match(/^lim\s*\(([a-zα-ω]\s*→\s*[^()]{1,8})\)\s*/)) && !/[A-Za-zÀ-ÖØ-öø-ɏḀ-ỹ]/.test(s[i - 1] || '')) { them({ k: 'lim', c: doc(m[1].trim(), { phang: 1 }) }); i += m[0].length; continue; }
        if (c === '{' && s[i + 1] === ' ' && (a = dongNgoac(s, i)) > 0 && /\s;\s/.test(s.slice(i, a))) { them({ k: 'he', c: s.slice(i + 1, a).split(/\s;\s/).map(function (d) { return doc(d.trim(), o); }) }); i = a + 1; continue; }
      }
      if (laMu(c)) { a = ''; while (laMu(s[i])) a += MU[s[i++]]; them({ k: 'mu', c: [{ k: 't', s: a }] }); continue; }
      if (laChi(c)) { a = ''; while (laChi(s[i])) a += CHI[s[i++]]; them({ k: 'chi', c: [{ k: 't', s: a }] }); continue; }
      if (c === '^' && /[{(]/.test(s[i + 1] || '')) { a = dongNgoac(s, i + 1); if (a > 0) { them({ k: 'mu', c: doc(s.slice(i + 2, a), { phang: 1 }) }); i = a + 1; continue; } }
      if (c === '^' && !o.chu && (m = s.slice(i + 1).match(/^(?:[A-Za-z]\([a-z]\)|[A-Za-z0-9α-ω])/)) && /[\p{L}\p{N})\]]/u.test(s[i - 1] || '')) { them({ k: 'mu', c: doc(m[0], { phang: 1 }) }); i += 1 + m[0].length; continue; }
      if (c === '_' && s[i + 1] === '{') { a = dongNgoac(s, i + 1); if (a > 0) { them({ k: 'chi', c: doc(s.slice(i + 2, a), { phang: 1 }) }); i = a + 1; continue; } }
      if (c === '_' && s[i + 1] !== '_' && s[i - 1] !== '_' && (m = s.slice(i + 1).match(/^[\p{L}\p{N}]+/u)) && /[\p{L}\p{N}°\u20d7]/u.test(s[i - 1] || '')) { them({ k: 'chi', c: [{ k: 't', s: m[0] }] }); i += 1 + m[0].length; continue; }
      dem += c; i++;
    }
    xa(); return ra;
  }
  function doi(s, B) { return s.split('').map(function (c) { return B[c] || c; }).join(''); }

  /* ---- Chữ nghiêng cho biến số (chỉ môn Toán): x, y, f(x), ax² ---- */
  var PHEP = /^[=+−·×:<>≤≥≠≈≃∈∉⇒⇔→↦±∓⊂⊃∪∩≡⊥∥∀∃∞,;.]*(?:\/\/|[=+−·×<>≤≥≠≈≃∈∉⇒⇔→↦±∓⊂∪∩≡⊥∥∀∃:])[=+−·×:<>≤≥≠≈≃∈∉⇒⇔→]*$/, DON_VI = /^(m|s|g|h|l|t|km|cm|mm|dm|hm|dam|kg|mg|ml|ha|đ|độ|rad|dx)$/;
  var DV = '(?:km|cm|mm|dm|hm|dam|kg|mg|ml|mol|ha|m|s|g|h|l|N|J|W|V|A|K|Pa)[²³]?', DON_VI_NGOAC = new RegExp('^\\(' + DV + '(?:[/·]' + DV + ')*\\)$'), DON_VI_GHEP = new RegExp('^' + DV + '(?:[/·]' + DV + ')+$');
  function nghieng(s, truoc, sau) {
    var T = s.split(/(\s+)/), ra = [], dem = '';
    function chu(w) { dem += w; } function ng(w) { if (dem) { ra.push([dem, 0]); dem = ''; } ra.push([w, 1]); }
    for (var i = 0; i < T.length; i++) {
      var w = T[i]; if (!w || /^\s+$/.test(w)) { chu(w); continue; }
      var tr = T[i - 2] || '', sa = T[i + 2] || '', dau = i === 0 && truoc, cuoi = i === T.length - 1 && sau, lo = w.replace(/[.,;:?!]+$/, '');
      var don = /^\(?[a-z]\)?$/.test(lo), nhan = (/^[a-h]\)$/.test(lo) && !PHEP.test(tr) && !/[([][^()\[\]]*[;,]$/.test(tr)) || (/^[a-d]$/.test(lo) && /^(ý|câu|phần|mục|Ý|Câu)$/.test(tr));
      var toan = false;
      if (/^d[xtuvy]$/.test(lo)) toan = true;
      else if (/^[a-z]{2,3}$/.test(lo) && (PHEP.test(tr) || PHEP.test(sa)) && !DON_VI.test(lo) && HAM.indexOf(lo) < 0 && !/^(ta|em|có|bao|hai|ba|sao|cho|khi|hay|tan|cot)$/.test(lo)) toan = true;
      else if (nhan || DON_VI_NGOAC.test(lo) || DON_VI_GHEP.test(lo) || VIET.test(w) || /[a-z]{4,}/.test(w)) toan = false;
      else if (don) {
        var so = /[\d°]$/.test(tr) || (i === 0 && truoc === 2), ngoac = /^\([msghlt]\)$/.test(lo);
        toan = !(so && DON_VI.test(lo.replace(/[()]/g, ''))) && !ngoac && !(/^y$/.test(lo) && /^(tế|học|tá|hệt|như|bác|nguyên)/.test(sa)) && !(lo === 'u' && /^(khối|bướu)$/.test(tr));
      } else toan = /[\d()=+−·|∣'′\[\]<>;,]/.test(w) || dau || cuoi;
      if (!toan) { chu(w); continue; }
      var re = /[A-Za-z]+/g, m, l = 0;
      while ((m = re.exec(w))) {
        var x = m[0]; chu(w.slice(l, m.index)); l = m.index + x.length;
        var donVi = DON_VI.test(x) && x !== 'dx' && (/\d$/.test(w.slice(0, m.index)) && /^(km|cm|mm|dm|kg|mg|ml|ha)$/.test(x) || (m.index === 0 && /[\d]$/.test(tr) && x !== 'dx'));
        if (/^[a-z]{1,3}$/.test(x) && HAM.indexOf(x) < 0 && !donVi && !/^(cm|km|mm|dm|kg|mg|ml|ha|ng|nh|ch|th|tr|ph|gh|gi|qu|hay|cho|khi|bao|hai|ba|sao|mod)$/.test(x) && !/[\u20d7]/.test(w[l] || '')) ng(x);
        else if (/^[a-z]?(sin|cos|tan|cot|log|ln)[a-z]$/.test(x)) { var h = x.match(/^([a-z]?)(sin|cos|tan|cot|log|ln)([a-z])$/); if (h[1]) ng(h[1]); chu(h[2]); ng(h[3]); }
        else chu(x);
      }
      chu(w.slice(l));
    }
    if (dem) ra.push([dem, 0]); return ra;
  }
  var KE = { mu: 1, chi: 1, ps: 1, can: 1, tp: 1, vt: 1 };
  function chuNghieng(ds, i, o) {
    var n = ds[i]; if (!o.ng) return [[n.s, 0]];
    var a = ds[i - 1], b = ds[i + 1], c = ds[i + 2];
    if (b && b.k === 'mu' && c && c.k === 't' && /^[)/]/.test(c.s)) { var dv = n.s.match(/^([\s\S]*)(\((?:[a-zA-Z]{1,3}[·/])*(?:km|cm|dm|mm|m|s))$/); if (dv) return (dv[1] ? chuNghieng([{ k: 't', s: dv[1] }], 0, o) : []).concat([[dv[2], 0]]); }
    return nghieng(n.s, a && KE[a.k] && !/^\s/.test(n.s) ? 1 : o.trong ? 1 : 0, b && KE[b.k] && !/\s$/.test(n.s) ? 1 : o.trong ? 1 : 0);
  }

  /* ---- Vẽ HTML ---- */
  var ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return ESC[c]; }); }
  /* Gom mỗi biểu thức liền mạch (x² − 3x + 2 = 0, v = s/t, H₂SO₄) vào một cụm .mt để cả cụm cùng một phông công thức */
  var TOAN_TU = /[=+−·×÷<>≤≥≠≈≃∈∉⊂⊃⊄∪∩⇒⇔→⇌∞±√△⊥]|\/\/|^:$/, MEM = /^(?:[\d.,;:%°()\[\]{}|∣'′!…?]|[A-Za-zĀāΑ-Ωα-ωϕµℓ□∅ℝℕℤℚ])+$/, RANH = /^[\s.,;:?!)–]+$/;
  function loaiTu(t) {
    var c = t.replace(/^[(“"]+|[.,;:?!)”"]+$/g, ''); if (!c) return /^[:=]$/.test(t) ? 2 : 1;
    if (VIET.test(c) || /[a-zđ]{4,}/i.test(c.replace(/sin|cos|tan|cot|log|lim/g, ''))) return 0;
    if (TOAN_TU.test(c) || DAU.test(c)) return 2;
    if (/^(sin|cos|tan|cot|log|ln|lim)/.test(c)) return 1;
    if (/^[a-z]{2,}$/i.test(c) && !DV_TREN.test(c) && !/^[A-Z]{2,4}$/.test(c)) return 0;
    return MEM.test(c) ? 1 : 0;
  }
  function cum(M) {
    /* M: [html, chữ, mạnh]; gom các mảnh không có khoảng trắng ở giữa thành từ, rồi gom các từ công thức đứng liền nhau */
    var tu = [], cu = null, i, j; M.forEach(function (m) { if (/^\s+$/.test(m[1])) { tu.push({ h: m[0], cach: 1 }); cu = null; } else { if (!cu) { cu = { h: '', t: '', m: 0 }; tu.push(cu); } cu.h += m[0]; cu.t += m[1]; if (m[2]) cu.m = 1; } });
    var ra = '', L = tu.map(function (x) { return x.cach ? -1 : x.m ? (/[À-ỹ]{1}/.test(x.t) && VIET.test(x.t) ? 0 : 2) : loaiTu(x.t); });
    tu.forEach(function (x, k) { if (/^tan[,.]?$/.test(x.t || '') && k > 1 && /^(hòa|không|ít|dễ|khó|độ|chất|đã|để|băng)$/i.test(tu[k - 2].t || '')) L[k] = 0; });
    for (i = 0; i < tu.length;) {
      if (L[i] < 1) { ra += tu[i].h; i++; continue; }
      j = i; var het = i, manh = 0; while (j < tu.length && L[j] !== 0) { if (L[j] > 0) { het = j; if (L[j] === 2) manh = 1; if (/[.,;:?!]$/.test(tu[j].t) && L[j] === 1 && !manh) break; } j++; }
      var s = tu.slice(i, het + 1).map(function (x) { return x.h; }).join(''), c = s.match(/([.,;:?!]*)$/)[1]; if (/&[a-z#\d]+;$/.test(s)) c = '';
      ra += manh ? '<span class="mt">' + s.slice(0, s.length - c.length) + '</span>' + c : s; i = het + 1;
    }
    return ra;
  }
  function html(ds, o) {
    if (!o.mt) return ve(ds, o);
    var M = [], to = Object.assign({}, o, { mt: 0 });
    for (var i = 0; i < ds.length; i++) {
      var n = ds[i];
      if (n.k === 't') chuNghieng(ds, i, to).forEach(function (x) { x[0].split(/(\s+)/).forEach(function (w) { if (w) M.push([x[1] ? '<i class="bn">' + esc(w) + '</i>' : esc(w), w, x[1]]); }); });
      else if (n.k === 'b') { M.push(['<b>' + html(n.c, o) + '</b>', 'đậm', 0]); }
      else if (n.k === 'url') M.push([ve([n], to), 'liên', 0]);
      else { var g = [n]; if (n.k === 'chi' && ds[i + 1] && ds[i + 1].k === 'mu') g.push(ds[++i]); M.push([ve(g, to), n.k === 'lim' ? 'x' : 'x', 1]); if (n.k === 'lim') M.push([' ', ' ', 0]); }
    }
    return cum(M);
  }
  function ve(ds, o) {
    var ra = '';
    for (var i = 0; i < ds.length; i++) {
      var n = ds[i], t = Object.assign({}, o, { trong: 1 }), sau = ds[i + 1];
      if (n.k === 't') ra += chuNghieng(ds, i, o).map(function (x) { return x[1] ? '<i class="bn">' + esc(x[0]) + '</i>' : esc(x[0]); }).join('');
      else if (n.k === 'b') ra += '<b>' + html(n.c, o) + '</b>';
      else if (n.k === 'url') ra += '<a href="' + esc(n.s) + '" target="_blank" rel="noopener">' + esc(n.s) + '</a>';
      else if (n.k === 'ps') ra += '<span class="ps"><span class="ps-t">' + html(n.t, t) + '</span><span class="ps-g">/</span><span class="ps-m">' + html(n.m, t) + '</span></span>';
      else if (n.k === 'can') ra += '<span class="can' + (coCao(n.c) ? ' cao' : '') + '">' + (n.b ? '<sup class="can-b">' + esc(n.b) + '</sup>' : '') + '<span class="can-d"><i>√</i></span><span class="can-t">' + html(n.c, t) + '</span></span>';
      else if (n.k === 'vt') ra += '<span class="vt">' + html(n.c, o) + '</span>';
      else if (n.k === 'lim') ra += '<span class="gh"><span>lim</span><span class="gh-d">' + html(n.c, t) + '</span></span> ';
      else if (n.k === 'tp') ra += '<span class="tp"><span class="tp-d">' + n.d + '</span>' + (n.a || n.b ? '<span class="tp-c"><span>' + (n.b ? html(n.b, t) : '') + '</span><span>' + (n.a ? html(n.a, t) : '') + '</span></span>' : '') + '</span>';
      else if (n.k === 'he') ra += '<span class="he">' + n.c.map(function (d) { return '<span>' + html(d, t) + '</span>'; }).join('') + '</span>';
      else if (n.k === 'chi' && sau && sau.k === 'mu') { ra += '<span class="mc"><span>' + html(sau.c, t) + '</span><span>' + html(n.c, t) + '</span></span>'; i++; }
      else if (n.k === 'mu') ra += '<sup>' + html(n.c, t) + '</sup>';
      else if (n.k === 'chi') ra += '<sub>' + html(n.c, t) + '</sub>';
    }
    return ra;
  }
  function coCao(ds) { return ds.some(function (n) { return n.k === 'ps'; }); }

  /* ---- Vẽ OMML cho Word; mọi chữ đều Times New Roman ---- */
  function mr(s, i, b) { return '<m:r><m:rPr><m:nor/></m:rPr><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>' + (b ? '<w:b/>' : '') + (i ? '<w:i/>' : '') + '</w:rPr><m:t xml:space="preserve">' + esc(s).replace(/&#39;/g, "'") + '</m:t></m:r>'; }
  function omml(ds, o) {
    var ra = [], i, t = Object.assign({}, o, { trong: 1 });
    /* Số mũ, chỉ số cần có phần nền: lấy kí tự cuối của phần đứng ngay trước */
    function nen() { return ra.pop() || mr('\u200b'); }
    for (i = 0; i < ds.length; i++) {
      var n = ds[i], sau = ds[i + 1];
      if (n.k === 't') {
        var manh = chuNghieng(ds, i, t), dinh = sau && (sau.k === 'mu' || sau.k === 'chi');
        manh.forEach(function (x, q) { var s = x[0]; if (dinh && q === manh.length - 1 && s.length > 1) { var cuoi = s.match(/(?:\d+|.)$/)[0]; if (s.length > cuoi.length) ra.push(mr(s.slice(0, -cuoi.length), x[1], o.b)); s = cuoi; } ra.push(mr(s, x[1], o.b)); });
      } else if (n.k === 'b') ra.push(omml(n.c, Object.assign({}, t, { b: 1 })));
      else if (n.k === 'ps') ra.push('<m:f><m:num>' + omml(n.t, t) + '</m:num><m:den>' + omml(n.m, t) + '</m:den></m:f>');
      else if (n.k === 'can') ra.push('<m:rad><m:radPr>' + (n.b ? '' : '<m:degHide m:val="1"/>') + '</m:radPr><m:deg>' + (n.b ? mr(n.b) : '') + '</m:deg><m:e>' + omml(n.c, t) + '</m:e></m:rad>');
      else if (n.k === 'vt') ra.push('<m:acc><m:accPr><m:chr m:val="\u20D7"/></m:accPr><m:e>' + omml(n.c, t) + '</m:e></m:acc>');
      else if (n.k === 'lim') ra.push('<m:limLow><m:e>' + mr('lim') + '</m:e><m:lim>' + omml(n.c, t) + '</m:lim></m:limLow>' + mr(' '));
      else if (n.k === 'he') ra.push('<m:d><m:dPr><m:begChr m:val="{"/><m:endChr m:val=""/></m:dPr><m:e><m:eqArr>' + n.c.map(function (d) { return '<m:e>' + omml(d, t) + '</m:e>'; }).join('') + '</m:eqArr></m:e></m:d>');
      else if (n.k === 'tp') {
        var than = [], j = i + 1, coDx = ds.slice(i + 1).some(function (y) { return (y.k === 't' && /d[a-zα-ω](?![a-zà-öø-ɏḁ-ỹ])/.test(y.s)) || (y.k === 'ps' && /^d[a-z]$/.test((y.t[0] || {}).s || '')); });
        for (; j < ds.length; j++) {
          var y = ds[j]; if (y.k === 't') { var m = y.s.match(/^[\s\S]*?d[a-zα-ω](?![a-zà-öø-ɏḁ-ỹ])/) || (coDx || than.length ? null : y.s.match(/^\s*[a-z](\([a-z]\))?/)); if (m) { than.push({ k: 't', s: than.length ? m[0] : m[0].replace(/^\s+/, '') }); if (m[0].length < y.s.length) ds = ds.slice(0, j).concat([{ k: 't', s: y.s.slice(m[0].length) }], ds.slice(j + 1)); else j++; break; } }
          than.push(than.length || y.k !== 't' ? y : { k: 't', s: y.s.replace(/^\s+/, '') }); if (y.k === 'ps' && /^d[a-z]$/.test((y.t[0] || {}).s || '')) { j++; break; }
        }
        ra.push('<m:nary><m:naryPr><m:chr m:val="' + n.d + '"/><m:limLoc m:val="' + (n.d === '∫' ? 'subSup' : 'undOvr') + '"/>' + (n.a ? '' : '<m:subHide m:val="1"/>') + (n.b ? '' : '<m:supHide m:val="1"/>') + '</m:naryPr><m:sub>' + (n.a ? omml(n.a, t) : '') + '</m:sub><m:sup>' + (n.b ? omml(n.b, t) : '') + '</m:sup><m:e>' + omml(than, t) + '</m:e></m:nary>'); i = j - 1;
      } else if (n.k === 'chi' && sau && sau.k === 'mu') { ra.push('<m:sSubSup><m:e>' + nen() + '</m:e><m:sub>' + omml(n.c, t) + '</m:sub><m:sup>' + omml(sau.c, t) + '</m:sup></m:sSubSup>'); i++; }
      else if (n.k === 'mu') ra.push('<m:sSup><m:e>' + nen() + '</m:e><m:sup>' + omml(n.c, t) + '</m:sup></m:sSup>');
      else if (n.k === 'chi') ra.push('<m:sSub><m:e>' + nen() + '</m:e><m:sub>' + omml(n.c, t) + '</m:sub></m:sSub>');
      else if (n.k === 'url') ra.push(mr(n.s));
    }
    return ra.join('');
  }

  /* Môn đang hiển thị quyết định cách đọc dấu "/": Toán, KHTN là phân số; Văn, Sử, Anh giữ nguyên (ngày 2/9, nhịp 4/3, he/she) */
  var CT = { mon: '', doc: function (s, mon) { mon = mon === undefined ? CT.mon : mon; return doc(String(s == null ? '' : s), { chu: mon === 'van' || mon === 'khxh' || mon === 'anh' }); } };
  var NHO = {}, dem = 0;
  CT.html = function (s, mon) {
    mon = mon === undefined ? CT.mon : mon; s = String(s == null ? '' : s); var k = mon + '|' + s; if (NHO[k] !== undefined) return NHO[k];
    var r = html(CT.doc(s, mon), { ng: mon === 'toan', mt: mon === 'toan' }).replace(/\n/g, '<br>'); if (++dem > 4000) { NHO = {}; dem = 0; } return (NHO[k] = r);
  };
  CT.omml = function (ds, o) { return omml(ds, o || {}); };
  CT.cay = doc; CT.chuNghieng = chuNghieng; CT.timPhanSo = timPhanSo;
  CT.CAU_TRUC = { ps: 1, can: 1, vt: 1, tp: 1, he: 1, lim: 1 };
  if (typeof module !== 'undefined' && module.exports) module.exports = CT; else goc.CT = CT;
})(typeof window !== 'undefined' ? window : this);
