/* Bản công khai: ai cũng vào học được, không bắt buộc tài khoản */
window.BX_CONFIG = {
  edition: 'public',
  /* Địa chỉ chính thức của trang, dùng khi chia sẻ bài học. Khi xuất bản, địa chỉ này tự đổi theo tên miền đang cài ở GitHub Pages. */
  siteUrl: 'https://bangxanh.github.io/',
  /* Máy chủ tài khoản và thành tích (Cloudflare Workers + D1, mã ở worker/may-chu). Để trống thì trang chỉ có chế độ khách. */
  taiKhoan: { endpoint: 'https://bangxanh-taikhoan.hoang59876.workers.dev' },
  /* Trợ lý AI: máy chủ trung gian ở thư mục worker/, xem worker/HUONG-DAN-AI.md. Để trống thì nút AI hiện "sắp ra mắt". */
  ai: { endpoint: 'https://bangxanh-ai.hoang59876.workers.dev' }
};
