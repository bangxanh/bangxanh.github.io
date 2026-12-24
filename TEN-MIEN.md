# Tên miền của Bảng Xanh

Địa chỉ chính hiện nay: **https://bangxanh.pages.dev** (miễn phí, chạy trên Cloudflare Pages, dự án `bangxanh`). Địa chỉ cũ https://bangxanh.github.io vẫn mở được và chỉ Google về địa chỉ chính.

Địa chỉ chính ghi trong tệp `dia-chi.txt`. Đổi tệp này thì mọi đường dẫn, sơ đồ trang, mã QR, tờ rơi, lời chia sẻ và ứng dụng điện thoại đổi theo ở lần xuất bản kế tiếp.

## Khi mua tên miền riêng

Giá xem ngày 24/12/2026:

| Tên miền | Nơi xem giá | Năm đầu | Các năm sau |
|---|---|---|---|
| bangxanh.io.vn | iNET | 30.000 ₫ | xem ở trang iNET khi mua |
| bangxanh.net | Cloudflare | 11,86 USD | 11,86 USD |
| bangxanh.net | iNET | 349.000 ₫ | xem ở trang iNET khi mua |
| bangxanh.io | Cloudflare | 32 USD | 50 USD |

1. Mua tên miền. Bật tự gia hạn: quên gia hạn thì người khác có thể mua mất.
2. Nếu mua ở nơi khác Cloudflare: Cloudflare → Domains → thêm tên miền (gói Free) → chép 2 máy chủ tên (nameserver) Cloudflare đưa vào trang quản lí tên miền ở nơi mua. Mua tại Cloudflare thì bỏ qua bước này.
3. Cloudflare → Workers & Pages → `bangxanh` → **Custom domains** → thêm tên miền, thêm cả bản có `www`. Chờ trạng thái Active.
4. Sửa `dia-chi.txt` thành địa chỉ mới, ví dụ `https://bangxanh.io.vn/`, rồi lưu.
5. Google Search Console: thêm tài sản mới, gửi `sitemap.xml`; ở tài sản cũ chọn Cài đặt → Thay đổi địa chỉ.

Máy chủ tài khoản và trợ lý AI đã cho phép sẵn bangxanh.net, bangxanh.io.vn, bangxanh.io (kể cả `www`). Tên miền khác thì thêm vào `NGUON` trong `worker/may-chu/index.js` và `ALLOWED_ORIGINS` trong `worker/wrangler.toml`.
