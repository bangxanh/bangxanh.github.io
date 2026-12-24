# Gắn tên miền riêng (bangxanh.net)

Mã nguồn đã sẵn sàng: khi GitHub Pages nhận tên miền mới, mọi địa chỉ trong trang, sơ đồ trang, mã QR, tờ rơi tự đổi theo ở lần xuất bản kế tiếp. Địa chỉ cũ bangxanh.github.io tự chuyển sang tên miền mới.

1. **Mua tên miền** tại Cloudflare: Domains → Registrations → tìm `bangxanh` → `bangxanh.net`. Mua tại Cloudflare thì DNS nằm sẵn trong tài khoản.
2. **Xác minh tên miền** (chống người khác chiếm): GitHub → Settings của `bangxanh` → Pages → Add a domain, thêm bản ghi TXT mà GitHub đưa vào DNS.
3. **DNS** (Cloudflare → bangxanh.net → DNS → Records), tất cả để **DNS only** (đám mây xám):

   | Loại | Tên | Nội dung |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA | @ | 2606:50c0:8000::153 |
   | AAAA | @ | 2606:50c0:8001::153 |
   | AAAA | @ | 2606:50c0:8002::153 |
   | AAAA | @ | 2606:50c0:8003::153 |
   | CNAME | www | bangxanh.github.io |

4. **GitHub** (làm ngay sau bước 3): kho mã → Settings → Pages → Custom domain → `bangxanh.net` → Save. Chờ dấu xanh, rồi bật **Enforce HTTPS**.
5. **Xuất bản lại**: Actions → Xuat ban va cap nhat → Run workflow.
6. **Google Search Console**: thêm tài sản `bangxanh.net`, gửi `sitemap.xml`; trong tài sản cũ chọn Cài đặt → Thay đổi địa chỉ.
7. Sửa `DIA_CHI` trong `.github/workflows/ung-dung.yml` để ứng dụng điện thoại hỏi bài mới ở tên miền mới.

Không đặt tên miền ở bước 4 trước khi xong bước 3, nếu không trang sẽ tạm ngừng.
