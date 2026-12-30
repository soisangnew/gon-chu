# Gọn Chữ

50 tiện ích xử lý văn bản tiếng Việt, phụ đề và dữ liệu. Chạy ngoại tuyến trong trình duyệt hoặc dùng từ dòng lệnh với Node.js 20 trở lên. Mã nguồn được phát hành theo [giấy phép MIT](LICENSE).

**[Tải Gọn Chữ dạng một tệp HTML](https://github.com/soisangnew/gon-chu/releases/latest/download/Gon-Chu.html)** · [Hướng dẫn đóng góp](CONTRIBUTING.md) · [Mã nguồn ban đầu](https://github.com/hoangbaoanh0355-svg/gon-chu)

Gọn Chữ is an offline toolkit for Vietnamese text, subtitles, CSV and JSON. Download the HTML file, open it in a modern browser and select **Dùng mẫu** to try an example. All processing stays on your device. No sign-in or installation is required.

## Phiên bản 1.2.0

Bạn có thể chỉnh thời gian cho toàn bộ phụ đề, phát hiện câu khó đọc và sửa lời thoại trong bảng tính. Bản này bổ sung 13 công cụ. Sáu công cụ có ô nhập số, ghi nhớ riêng từng giá trị cho đến khi đóng trang. Bấm **Mặc định** để đặt lại công cụ đang dùng.

| Mã | Cách dùng | Mặc định |
| --- | --- | --- |
| `shift-subs` | Dịch toàn bộ phụ đề. Số âm để hiện sớm, số dương để hiện muộn. Nếu một câu lùi trước giây 0, công cụ báo vị trí câu đó. | +750 ms |
| `scale-subs` | Đồng bộ khi thay đổi tốc độ video từ đầu. Mỗi mốc mới bằng mốc cũ nhân 100 rồi chia cho tốc độ phần trăm, làm tròn tới ms. Mỗi câu dài ít nhất 1 ms. | 125% |
| `trim-overlaps` | Thu ngắn đuôi câu trước nếu chồng nhẹ lên câu liền sau theo thời gian. Các câu đồng thời hoặc lồng nhau có thể cần chỉnh tay. | Tối đa 250 ms |
| `gaps` | Liệt kê khoảng trống giữa các câu, kể cả khi phụ đề gốc chưa sắp xếp. Công cụ chỉ đọc tệp phụ đề. | Từ 500 ms |
| `reading-speed` | Tìm câu vượt ngưỡng đọc. Mỗi cụm chữ và dấu tổ hợp tính là một ký tự. Các khoảng trắng liên tiếp được tính như một dấu cách. | 17 ký tự/giây |
| `wrap-subs` | Ngắt dòng ở ranh giới từ, giữ dòng có sẵn và không tách từ dài. Dấu gạch đầu dòng đi kèm từ đầu tiên. | 36 ký tự/dòng |

Các ngưỡng trên là điểm khởi đầu để bạn tự điều chỉnh. Thử **Dùng mẫu** để xem tác dụng trước khi mở tệp thật.

- **Lời thoại** · `unique-subs` chỉ bỏ câu trùng cả lời và hai mốc thời gian. `strip-tags` bỏ thẻ kiểu chữ, tên người nói trong thẻ và mốc WebVTT bên trong lời thoại.
- **Trao đổi dữ liệu** · `csv-subs` nhập CSV thành SRT. `subs-json` và `json-subs` chuyển đổi qua mảng đối tượng như `[{"start":1200,"end":3800,"text":"Đường về nhà"}]`. Thời gian là số nguyên theo ms.
- **Xử lý theo dòng** · `json-jsonl` tách mảng thành từng dòng JSON. `jsonl-json` đọc lại tệp JSONL hoặc NDJSON, bỏ dòng trắng và báo số dòng nếu có lỗi.

## Dùng ngay

1. Tải mã nguồn, giải nén rồi mở `index.html` trong trình duyệt hiện đại. Giữ các tệp ở đúng vị trí sau khi giải nén.
2. Chọn công cụ ở danh sách bên trái hoặc menu trên điện thoại. Trên máy tính, nhấn `/` để tìm theo tên có dấu hoặc không dấu.
3. Dán nội dung, chọn **Mở tệp** hoặc thử **Dùng mẫu**. Kết quả cập nhật ngay khi nhập.
4. Dùng **Sao chép**, **Tải về** hoặc **Dùng kết quả làm đầu vào** để nối các bước. **Hoàn tác** khôi phục một lần thay đầu vào gần nhất.

Giao diện đọc tệp văn bản UTF-8 tối đa 2 MiB. Không gửi dữ liệu đến máy chủ, không lưu lịch sử sau khi đóng trang. Nếu trình duyệt chặn sao chép từ tệp cục bộ, ứng dụng sẽ chọn kết quả để bạn nhấn Ctrl+C hoặc ⌘C.

## Ví dụ

### Sửa lời thoại bằng bảng tính

1. Chọn **Xuất phụ đề sang CSV**, mở tệp SRT hoặc WebVTT rồi bấm **Tải về**.
2. Mở CSV với mã hóa UTF-8 và dấu phẩy phân cột. Chỉnh cột **Lời thoại**. Giữ các cột **Bắt đầu (ms)** và **Kết thúc (ms)** là số nguyên. Nếu đổi thời gian, sửa trực tiếp hai cột này.
3. Lưu CSV UTF-8. Trong Gọn Chữ, chọn **Nhập phụ đề từ CSV**, mở tệp vừa lưu và kiểm tra kết quả. Tệp SRT sẽ theo thứ tự hàng và đánh số lại từ 1. Hai cột **STT** và **Thời lượng (ms)** chỉ dùng để tham khảo.
4. Chọn **Tải về** để lưu một bản mới. Khi cần, bấm **Dùng kết quả làm đầu vào** rồi chọn **Kiểm tra thời gian phụ đề**.

Khi xuất CSV, lời thoại bắt đầu bằng dấu nháy đơn được thêm một dấu nháy đơn nữa. Khi nhập, công cụ gỡ một dấu nháy bảo vệ trước chuỗi giống công thức hoặc trước dấu nháy đơn khác. Nếu bảng tính thay đổi dữ liệu, hãy đối chiếu với bản gốc. Dùng JSON để giữ nguyên lời thoại khi trao đổi giữa các chương trình.

### Làm sạch văn bản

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
| Phụ đề | `transcript`, `check-subs`, `sort-subs`, `subs-csv`, `csv-subs`, `subs-json`, `json-subs`, `to-vtt`, `to-srt`, `delay`, `advance`, `renumber` |
| Dữ liệu | `pretty`, `compact`, `json-jsonl`, `jsonl-json`, `csv-json`, `json-csv`, `urls`, `emails`, `stats` |
| Biên tập phụ đề | `shift-subs`, `scale-subs`, `trim-overlaps`, `gaps`, `reading-speed`, `wrap-subs`, `unique-subs`, `strip-tags` |

## Dòng lệnh

Không cần cài thêm gói phụ thuộc. Các lệnh dưới đây chạy trong thư mục dự án.

```sh
node cli.js --list
node cli.js space ban-thao.txt
node cli.js transcript phu-de.srt > loi-thoai.txt
node cli.js check-subs phu-de.srt
node cli.js sort-subs phu-de.vtt > da-sap-xep.srt
node cli.js subs-csv phu-de.srt > thoi-luong.csv
node cli.js csv-subs da-dich.csv > da-dich.srt
node cli.js shift-subs phu-de.srt --value -350 > som-350ms.srt
node cli.js scale-subs phu-de.srt --value 125 > toc-do-125.srt
node cli.js wrap-subs phu-de.srt --value 32 > da-ngat-dong.srt
node cli.js reading-speed phu-de.srt --value 18
node cli.js subs-json phu-de.srt | node cli.js json-jsonl > loi-thoai.jsonl
node cli.js csv-json bang.csv > bang.json
node cli.js slug tieu-de.txt | node cli.js unique
```

Bỏ đối số tệp hoặc dùng `-` để đọc đầu vào chuẩn. Đầu ra là UTF-8. Mã thoát 1 chỉ lỗi đọc hoặc xử lý dữ liệu, mã 2 chỉ lỗi tham số. Hãy chọn tên tệp đích khác với tên tệp nguồn khi chuyển hướng đầu ra.

## Dùng trong JavaScript

```js
const {run} = require("./src/tools.js");
console.log(run("ascii-vi", "Cà phê sữa đá"));
// Ca phe sua da
console.log(run("shift-subs", "1\n00:00:02,000 --> 00:00:04,000\nHuế", -350));
// 1
// 00:00:01,650 --> 00:00:03,650
// Huế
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
