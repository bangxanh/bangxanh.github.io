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
- `site/js/tao-de.js`: màn hình tạo đề, in đề, đề đã lưu. `de-thi.js`: trộn mã, đáp án, xuất Word/Excel, đường dẫn giao bài. `tron-word.js`: trộn thẳng tệp .docx. `van-phong.js`: đọc, ghi .docx/.xlsx/.zip. `sinh-toan.js`: câu Toán 12 tự đổi số liệu (kiểm tra bằng `node scripts/thu-sinh-toan.js 600`). `tro-choi.js`: bảy trò chơi.
- `site/js/lop-hoc.js`: lớp học và sổ lớp của giáo viên, vào lớp bằng mã, trang quản trị.
- `site/js/giao-bai.js`: giao đề, bài học, nhiệm vụ cho lớp; bảng tiến độ; bài được giao của học sinh. `nhiem-vu.js`: nhiệm vụ hằng ngày, hằng tuần, bảng đua. `de-moi.js`: đề mới mỗi ngày.
- `site/js/cong-thuc.js`: hiển thị và xuất Word công thức toán. `sinh-toan-2.js`: 127 mẫu Toán lớp 1–11 tự đổi số. `nam-moi.js`: giao diện năm mới (tự bật, tự tắt theo ngày).
- `site/js/tro-choi.js`: khu trò chơi. `choi-online.js`: đua thuyền rồng, cờ ca-rô, ô ăn quan, đúng hay sai 60 giây. `luat-co.js`: luật và máy chơi của ca-rô, ô ăn quan. Phòng chơi online nằm ở `worker/may-chu/phong.js` (Durable Object, tự xóa sau 2 giờ không ai chơi).
- `site/css/app.css`: kiểu dáng. `site/config.js`: địa chỉ các máy chủ.
- `scripts/build-lessons.js`, `scripts/build-seo.js`, `scripts/trang-tinh.js`: dựng dữ liệu bài học, các trang cho Google, trang giới thiệu, chính sách, tờ rơi, mã QR.

Sửa tệp trong `site/js` hoặc `site/css` thì tăng số phiên bản `?v=` trong `site/index.html` và `CACHE` trong `site/sw.js`, để máy của học sinh nhận bản mới.

## Xem thử trên máy

```
node scripts/build-lessons.js noi-dung/bai site
node scripts/build-seo.js site
cd site && python3 -m http.server 8080
```

## Kiểm tra trước khi đẩy

```
node scripts/thu-sinh-toan.js 600      # mẫu Toán 12
node scripts/thu-sinh-toan-2.js        # mẫu Toán 1–11
node scripts/thu-luat-co.js            # luật ca-rô, ô ăn quan
```
