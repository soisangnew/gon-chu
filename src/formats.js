/* Helpers for subtitle files and comma-delimited tables. No network or storage. */
(function (root, build) {
  const formats = build();
  if (typeof module !== "undefined" && module.exports) module.exports = formats;
  else root.GonChuFormats = formats;
})(globalThis, function () {
  "use strict";

  function readCsv(text) {
    text = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    if (!text) throw new Error("CSV cần một dòng tiêu đề.");
    const rows = [];
    let row = [], field = "", state = "start";
    function endField() {
      row.push(field);
      field = "";
      state = "start";
    }
    function endRow() {
      endField();
      rows.push(row);
      row = [];
    }
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (state === "quoted") {
        if (ch !== '"') field += ch;
        else if (text[i + 1] === '"') { field += '"'; i++; }
        else state = "closed";
      } else if (ch === ",") endField();
      else if (ch === "\n") endRow();
      else if (ch === '"' && state === "start") state = "quoted";
      else if (state === "closed" || ch === '"') {
        throw new Error("Dấu ngoặc kép không đúng ở bản ghi " + (rows.length + 1) + ".");
      } else {
        field += ch;
        state = "plain";
      }
    }
    if (state === "quoted") throw new Error("Có ô CSV chưa đóng ngoặc kép.");
    if (row.length || state !== "start") endRow();
    const headers = rows.shift();
    if (headers.some(h => !h.trim()) || new Set(headers).size !== headers.length)
      throw new Error("Tên cột CSV phải khác nhau và không được để trống.");
    return rows.map((values, i) => {
      if (values.length !== headers.length)
        throw new Error("Bản ghi " + (i + 2) + " có số cột khác tiêu đề.");
      return Object.fromEntries(headers.map((h, j) => [h, values[j]]));
    });
  }

  function writeCsv(rows) {
    if (!Array.isArray(rows) || !rows.length || rows.some(x => !x || typeof x !== "object" || Array.isArray(x)))
      throw new Error("Cần mảng JSON có ít nhất một đối tượng.");
    const headers = [...new Set(rows.flatMap(Object.keys))];
    if (!headers.length || headers.some(k => !k.trim())) throw new Error("Thiếu tên cột.");
    // A very sparse array of objects can expand into a huge rectangular table.
    if (rows.length * headers.length > 2_000_000)
      throw new Error("Bảng CSV vượt 2 triệu ô. Hãy chia nhỏ dữ liệu hoặc giảm số cột.");
    function quote(value) {
      let s = value == null ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
      // Avoid interpreting untrusted spreadsheet cells as formulas.
      if (typeof value === "string" && /^(?:\s*[=+@-]|[\t\r\n])/.test(s)) s = "'" + s;
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    const lines = [headers.map(quote).join(",")];
    for (const row of rows)
      lines.push(headers.map(h => quote(Object.hasOwn(row, h) ? row[h] : null)).join(","));
    return lines.join("\r\n");
  }

  function toMs(time) {
    const p = time.split(/[,:.]/).map(Number);
    const [hour, min, sec, ms] = p.length === 4 ? p : [0, ...p];
    if (min >= 60 || sec >= 60 || hour > 99999) throw new Error("Mốc thời gian không hợp lệ.");
    return ((hour * 60 + min) * 60 + sec) * 1000 + ms;
  }
  function stamp(n, vtt) {
    const two = v => String(Math.floor(v)).padStart(2, "0");
    return [two(n / 3600000), two(n / 60000 % 60), two(n / 1000 % 60)].join(":") +
      (vtt ? "." : ",") + String(n % 1000).padStart(3, "0");
  }
  function readSubs(text) {
    const blocks = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim().split(/\n(?:[ \t]*\n)+/);
    const cues = [];
    const line = /^((?:\d{2,}):\d{2}(?::\d{2})?[.,]\d{3})\s*-->\s*((?:\d{2,}):\d{2}(?::\d{2})?[.,]\d{3})(?:\s+.*)?$/;
    for (let i = 0; i < blocks.length; i++) {
      const lines = blocks[i].split("\n");
      if (/^(NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0])) continue;
      if (i === 0 && /^WEBVTT(?:\s|$)/.test(lines[0])) {
        if (!blocks[i].includes("-->")) continue;
        lines.shift();
      }
      if (!lines[0]?.includes("-->")) lines.shift();
      const match = line.exec((lines.shift() || "").trim());
      if (!match || !lines.join("").trim())
        throw new Error("Kiểm tra nội dung và thời gian ở khối phụ đề " + (i + 1) + ".");
      // A second timing line must not silently become dialogue.
      if (lines.some(part => line.test(part.trim())))
        throw new Error("Có hai mốc thời gian trong khối " + (i + 1) + ". Thêm một dòng trống giữa hai câu phụ đề.");
      const start = toMs(match[1]), end = toMs(match[2]);
      if (end <= start) throw new Error("Thời gian kết thúc phải sau thời gian bắt đầu ở khối " + (i + 1) + ".");
      cues.push({ start, end, text: lines.join("\n") });
    }
    if (!cues.length) throw new Error("Chưa tìm thấy câu phụ đề.");
    return cues;
  }
  const byStart = (a, b) => a.start - b.start;

  function checkSubs(text) {
    const cues = readSubs(text);
    const order = [], overlaps = [];
    // Keep the original position even when SRT numbers are missing or repeated.
    const timeline = cues.map(({start, end}, i) => {
      if (i && start < cues[i - 1].start)
        order.push("Câu " + (i + 1) + " (" + stamp(start, true) + ") bắt đầu trước câu " + i + ".");
      return {start, end, number: i + 1};
    }).sort(byStart);

    // The interval ending latest can span several shorter, non-adjacent cues.
    let active = null;
    for (const cue of timeline) {
      if (active && cue.start < active.end) {
        const ms = Math.min(active.end, cue.end) - cue.start;
        overlaps.push("Câu " + cue.number + " (" + stamp(cue.start, true) + ") chồng " +
          ms + " ms với câu " + active.number + ".");
      }
      if (!active || cue.end > active.end) active = cue;
    }
    return ["Tổng số câu  " + cues.length, "Mốc bắt đầu lùi  " + order.length,
      "Câu chồng thời gian  " + overlaps.length, ...order, ...overlaps].join("\n");
  }

  function subsCsv(text) {
    return writeCsv(readSubs(text).map((cue, i) => ({
      "STT": i + 1, "Bắt đầu (ms)": cue.start, "Kết thúc (ms)": cue.end,
      "Thời lượng (ms)": cue.end - cue.start, "Lời thoại": cue.text
    })));
  }

  function convertSubs(text, kind, offset = 0) {
    const cues = readSubs(text);
    if (kind === "txt") return cues.map(c => c.text.replace(/<\/?(?:b|i|u|font|v|c|lang|ruby|rt)(?:[ .][^>]*)?>/gi, "")).join("\n");
    if (kind === "sorted-srt") cues.sort(byStart);
    const vtt = kind === "vtt";
    return (vtt ? "WEBVTT\n\n" : "") + cues.map((cue, i) => {
      const start = Math.max(0, cue.start + offset);
      const end = Math.max(start + 1, cue.end + offset);
      return (vtt ? "" : (i + 1) + "\n") + stamp(start, vtt) + " --> " + stamp(end, vtt) + "\n" + cue.text;
    }).join("\n\n") + "\n";
  }
  return {readCsv, writeCsv, readSubs, convertSubs, checkSubs, subsCsv};
});
