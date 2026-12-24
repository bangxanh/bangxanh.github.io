# Máy chủ tài khoản và thành tích

Chạy trên Cloudflare Workers, dữ liệu trong D1 (`bangxanh`), khóa bí mật trong KV (`bangxanh-khoa`). Gói miễn phí của Cloudflare đủ cho giai đoạn đầu.

Cloudflare tự triển khai lại mỗi khi thư mục `worker/may-chu/` trên nhánh `main` thay đổi.

## Cấp quyền quản trị cho một tài khoản

Tạo tài khoản trên trang như học sinh, rồi vào **Cloudflare → Storage & databases → D1 → bangxanh → Console**, chạy:

```sql
UPDATE users SET role = 'admin' WHERE username = 'ten-dang-nhap';
```

Tải lại trang, menu sẽ có mục **Quản lí tài khoản**: tìm học sinh, cấp mã khôi phục khi quên mật khẩu, khóa, xóa.

## Hai thứ không được xóa

- Kho KV `bangxanh-khoa`: mất kho này thì không giải mã được dữ liệu và không ai đăng nhập được nữa.
- Cơ sở dữ liệu D1 `bangxanh`. Lỡ xóa nhầm dữ liệu trong bảng, dùng thẻ **Time Travel** của D1 để quay lại thời điểm trước đó.

Nên tải khóa trong KV (mục `khoa-v1`) về cất ở nơi an toàn, không để chung với bản sao lưu dữ liệu.

## Bảo mật đang có

| Rủi ro | Cách xử lí |
|---|---|
| Lộ mật khẩu | Trình duyệt chỉ gửi khóa dẫn xuất (PBKDF2-SHA256, 600.000 vòng); máy chủ băm thêm bằng HMAC với khóa bí mật |
| Lộ cơ sở dữ liệu | Bài làm, ghi chú mã hóa AES-256-GCM, mỗi tài khoản một khóa; khóa nằm ở kho khác |
| Dò mật khẩu | Khóa 15 phút sau 10 lần sai; giới hạn theo mạng, địa chỉ mạng chỉ lưu dạng băm |
| Chiếm phiên | Mã phiên 256 bit, máy chủ chỉ giữ bản băm, hết hạn sau 60 ngày; đổi mật khẩu thì các máy khác bị đăng xuất |
| Mã độc chèn vào trang | Chính sách nội dung (CSP) chỉ cho chạy mã của chính trang |
| Lộ danh tính học sinh | Không thu thập tên thật, trường, email, số điện thoại; bảng xếp hạng mặc định ẩn tên |

## Chạy thử trên máy

```
npx wrangler dev --local --port 8799
```
