# Trang Sách — PWA cho GitHub Pages

Bản đóng gói độc lập của ứng dụng Trang Sách. Không cần cài Node.js, máy chủ hay cơ sở dữ liệu bên ngoài.

## Đăng lên GitHub Pages

1. Giải nén ZIP.
2. Trên GitHub, tạo repository mới, ví dụ `trang-sach`. Đảm bảo bạn không đưa sách cá nhân hoặc tệp sao lưu riêng tư lên repository công khai.
3. Tải **toàn bộ nội dung thư mục đã giải nén** lên thư mục gốc của repository (không để `index.html` trong một thư mục con). Giữ nguyên thư mục `covers` và tệp `.nojekyll`.
4. Vào **Settings → Pages**. Chọn triển khai từ nhánh `main`, thư mục `/(root)`, rồi lưu.
5. Khi GitHub Pages hoàn tất triển khai, mở URL được GitHub cung cấp, thường là `https://TEN-TAI-KHOAN.github.io/trang-sach/`.

## Cài như ứng dụng

- **Android / Chrome:** mở URL, bấm nút Cài ứng dụng ở cuối thư viện hoặc chọn Cài ứng dụng / Thêm vào màn hình chính trong menu.
- **iPhone / iPad:** mở bằng Safari, bấm Chia sẻ → Thêm vào màn hình chính.
- **Máy tính:** Chrome hoặc Edge có thể hiển thị lựa chọn cài ứng dụng trong thanh địa chỉ hoặc menu.

Ứng dụng cần mở qua HTTPS (hoặc localhost khi phát triển). Đợi thông báo **Sẵn sàng ngoại tuyến** trong lần tải đầu; sau đó giao diện và sách đã nhập trên thiết bị có thể đọc khi không có mạng. Giọng đọc phát qua hệ thống của thiết bị và một số giọng cần mạng.

## Chuyển sách và dữ liệu từ trang web hiện tại

1. Trên Trang Sách hiện tại, mở **Sao lưu & khôi phục → Tạo bản sao lưu**.
2. Mở phiên bản GitHub Pages đã triển khai, chọn **Sao lưu & khôi phục → Khôi phục từ tệp**.
3. Chọn bản sao lưu đã tải về. Dữ liệu được lưu cục bộ trên trình duyệt, không tự đồng bộ giữa các địa chỉ website hoặc thiết bị. Không đưa bản sao lưu lên GitHub nếu trong đó có sách hay ghi chú cá nhân.

Các sách mẫu chỉ dùng để minh họa. Bản ZIP không chứa thư viện sách cá nhân của bạn. Việc xóa dữ liệu website/trình duyệt có thể làm mất dữ liệu đọc, nên tạo sao lưu định kỳ.

## Cập nhật mã nguồn sau này

Giữ nguyên cấu trúc tệp; khi cập nhật ứng dụng hãy đổi giá trị CACHE trong `sw.js` để kích hoạt bản cache mới. Service worker sẽ tự thay thế cache của phiên bản trước khi cập nhật.

## Tệp chính

- `index.html`: giao diện.
- `app.js`: thư viện, bộ đọc EPUB/TXT/PDF.
- `extras.js`: ghi chú, trích dẫn, sao lưu, nghe sách.
- `shelves.js`: kệ và các chế độ hiển thị.
- `reading.js`: bộ đếm và thống kê đọc.
- `manifest.webmanifest`, `sw.js`, `pwa.js`: cài đặt PWA và hỗ trợ ngoại tuyến.
