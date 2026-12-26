/* Chấm một câu trong phòng chơi. Phần giữa hai dòng CHAM phải giống hệt site/js/tran-dau.js; kiểm tra bằng node scripts/thu-tro-choi.js */
/*CHAM*/
function chamCau(q, a) {
  var i, n, d, ds = function (x, k) { return Array.isArray(x) && x.length === k && x.every(function (v) { return Number.isFinite(v); }); }, chu = function (s) { return String(s).normalize('NFC').trim().toLowerCase().replace(/\s+/g, ' ').replace(/[’‘]/g, "'"); };
  switch (q.t) {
    case 'xep': case 'loai': if (!ds(a, q.a.length)) return 0; for (i = 0, n = 0; i < q.a.length; i++) if (a[i] === q.a[i]) n++; return n / q.a.length;
    case 'cau': if (!ds(a, q.a.length)) return 0; return (q.nh || [q.a]).some(function (y) { return y.every(function (v, k) { return chu(q.o[v]) === chu(q.o[a[k]]); }); }) ? 1 : 0;
    case 'he': return ds(a, q.a.length) && a.every(function (v, k) { return v === q.a[k]; }) ? 1 : 0;
    case 'so': return Number.isFinite(a) && Math.abs(a - q.a) <= (q.ss || 1e-9) ? 1 : 0;
    case 'chu': return typeof a === 'string' && [].concat(q.a).some(function (x) { return chu(x) === chu(a); }) ? 1 : 0;
    case 'diem': if (!ds(a, 2)) return 0; d = Math.hypot(a[0] - q.a[0], a[1] - q.a[1]); return d <= q.r1 ? 1 : d >= q.r2 ? 0 : Math.round((1 - (d - q.r1) / (q.r2 - q.r1)) * 100) / 100;
    case 'ban': if (!Number.isFinite(a) || a < 0 || a > 90) return 0; d = Math.abs(q.x.v * q.x.v * Math.sin(2 * a * Math.PI / 180) / q.x.g - q.x.d) / q.x.d; return d <= 0.02 ? 1 : d >= 0.3 ? 0 : Math.round((1 - (d - 0.02) / 0.28) * 100) / 100;
    case 'gan': if (!Number.isFinite(a)) return 0; d = Math.abs(a - q.a); return d <= q.r1 ? 1 : d >= q.r2 ? 0 : Math.round((1 - (d - q.r1) / (q.r2 - q.r1)) * 100) / 100;
    default: return Number.isInteger(a) && a === q.a ? 1 : 0;
  }
}
/*HET*/
export { chamCau };
