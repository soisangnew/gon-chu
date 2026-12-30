(function (root, build) {
  if (typeof module !== "undefined" && module.exports) module.exports = build(require("./formats.js"), require("./subtitles.js"));
  else root.GonChu = build(root.GonChuFormats, root.GonChuSubtitles);
})(globalThis, function (fmt, subs) {
  "use strict";
  const groups = ["Làm sạch", "Tiếng Việt", "Dòng chữ", "Phụ đề", "Dữ liệu", "Biên tập phụ đề"];
  const examples = {
    intro: "  Hôm nay   trời   đẹp ,  mình đi dạo nhé !\n\n  Cà phê  sữa đá   ở   Sài Gòn .  \n  Một buổi sáng   thật nhẹ nhàng . ",
    vi: "Đà Nẵng & Hội An • Mùa hè 2026\nĐường đến bán đảo Sơn Trà",
    lines: "Cam\nTáo\nBưởi\nTáo\nDâu\nCam",
    numbered: "1. Xem bản nháp\n2. Sửa tiêu đề\n3. Gửi bài viết",
    subs: "7\n00:00:01,000 --> 00:00:03,500\nMột ngày ở Huế\n\n9\n00:00:04,000 --> 00:00:06,500\nSông Hương đón nắng sớm.",
    timing: "1\n00:00:03,000 --> 00:00:05,000\nỞ bến đò.\n\n2\n00:00:01,000 --> 00:00:03,250\nHẹn gặp nhau ở đâu?",
    long: "1\n00:00:01,000 --> 00:00:02,200\n<i>Chuyến tàu đầu tiên trong ngày</i> đang đến gần nhà ga nhỏ phía bên kia sông.",
    duplicate: "1\n00:00:01,000 --> 00:00:02,000\nXin chào!\n\n2\n00:00:01,000 --> 00:00:02,000\nXin chào!",
    subsJson: '[{"start":1200,"end":3800,"text":"Đường về nhà"}]',
    subsCsv: "Bắt đầu (ms),Kết thúc (ms),Lời thoại\n1200,3800,Đường về nhà",
    jsonl: '{"tên":"Cam","số lượng":4}\n{"tên":"Bưởi","số lượng":2}',
    vtt: "WEBVTT\n\n00:01.000 --> 00:03.000\nXin chào Huế!\n\n00:04.000 --> 00:06.500\nBắt đầu chuyến đi nhé.",
    csv: 'tên,số lượng,ghi chú\nCam,4,"ngọt, mọng nước"\nBưởi,2,quả nhỏ',
    json: '[{"tên":"Cam","số lượng":4},{"tên":"Bưởi","số lượng":2}]',
    contact: "Liên hệ hello@example.org hoặc team@example.org.\nĐọc thêm tại https://example.org/bai-viet và https://example.org/faq."
  };
  const fold = s => s.normalize("NFD").replace(/[\u0300\u0301\u0302\u0303\u0306\u0309\u031b\u0323]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "D").normalize("NFC");
  const lower = s => s.toLocaleLowerCase("vi");
  const upper = s => s.toLocaleUpperCase("vi");
  const rows = s => s.split("\n");
  const each = fn => s => rows(s).map(fn).join("\n");
  const distinct = a => [...new Set(a)];
  const collator = new Intl.Collator("vi", {numeric: true});
  function json(s) {
    try { return JSON.parse(s); }
    catch { throw new Error("JSON chưa hợp lệ. Kiểm tra dấu phẩy, dấu ngoặc và dấu nháy kép."); }
  }
  function toJsonLines(s) {
    const data = json(s);
    if (!Array.isArray(data) || !data.length) throw new Error("Cần một mảng JSON có ít nhất một phần tử.");
    return data.map(item => JSON.stringify(item)).join("\n");
  }
  function fromJsonLines(s) {
    const data = [];
    const lines = rows(s.replace(/^\uFEFF/, ""));
    for (const [i, line] of lines.entries()) {
      if (!line.trim()) continue;
      try { data.push(JSON.parse(line)); }
      catch { throw new Error("JSON không hợp lệ ở dòng " + (i + 1) + "."); }
    }
    if (!data.length) throw new Error("Cần ít nhất một dòng JSON.");
    return JSON.stringify(data, null, 2);
  }
  const tools = [];
  function add(group, id, name, desc, run, sample, ext = "txt", option) {
    tools.push({group: groups[group], id, name, desc, run, option,
      example: examples[sample || ["intro", "vi", "lines", "subs", "json", "subs"][group]], ext});
  }

  add(0, "space", "Dọn khoảng trắng", "Xóa khoảng trắng thừa ở đầu, cuối và giữa các từ. Giữ nguyên ngắt dòng.",
    each(l => l.trim().replace(/[^\S\r\n]+/gu, " ")));
  add(0, "trim", "Cắt mép từng dòng", "Chỉ xóa khoảng trắng ở đầu và cuối mỗi dòng.", each(l => l.trim()));
  add(0, "blank", "Bỏ dòng trống", "Loại các dòng không có nội dung.", s => rows(s).filter(l => l.trim()).join("\n"));
  add(0, "punct", "Sửa khoảng cách dấu câu", "Bỏ khoảng trắng trước dấu câu và thêm khoảng cách trước chữ tiếp theo.",
    s => s.replace(/[ \t]+([,.;:!?…])/g, "$1").replace(/([,;!?…])(?=\p{L})/gu, "$1 "));
  add(0, "join", "Nối dòng trong đoạn", "Nối các dòng bị ngắt khi sao chép. Dòng trắng vẫn ngăn cách các đoạn.",
    s => s.trim().split(/\n(?:[ \t]*\n)+/).map(p => p.trim().replace(/[ \t]*\n[ \t]*/g, " ")).join("\n\n"));
  add(0, "invisible", "Xóa ký tự ẩn", "Bỏ dấu cách độ rộng bằng 0, BOM, dấu nối mềm và ký tự ngăn ngắt từ.",
    s => s.replace(/[\u200B\u2060\uFEFF\u00AD]/g, ""));
  add(0, "nfc", "Chuẩn hóa Unicode", "Ghép ký tự và dấu thanh về dạng NFC để tìm kiếm, đối chiếu.", s => s.normalize("NFC"));

  add(1, "ascii-vi", "Bỏ dấu tiếng Việt", "Giữ chữ hoa, chữ thường và chuyển đ, Đ thành d, D.", fold);
  add(1, "slug", "Tạo đường dẫn ngắn", "Chuyển mỗi dòng thành một slug chữ thường, không dấu, ngăn bằng dấu gạch ngang.",
    each(l => lower(fold(l)).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")));
  add(1, "upper", "Viết hoa toàn bộ", "Chuyển mọi chữ cái thành chữ hoa.", upper);
  add(1, "lower", "Viết thường toàn bộ", "Chuyển mọi chữ cái thành chữ thường.", lower);
  add(1, "title", "Viết hoa đầu từ", "Đưa về chữ thường rồi viết hoa chữ đầu mỗi từ.",
    s => lower(s).replace(/(^|[^\p{L}\p{M}\p{N}])(\p{L})/gu, (_, sep, c) => sep + upper(c)));
  add(1, "sentence", "Viết hoa đầu câu", "Viết hoa sau dấu kết câu hoặc đầu dòng. Giữ nguyên các chữ còn lại.",
    s => s.replace(/(^|[.!?…\n])([ \t“"'(]*)(\p{L})/gu, (_, lead, space, c) => lead + space + upper(c)));
  add(1, "filename", "Làm sạch tên tệp", "Thay ký tự cấm trên Windows và tránh tên thiết bị dành riêng. Mỗi dòng một tên.",
    each(l => {
      let out = l.replace(/[<>:"/\\|?*\x00-\x1f]+/g, "-").trim().replace(/[. ]+$/, "");
      if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(out)) out = "_" + out;
      return out || (l ? "_" : "");
    }));

  add(2, "unique", "Lọc dòng trùng", "Giữ lần xuất hiện đầu của từng dòng. Có phân biệt hoa thường.",
    s => distinct(rows(s)).join("\n"));
  add(2, "sort", "Sắp xếp A đến Z", "Sắp xếp theo bảng chữ cái tiếng Việt và thứ tự số.", s => rows(s).sort(collator.compare).join("\n"));
  add(2, "reverse", "Đảo thứ tự dòng", "Đưa dòng cuối lên đầu mà không đảo chữ.", s => rows(s).reverse().join("\n"));
  add(2, "number", "Đánh số dòng", "Đánh số liên tục từ 1 và bỏ qua dòng trắng.", s => {
    let n = 0;
    return rows(s).map(l => l.trim() ? (++n) + ". " + l : "").join("\n");
  });
  add(2, "unlist", "Bỏ ký hiệu danh sách", "Bỏ số thứ tự, chấm tròn và dấu gạch đầu dòng.",
    each(l => l.replace(/^\s*(?:[-*•–]|\d+[.)])\s+/u, "")), "numbered");
  add(2, "freq", "Đếm tần suất dòng", "Đếm dòng không trống và xếp từ nhiều đến ít sau khi cắt mép.", s => {
    const counts = new Map();
    for (const value of rows(s).map(l => l.trim()).filter(Boolean)) counts.set(value, (counts.get(value) || 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]).map(([v, n]) => n + " × " + v).join("\n");
  });
  add(2, "bullets", "Tạo danh sách Markdown", "Đặt dấu gạch trước mỗi dòng có nội dung.", each(l => l.trim() ? "- " + l.trim() : ""), "lines", "md");

  const sub = (type, delay = 0) => s => fmt.convertSubs(s, type, delay);
  add(3, "transcript", "Tách lời thoại", "Tách lời thoại từ SRT hoặc VTT, bỏ số và thời gian.", sub("txt"));
  add(3, "check-subs", "Kiểm tra thời gian phụ đề", "Tìm mốc bắt đầu lùi và câu chồng thời gian. Số câu tính theo vị trí trong tệp gốc, từ 1.", fmt.checkSubs, "timing");
  add(3, "sort-subs", "Sắp xếp phụ đề", "Xếp theo thời gian bắt đầu và đánh số lại từ 1. Giữ nguyên thời gian từng câu. Xuất SRT.", sub("sorted-srt"), "timing", "srt");
  add(3, "subs-csv", "Xuất phụ đề sang CSV", "Mỗi câu một hàng, gồm số thứ tự, mốc bắt đầu, kết thúc, thời lượng (ms) và lời thoại.", fmt.subsCsv, "subs", "csv");
  add(3, "csv-subs", "Nhập phụ đề từ CSV", "Đọc cột Bắt đầu (ms), Kết thúc (ms) và Lời thoại theo thứ tự các hàng. Xuất SRT.", fmt.csvSubs, "subsCsv", "srt");
  add(3, "subs-json", "Xuất phụ đề sang JSON", "Lưu từng câu với start, end tính bằng mili giây và text là lời thoại.",
    s => JSON.stringify(fmt.readSubs(s), null, 2), "subs", "json");
  add(3, "json-subs", "Nhập phụ đề từ JSON", "Chuyển mảng các câu có start, end (ms) và text thành SRT.", s => fmt.writeSubs(json(s)), "subsJson", "srt");
  add(3, "to-vtt", "Chuyển SRT sang VTT", "Xuất WebVTT cơ bản từ phụ đề SRT.", sub("vtt"), "subs", "vtt");
  add(3, "to-srt", "Chuyển VTT sang SRT", "Chuyển nội dung và thời gian sang SRT, bỏ định vị và kiểu WebVTT.", sub("srt"), "vtt", "srt");
  add(3, "delay", "Hiện muộn 0,5 giây", "Cộng 500 ms cho mỗi mốc thời gian, xuất SRT.", sub("srt", 500), "subs", "srt");
  add(3, "advance", "Hiện sớm 0,5 giây", "Trừ 500 ms, không cho thời gian âm. Giữ mỗi câu tối thiểu 1 ms.", sub("srt", -500), "subs", "srt");
  add(3, "renumber", "Đánh lại số phụ đề", "Đánh số các câu từ 1 theo thứ tự đầu vào. Xuất SRT cơ bản.", sub("srt"), "subs", "srt");

  add(4, "pretty", "Định dạng JSON", "Căn lề bằng hai dấu cách cho mỗi cấp.", s => JSON.stringify(json(s), null, 2), "json", "json");
  add(4, "compact", "Thu gọn JSON", "Đưa JSON hợp lệ về một dòng duy nhất.", s => JSON.stringify(json(s)), "json", "json");
  add(4, "json-jsonl", "Chuyển JSON sang JSONL", "Tách từng phần tử trong mảng JSON thành một dòng riêng.", toJsonLines, "json", "jsonl");
  add(4, "jsonl-json", "Chuyển JSONL sang JSON", "Gộp mỗi dòng JSON thành một phần tử của mảng. Bỏ qua dòng trống.", fromJsonLines, "jsonl", "json");
  add(4, "csv-json", "Chuyển CSV sang JSON", "Dùng dòng đầu làm tiêu đề cột, giữ giá trị từng ô dưới dạng chuỗi.", s => JSON.stringify(fmt.readCsv(s), null, 2), "csv", "json");
  add(4, "json-csv", "Chuyển JSON sang CSV", "Tạo bảng từ một mảng đối tượng. Thêm nháy đơn trước chuỗi dễ bị hiểu là công thức.",
    s => fmt.writeCsv(json(s)), "json", "csv");
  add(4, "urls", "Lọc liên kết", "Tìm liên kết HTTP và HTTPS không trùng nhau, theo thứ tự xuất hiện.",
    s => distinct((s.match(/https?:\/\/[^\s<>"']+/gi) || []).map(x => x.replace(/[,.!?;:]+$/g, ""))).join("\n"), "contact");
  add(4, "emails", "Lọc địa chỉ email", "Tìm địa chỉ dạng thông dụng và bỏ bản trùng khớp.",
    s => distinct(s.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi) || []).join("\n"), "contact");
  add(4, "stats", "Thống kê văn bản", "Đếm ký tự hiển thị, từ tách theo khoảng trắng, dòng và đoạn.", s => {
    let size = 0;
    for (const _ of new Intl.Segmenter("vi").segment(s)) size++;
    return ["Ký tự  " + size, "Từ  " + (s.match(/\S+/gu) || []).length, "Dòng  " + (s ? rows(s).length : 0),
      "Đoạn  " + (s.trim() ? s.trim().split(/\n(?:[ \t]*\n)+/).length : 0)].join("\n");
  }, "intro");

  add(5, "shift-subs", "Dịch thời gian tùy chỉnh", "Số âm để hiện sớm hơn, số dương để hiện muộn hơn. Dừng nếu có câu lùi trước giây 0.",
    subs.shift, "subs", "srt", {label: "Độ dịch (ms)", min: -86400000, max: 86400000, value: 750});
  add(5, "scale-subs", "Đồng bộ theo tốc độ video", "Nhập tốc độ video mới. Ví dụ, 125% tương ứng phát nhanh gấp 1,25 lần. Mốc 0 giữ nguyên.",
    subs.scale, "subs", "srt", {label: "Tốc độ (%)", min: 10, max: 1000, value: 125});
  add(5, "trim-overlaps", "Thu ngắn câu chồng thời gian", "Cắt đuôi câu trước đến lúc câu sau bắt đầu nếu phần chồng nằm trong giới hạn. Giữ câu đồng thời hoặc lồng nhau.",
    subs.trimOverlaps, "timing", "srt", {label: "Chồng tối đa (ms)", min: 1, max: 10000, value: 250});
  add(5, "gaps", "Tìm khoảng trống phụ đề", "Liệt kê khoảng giữa các câu khi không có phụ đề trên màn hình. Không phân tích âm thanh.",
    subs.gaps, "subs", "txt", {label: "Khoảng tối thiểu (ms)", min: 1, max: 86400000, value: 500});
  add(5, "reading-speed", "Kiểm tra tốc độ đọc", "Tìm câu có nhiều ký tự mỗi giây hơn ngưỡng đã chọn. Tính cả khoảng cách giữa các từ, bỏ thẻ định dạng.",
    subs.readingSpeed, "long", "txt", {label: "Ký tự mỗi giây", min: 1, max: 200, value: 17});
  add(5, "wrap-subs", "Ngắt dòng phụ đề", "Xuống dòng ở khoảng trắng, giữ ngắt dòng gốc. Từ dài hơn giới hạn vẫn được giữ trọn.",
    subs.wrap, "long", "srt", {label: "Ký tự mỗi dòng", min: 1, max: 200, value: 36});
  add(5, "unique-subs", "Lọc câu phụ đề trùng", "Giữ bản đầu nếu lời thoại và cả hai mốc thời gian cùng trùng nhau.", subs.unique, "duplicate", "srt");
  add(5, "strip-tags", "Bỏ thẻ định dạng phụ đề", "Bỏ thẻ định dạng thông dụng và mốc bên trong lời thoại. Giữ thời gian của câu và xuất SRT.", subs.stripTags, "long", "srt");

  function readOption(tool, value) {
    const opt = tool.option;
    if (opt) {
      if (value === undefined) value = opt.value;
      if (!/^[+-]?\d+$/.test(String(value)) || +value < opt.min || +value > opt.max)
        throw new Error(opt.label + " cần là số nguyên từ " + opt.min + " đến " + opt.max + ".");
      return Number(value);
    } else if (value !== undefined) throw new Error("Công cụ này không nhận tham số tùy chỉnh.");
  }
  function run(id, input, value) {
    const tool = tools.find(t => t.id === id);
    if (!tool) throw new Error("Không tìm thấy công cụ " + id + ".");
    return tool.run(String(input).replace(/\r\n?/g, "\n"), readOption(tool, value));
  }
  return {tools, run, groups, fold, readOption};
});
