/* Bảng Xanh – cách tính Điểm học tập, Điểm giải trí, Số phấn.
   Đoạn giữa hai dấu DIEM và HET phải giống hệt trong worker/may-chu/diem.js (kiểm tra: node scripts/thu-tinh-diem.js). */
(function (goc) {
/*DIEM*/
/* Trò chơi: [điểm mỗi câu đúng (lượt đúng), tối đa phần này, [nhất, nhì, ba, còn lại] khi đấu online, thưởng thắng máy hoặc hoàn thành] */
const GAME = {
  'Đua thuyền rồng': [1, 20, [30, 20, 12, 5], 10], 'Rung chuông vàng': [2, 30, [35, 22, 14, 5], 15], 'Đấu tính nhẩm': [0.5, 20, [30, 20, 12, 5], 10], 'Xếp chữ thành từ': [2, 20, [30, 20, 12, 5], 10], 'Xếp câu tục ngữ': [2, 20, [30, 20, 12, 5], 10],
  'Ai viết tác phẩm này?': [2, 20, [30, 20, 12, 5], 10], 'Dòng thời gian': [3, 24, [30, 20, 12, 5], 10], 'Tìm trên bản đồ': [2, 20, [30, 20, 12, 5], 10], 'Bắn trúng đích': [3, 24, [30, 20, 12, 5], 10], 'Cân bằng phương trình': [3, 24, [30, 20, 12, 5], 10], 'Phân nhóm sinh vật': [2, 20, [30, 20, 12, 5], 10],
  'Cờ ca-rô': [0, 0, [30, 5, 5, 5], 15], 'Ô ăn quan': [0, 0, [30, 5, 5, 5], 15],
  'Nước rút kiến thức': [1, 20, [30, 20, 12, 5], 10], 'Đếm nhanh': [1, 15, [30, 20, 12, 5], 10], 'Đồng hồ điểm giờ': [2, 20, [30, 20, 12, 5], 10], 'Phân số bằng hình': [2, 20, [30, 20, 12, 5], 10], 'So sánh nhanh': [0.5, 20, [30, 20, 12, 5], 10], 'Dãy số bí ẩn': [2, 20, [30, 20, 12, 5], 10], 'Ước lượng góc': [2, 20, [30, 20, 12, 5], 10],
  'Nghe và chọn': [2, 20, [30, 20, 12, 5], 10], 'Nối từ với nghĩa': [3, 20, [30, 20, 12, 5], 10], 'Xếp câu tiếng Anh': [3, 24, [30, 20, 12, 5], 10], 'Vua tiếng Việt': [2, 20, [30, 20, 12, 5], 10], 'Bắt lỗi chính tả': [2, 20, [30, 20, 12, 5], 10],
  'Đoán năm lịch sử': [2, 20, [30, 20, 12, 5], 10], 'Nhìn cờ đoán nước': [1, 15, [30, 20, 12, 5], 10], 'Nối nước với thủ đô': [3, 20, [30, 20, 12, 5], 10], 'Chuỗi thức ăn, vòng đời': [2, 20, [30, 20, 12, 5], 10], 'Đòn bẩy thăng bằng': [2, 20, [30, 20, 12, 5], 10], 'Tia sáng và gương': [2, 20, [30, 20, 12, 5], 10], 'Lập công thức hóa học': [3, 24, [30, 20, 12, 5], 10], 'Nối kí hiệu nguyên tố': [3, 20, [30, 20, 12, 5], 10],
  'Cờ vua': [0, 0, [30, 5, 5, 5], 15], 'Cờ lật': [0, 0, [30, 5, 5, 5], 15], 'Bốn quân thẳng hàng': [0, 0, [30, 5, 5, 5], 15],
  'Leo đỉnh Fansipan': [1, 15, [0, 0, 0, 0], 15], 'Đúng hay sai 60 giây': [1, 30, [0, 0, 0, 0], 0], 'Mưa phép tính': [0.5, 25, [0, 0, 0, 0], 0], 'Lật thẻ tìm cặp': [1, 12, [0, 0, 0, 0], 5], 'Bông hoa chữ cái': [2, 12, [0, 0, 0, 0], 6], 'Sudoku': [1, 1, [0, 0, 0, 0], 15], 'Ghép số 2048': [1, 1, [0, 0, 0, 0], 15]
};
const HOA_CO = 12;   // hòa cờ online
/* Một bản ghi được tính vào những mục nào: ht điểm học tập (dde: phần từ làm đề), gt điểm giải trí, xp số phấn, bai bài đã học, choi lượt chơi, de lần làm đề, bt lần làm bài tập, thang ván thắng, dung/lam câu đúng/câu đã làm */
function tinhDiem(col, r) {
  const x = { ht: 0, dde: 0, gt: 0, xp: 0, bai: 0, choi: 0, de: 0, bt: 0, thang: 0, dung: 0, lam: 0 }, so = (v, m) => Math.max(0, Math.min(m, Math.floor(Number(v) || 0)));
  if (col === 'progress') {
    const k = String(r.key || ''); if (k.startsWith('L:')) { x.bai = 1; x.xp = 1; } else x.xp = k.startsWith('N:T') ? 5 : k.startsWith('N:') ? 2 : k.startsWith('D:') ? 1 : 0;
    return x;
  }
  if (col !== 'results') return x;
  const dung = so(r.correct, 200), diem = Number(r.score) || 0; x.xp = 1;
  if (r.kind === 'game') {
    const g = GAME[String(r.title || '').replace(/^Trò chơi: /, '')] || [1, 15, [30, 20, 12, 5], 10], h = so(r.hang, 999), n = so(r.nguoi, 999), t = so(r.thang, 15);
    x.choi = 1; x.gt = Math.min(g[1], Math.floor(dung * g[0]));
    if (n >= 2 && r.hoa) x.gt += HOA_CO; else if (n >= 2 && h >= 1) { x.gt += h === 1 ? g[2][0] : h === 2 && n > 2 ? g[2][1] : h === 3 && n > 3 ? g[2][2] : g[2][3]; if (h === 1) x.thang = 1; } else if (t) { x.gt += Math.min(g[3], t); x.thang = 1; }
    return x;
  }
  const bt = r.kind === 'drill' || r.kind === 'vocab' || so(r.count, 999) < 10 || /^Luyện /.test(String(r.title || '')), c = Math.min(60, dung);
  x.ht = r.kind === 'drill' || r.kind === 'vocab' ? Math.min(20, c) : Math.min(80, c * 2 + (diem >= 8 ? 5 : 0)) + (r.giao && diem >= 5 ? 10 : 0);
  x.dung = c; x.lam = Math.max(c, so(r.count, 60)); if (bt) x.bt = 1; else { x.de = 1; x.dde = x.ht; }
  return x;
}
/*HET*/
if (typeof module !== 'undefined' && module.exports) module.exports = { tinhDiem, GAME, HOA_CO }; else { goc.App.tinhDiem = tinhDiem; goc.App.GAME = GAME; goc.App.HOA_CO = HOA_CO; }
})(typeof window !== 'undefined' ? window : globalThis);
