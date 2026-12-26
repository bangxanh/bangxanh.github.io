# Bảng Xanh

**https://bangxanh.pages.dev** – trang học miễn phí lớp 1 đến lớp 12 theo SGK Kết nối tri thức với cuộc sống. Không quảng cáo, không bắt buộc tài khoản.

## Các phần của hệ thống

| Phần | Nằm ở đâu | Cập nhật thế nào |
|---|---|---|
| Trang web | `site/`, chạy trên Cloudflare Pages (địa chỉ chính) và GitHub Pages (địa chỉ cũ) | Đẩy lên `main` là tự xuất bản sau khoảng 1 phút |
| Bài học (2.319 bài) | `noi-dung/bai/`, cách soạn ở `noi-dung/bai/HUONG-DAN.md` | Như trên |
| Thông báo, tài liệu, đề thi | `site/data/site-data.json` | Sửa trực tiếp trên GitHub (biểu tượng bút chì) |
| Tin giáo dục | `site/data/news.json` | Tự cập nhật mỗi 3 giờ |
| Tài khoản, thành tích | `worker/may-chu/`, chạy trên Cloudflare | Cloudflare tự triển khai khi thư mục đổi. Xem `worker/may-chu/HUONG-DAN-MAY-CHU.md` |
| Trợ lý AI | `worker/`, chạy trên Cloudflare | Xem `worker/HUONG-DAN-AI.md` |
| Ứng dụng Android, iOS | `app/` | GitHub tự dựng khi thư mục đổi. Xem `app/README.md` |

Địa chỉ chính của trang ghi ở `dia-chi.txt`. Gắn tên miền riêng: xem `TEN-MIEN.md`.

## Mã giao diện

- `site/js/app.js`: khung trang, điều hướng. `trang-chu.js`: trang chủ, tìm kiếm, chia sẻ. `lessons.js`: bài học, tài liệu in, sổ lỗi sai. `quiz.js`: làm bài, chấm điểm. `thanh-tich.js`: phấn, học bạ, hoa thưởng, xếp hạng. `tai-khoan.js`: đăng nhập, hồ sơ, quản lí. `store.js`: lưu dữ liệu trên máy và đồng bộ tài khoản.
- `site/js/tao-de.js`: màn hình tạo đề, in đề, đề đã lưu. `de-thi.js`: trộn mã, đáp án, xuất Word/Excel, đường dẫn giao bài. `tron-word.js`: trộn thẳng tệp .docx. `van-phong.js`: đọc, ghi .docx/.xlsx/.zip. `phong-hoc.js`: phòng làm đề, phòng giải trí của lớp.
- `site/js/lop-hoc.js`: lớp học và sổ lớp của giáo viên, vào lớp bằng mã, trang quản trị. `lop-hs.js`: lớp học phía học sinh, làm bài được giao ngay trong lớp. `thong-bao.js`: chuông thông báo. `diem.js`: cách tính điểm học tập, điểm giải trí, số phấn.
- `site/js/giao-bai.js`: giao đề, bài học, nhiệm vụ cho lớp; bảng tiến độ; bài được giao của học sinh. `nhiem-vu.js`: nhiệm vụ hằng ngày, hằng tuần, bảng đua. `de-moi.js`: đề mới mỗi ngày.
- `site/js/cong-thuc.js`: hiển thị và xuất Word công thức toán. `nam-moi.js`: giao diện năm mới (tự bật, tự tắt theo ngày).
- Trò chơi: `tro-choi.js` (sảnh, danh sách 46 trò và lớp phù hợp ở biến `TRO`), `tran-dau.js` (khung thi đấu và các trò hỏi đáp, biến `TRAN`), `kho-tro.js`, `kho-tro-2.js` (câu hỏi, hình vẽ cho trò chơi), `choi-online.js` (đua thuyền, ca-rô, ô ăn quan), `co-moi.js` (cờ vua, cờ lật, bốn quân, Sudoku, 2048), `luat-co.js`, `luat-co-2.js` (luật cờ và máy chơi), `tranh-tro.js` (ảnh bìa). Phòng chơi online nằm ở `worker/may-chu/phong.js` (Durable Object, tự xóa sau 2 giờ không ai chơi).
- Câu tự sinh (1.649 mẫu): `sinh-toan.js` (Toán 12), `sinh-toan-2.js`, `sinh-toan-3.js` (Toán 1–11), `sinh-mon.js` (bộ dựng câu và KHTN 6–9), `sinh-mon-2.js` (Lí, Hóa, Sinh 10–12), `sinh-bang.js`, `sinh-kh-2.js` (bảng dữ kiện KHTN), `sinh-xh.js`, `sinh-xh-2.js` (KHXH), `sinh-van.js`, `sinh-anh.js`. Trừ hai tệp Toán đầu, các tệp chỉ tải khi mở môn đó: khai ở `KHO_SINH` trong `lessons.js`.
- `site/css/app.css`: kiểu dáng. `site/config.js`: địa chỉ các máy chủ.
- `scripts/build-lessons.js`, `scripts/build-seo.js`, `scripts/trang-tinh.js`: dựng dữ liệu bài học, các trang cho Google, trang giới thiệu, chính sách, tờ rơi, mã QR.

Hai đoạn mã phải giống hệt nhau ở trang và ở máy chủ: phần giữa `/*CHAM*/` và `/*HET*/` trong `site/js/tran-dau.js` và `worker/may-chu/cham.js` (chấm trò chơi); phần giữa `/*DIEM*/` và `/*HET*/` trong `site/js/diem.js` và `worker/may-chu/diem.js` (cách tính điểm).

Thêm trò online mới: khai ở `TRO`, `TRAN`, `GAME` (hai tệp `diem.js`) và `TRO` trong `worker/may-chu/phong.js`.

Sửa tệp trong `site/js` hoặc `site/css` thì tăng số phiên bản `?v=` trong `site/index.html` và `CACHE` trong `site/sw.js`, để máy của học sinh nhận bản mới.

## Xem thử trên máy

```
node scripts/build-lessons.js noi-dung/bai site
node scripts/build-seo.js site
cd site && python3 -m http.server 8080
```

## Kiểm tra trước khi đẩy

```
node scripts/thu-sinh-toan.js 600      # Toán 12
node scripts/thu-sinh-toan-2.js        # Toán 1–11, đợt một
node scripts/thu-sinh-toan-3.js        # Toán 1–11, đợt hai
node scripts/thu-sinh-mon.js           # các môn khác
node scripts/thu-luat-co.js            # luật ca-rô, ô ăn quan
node scripts/thu-luat-co-2.js          # luật cờ vua, cờ lật, bốn quân
node scripts/thu-tro-choi.js           # câu hỏi trò chơi
node scripts/thu-tro-choi-2.js
node scripts/thu-tinh-diem.js          # cách tính điểm ở trang và máy chủ
```
