# Ứng dụng Bảng Xanh (Android, iOS)

Ứng dụng đóng gói trang web cùng toàn bộ bài học (khoảng 28 MB), học được khi không có mạng. Khi có mạng, ứng dụng tự lấy bài mới từ trang chính, nên sửa bài trên trang không cần phát hành lại ứng dụng.

GitHub tự dựng ứng dụng mỗi khi thư mục `app/` thay đổi, hoặc khi bấm **Actions → Ung dung dien thoai → Run workflow**:

- **Android**: tệp `.apk` để cài trực tiếp và `.aab` để đăng Google Play, đăng ở mục **Releases**.
- **iOS**: dựng thử trên máy ảo iPhone và đóng gói dự án Xcode (mục Artifacts của lần chạy). Muốn đăng App Store cần tài khoản Apple Developer và máy Mac có Xcode.

## Khóa kí bản Android chính thức

Khóa kí chứng nhận ứng dụng là của Bảng Xanh. Mất khóa thì không cập nhật được ứng dụng đã phát hành; lộ khóa thì người khác giả mạo được. Không bao giờ đưa khóa vào kho mã này.

Cài khóa: **Settings → Secrets and variables → Actions → New repository secret**, tạo hai mục `KHOA_KI` (nội dung khóa dạng base64) và `KHOA_MK` (mật khẩu khóa). Chưa cài thì GitHub dựng bản dùng thử.

## Khi đổi tên miền

Sửa `dia-chi.txt` ở gốc kho mã, rồi chạy lại quy trình dựng ứng dụng.

## Tăng phiên bản

Sửa `version` trong `app/package.json` rồi đẩy lên `main`.

## Ảnh chụp trên máy ảo

Mỗi lần dựng, GitHub mở thử ứng dụng rồi lưu ảnh ở nhánh `anh-android` và `anh-iphone`.
