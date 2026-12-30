# Đóng góp cho Gọn Chữ

Cách nhanh nhất để kiểm chứng một thay đổi là đưa ra ví dụ nhỏ có kết quả mong đợi. Bạn có thể báo lỗi tiếng Việt, bổ sung tình huống kiểm thử hoặc sửa mã xử lý.

## Báo lỗi

Tạo một issue trong kho và ghi lại những thông tin sau.

- Tên công cụ, phiên bản, trình duyệt hoặc phiên bản Node.js.
- Đầu vào tối thiểu có thể tái hiện lỗi, kết quả thực tế và kết quả bạn mong muốn.
- Với lỗi Unicode, cho biết văn bản được gõ trực tiếp hay sao chép từ tài liệu. Với phụ đề, giữ nguyên dòng trống và mốc thời gian.

Dùng dữ liệu giả thay cho địa chỉ thật, thông tin khách hàng, nội dung riêng tư và tài liệu chưa được phép chia sẻ. Với lỗi bảo mật, ưu tiên mục **Security → Report a vulnerability** nếu kho đã bật tính năng này.

## Sửa mã và kiểm tra

1. Tạo nhánh riêng cho thay đổi. Dùng Node.js 20 trở lên.
2. Đăng ký công cụ và tùy chọn trong `src/tools.js`. Đặt logic đọc và ghi định dạng trong `src/formats.js`, xử lý thời gian và lời thoại trong `src/subtitles.js`. Mã tương tác với giao diện nằm ở `app.js`.
3. Thêm một ví dụ tối thiểu trong `test/tools.test.js`. Kiểm tra các tình huống phụ đề trong `test/subtitles.test.js` và giao diện trong `test/offline.test.js`.
4. Chạy `node --test` và `node build.js`. Mở `dist/Gon-Chu.html` khi không kết nối mạng. Thử cả dữ liệu hợp lệ và một ví dụ gây lỗi.
5. Gửi pull request mô tả vấn đề, thay đổi và cách bạn đã thử. Không đưa thư mục `dist` hoặc tệp người dùng vào mã nguồn.

Giữ khả năng chạy ngoại tuyến. Không thêm mã theo dõi, dịch vụ tải dữ liệu lên mạng hay thành phần cần tải từ máy chủ bên ngoài.

## Ví dụ kiểm tra trước khi gửi

Chọn **Tách lời thoại** rồi dán hai câu sau.

```srt
1
00:00:00,900 --> 00:00:01,500
Đà Nẵng

2
00:00:02,000 --> 00:00:03,400
Hội An
```

Kết quả phải là hai dòng văn bản. Nếu xóa dòng trống giữa hai câu, phiên bản 1.0.1 sẽ yêu cầu thêm lại dòng trống.

Mọi đóng góp vào dự án được phát hành theo [giấy phép MIT](LICENSE).
