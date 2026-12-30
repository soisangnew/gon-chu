# Gọn Chữ

37 tiện ích xử lý văn bản tiếng Việt, phụ đề và dữ liệu. Chạy ngoại tuyến trong trình duyệt hoặc dùng từ dòng lệnh với Node.js 20 trở lên. Mã nguồn được phát hành theo [giấy phép MIT](LICENSE).

**[Tải Gọn Chữ dạng một tệp HTML](https://github.com/soisangnew/gon-chu/releases/latest/download/Gon-Chu.html)** · [Hướng dẫn đóng góp](CONTRIBUTING.md) · [Mã nguồn ban đầu](https://github.com/hoangbaoanh0355-svg/gon-chu)

Gọn Chữ is an offline toolkit for Vietnamese text, subtitles, CSV and JSON. Download the HTML file, open it in a modern browser and select **Dùng mẫu** to try an example. All processing stays on your device. No sign-in or installation is required.

## Phiên bản 1.1.0

Ba công cụ mới đọc cả SRT và WebVTT. Mở một tệp rồi chuyển giữa các công cụ để xem những kết quả khác nhau từ cùng bản gốc.

| Công cụ | Kết quả |
| --- | --- |
| Kiểm tra thời gian phụ đề | Báo cáo TXT chỉ ra câu bắt đầu sớm hơn câu liền trước và các khoảng chồng thời gian. |
| Sắp xếp phụ đề | Tệp SRT theo thứ tự thời gian, đánh số từ 1. Những câu cùng mốc bắt đầu giữ thứ tự gốc. |
| Xuất phụ đề sang CSV | Một hàng cho mỗi câu theo thứ tự gốc, có số thứ tự, thời điểm bắt đầu và kết thúc, thời lượng tính bằng mili giây và lời thoại. |

## Dùng ngay

1. Tải mã nguồn, giải nén rồi mở `index.html` trong trình duyệt hiện đại. Giữ các tệp ở đúng vị trí sau khi giải nén.
2. Chọn công cụ ở danh sách bên trái hoặc menu trên điện thoại. Trên máy tính, nhấn `/` để tìm theo tên có dấu hoặc không dấu.
3. Dán nội dung, chọn **Mở tệp** hoặc thử **Dùng mẫu**. Kết quả cập nhật ngay khi nhập.
4. Dùng **Sao chép**, **Tải về** hoặc **Dùng kết quả làm đầu vào** để nối các bước. **Hoàn tác** khôi phục một lần thay đầu vào gần nhất.

Giao diện đọc tệp văn bản UTF-8 tối đa 2 MiB. Không gửi dữ liệu đến máy chủ, không lưu lịch sử sau khi đóng trang. Nếu trình duyệt chặn sao chép từ tệp cục bộ, ứng dụng sẽ chọn kết quả để bạn nhấn Ctrl+C hoặc ⌘C.

## Ví dụ

Tạo đường dẫn dễ đọc từ tên một bài viết bằng công cụ `slug`.

```text
Đường đến bán đảo Sơn Trà
→ duong-den-ban-dao-son-tra
```

Để lấy lời thoại từ phụ đề, chọn **Tách lời thoại**, mở tệp SRT, rồi chọn **Dùng kết quả làm đầu vào**. Chọn **Dọn khoảng trắng** hoặc **Nối dòng trong đoạn** nếu cần, sau đó tải tệp TXT.

### Tìm hai câu phụ đề chồng nhau

Chọn **Kiểm tra thời gian phụ đề** rồi bấm **Dùng mẫu**.

```srt
1
00:00:03,000 --> 00:00:05,000
Ở bến đò.

2
00:00:01,000 --> 00:00:03,250
Hẹn gặp nhau ở đâu?
```

Câu 2 bắt đầu trước câu 1. Từ giây thứ 3 đến giây thứ 3,250, cả hai câu cùng xuất hiện trong 250 ms. Chọn **Sắp xếp phụ đề** để đưa câu hỏi lên trước câu trả lời. Hai câu vẫn chồng nhau vì công cụ giữ nguyên thời gian. Bạn có thể sửa mốc kết thúc của câu hỏi thành `00:00:03,000` rồi chạy lại kiểm tra.

Báo cáo dùng vị trí câu trong tệp gốc, tính từ 1 và bỏ qua phần đầu WebVTT, chú thích, khối kiểu và vùng. Hai câu tiếp nối đúng một mốc không bị tính là chồng nhau. Khi nhiều câu cùng hiện, mỗi câu bắt đầu sau chỉ được báo một lần, đối chiếu với câu trước đó có mốc kết thúc muộn nhất. Hai người nói cùng lúc có thể là chủ ý của người làm phụ đề.

## Các công cụ

| Nhóm | Mã dùng trong dòng lệnh |
| --- | --- |
| Làm sạch | `space`, `trim`, `blank`, `punct`, `join`, `invisible`, `nfc` |
| Tiếng Việt | `ascii-vi`, `slug`, `upper`, `lower`, `title`, `sentence`, `filename` |
| Dòng chữ | `unique`, `sort`, `reverse`, `number`, `unlist`, `freq`, `bullets` |
| Phụ đề | `transcript`, `check-subs`, `sort-subs`, `subs-csv`, `to-vtt`, `to-srt`, `delay`, `advance`, `renumber` |
| Dữ liệu | `pretty`, `compact`, `csv-json`, `json-csv`, `urls`, `emails`, `stats` |

## Dòng lệnh

Không cần cài thêm gói phụ thuộc. Các lệnh dưới đây chạy trong thư mục dự án.

```sh
node cli.js --list
node cli.js space ban-thao.txt
node cli.js transcript phu-de.srt > loi-thoai.txt
node cli.js check-subs phu-de.srt
node cli.js sort-subs phu-de.vtt > da-sap-xep.srt
node cli.js subs-csv phu-de.srt > thoi-luong.csv
node cli.js csv-json bang.csv > bang.json
node cli.js slug tieu-de.txt | node cli.js unique
```

Bỏ đối số tệp hoặc dùng `-` để đọc đầu vào chuẩn. Đầu ra là UTF-8. Mã thoát 1 chỉ lỗi đọc hoặc xử lý dữ liệu, mã 2 chỉ lỗi tham số. Hãy chọn tên tệp đích khác với tên tệp nguồn khi chuyển hướng đầu ra.

## Dùng trong JavaScript

```js
const {run} = require("./src/tools.js");
console.log(run("ascii-vi", "Cà phê sữa đá"));
// Ca phe sua da
```

## Kiểm thử và đóng gói

```sh
node --test
node build.js
```

Lệnh thứ hai tạo `dist/Gon-Chu.html` chứa sẵn CSS và JavaScript. Bạn có thể chép riêng tệp đó sang máy khác.

## Giới hạn cần biết

- Bộ chuyển đổi phụ đề giữ thời gian và lời thoại, đánh lại số thứ tự. Các khối NOTE, STYLE, REGION và thuộc tính vị trí WebVTT không được giữ lại. Nên lưu bản gốc trước khi biên tập.
- CSV dùng dấu phẩy và dòng tiêu đề duy nhất. Dữ liệu đọc từ CSV luôn là chuỗi. Khi xuất, chuỗi trông giống công thức bảng tính được thêm dấu nháy đơn phía trước. Trường JSON lồng nhau được chuyển thành văn bản JSON.
- Công cụ JSON dùng bộ phân tích chuẩn của JavaScript. Hãy đặt số định danh dài trong dấu nháy kép để bảo toàn độ chính xác.
- Tìm email và URL dùng mẫu thông dụng. Kết quả không xác nhận địa chỉ tồn tại. Công cụ thống kê đếm từ theo khoảng trắng.
- Công cụ văn bản chuẩn hóa xuống dòng thành LF. CSV xuất dùng CRLF.
