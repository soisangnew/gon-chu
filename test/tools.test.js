"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {spawnSync} = require("node:child_process");
const path = require("node:path");
const fs = require("node:fs");
const {tools, run} = require("../src/tools.js");
const fmt = require("../src/formats.js");
const srt = "9\n00:00:01,200 --> 00:00:02,800\nHuế\nTháng ba";
const expected = "1\n00:00:01,200 --> 00:00:02,800\nHuế\nTháng ba\n";
const vtt = "WEBVTT\n\n00:00:01.200 --> 00:00:02.800\nHuế\nTháng ba\n";

const cases = {
  space: ["  Xin \t chào \r\n  ếch ", "Xin chào\nếch"],
  trim: [" a   b \n c ", "a   b\nc"],
  blank: ["\n A\n\t\nB \n", " A\nB "],
  punct: ["Chào ,bạn ! Giá 3,5.", "Chào, bạn! Giá 3,5."],
  join: ["Hay \n quá\n\n  Đẹp\n lắm ", "Hay quá\n\nĐẹp lắm"],
  invisible: ["\uFEFFa\u200Bb\u00ad👩‍💻", "ab👩‍💻"],
  nfc: ["Ca\u0300 phe\u0302", "Cà phê"],
  "ascii-vi": ["Đẹp, đường phố ở Huế", "Dep, duong pho o Hue"],
  slug: ["Tết 2026 & Đà Nẵng!\n Cố đô ", "tet-2026-da-nang\nco-do"],
  upper: ["ếch ốp", "ẾCH ỐP"],
  lower: ["ĐÓ", "đó"],
  title: ["sÀi GÒn", "Sài Gòn"],
  sentence: ["ở đâu? đà nẵng!\nđi thôi", "Ở đâu? Đà nẵng!\nĐi thôi"],
  filename: ["CON.txt\nx: y.? \nabc.", "_CON.txt\nx- y.-\nabc"],
  unique: ["B\na\nB\nA", "B\na\nA"],
  sort: ["Đào\nDừa\nAn 10\nAn 2", "An 2\nAn 10\nDừa\nĐào"],
  reverse: ["một\nhai", "hai\nmột"],
  number: ["đỏ\n\ncam", "1. đỏ\n\n2. cam"],
  unlist: ["- A\n11) B\n• C\n-4.5", "A\nB\nC\n-4.5"],
  freq: ["A\nB\nB\n", "2 × B\n1 × A"],
  bullets: [" A\n\n B ", "- A\n\n- B"],
  transcript: [srt, "Huế\nTháng ba"],
  "check-subs": [srt, "Tổng số câu  1\nMốc bắt đầu lùi  0\nCâu chồng thời gian  0"],
  "sort-subs": [vtt, expected],
  "subs-csv": [srt, 'STT,Bắt đầu (ms),Kết thúc (ms),Thời lượng (ms),Lời thoại\r\n1,1200,2800,1600,"Huế\nTháng ba"'],
  "csv-subs": ['Bắt đầu (ms),Kết thúc (ms),Lời thoại\n1200,2800,"Huế\nTháng ba"', expected],
  "subs-json": [srt, '[\n  {\n    "start": 1200,\n    "end": 2800,\n    "text": "Huế\\nTháng ba"\n  }\n]'],
  "json-subs": ['[{"start":1200,"end":2800,"text":"Huế\\nTháng ba"}]', expected],
  "to-vtt": [srt, vtt],
  "to-srt": [vtt, expected],
  delay: [srt, expected.replace("01,200", "01,700").replace("02,800", "03,300")],
  advance: [srt, expected.replace("01,200", "00,700").replace("02,800", "02,300")],
  renumber: [srt, expected],
  pretty: ['{"a":1}', '{\n  "a": 1\n}'],
  compact: ['[ 2, "a b" ]', '[2,"a b"]'],
  "json-jsonl": ['[{"a":"Đà Nẵng"},false]', '{"a":"Đà Nẵng"}\nfalse'],
  "jsonl-json": ['"Đà Nẵng"\nfalse\n', '[\n  "Đà Nẵng",\n  false\n]'],
  "csv-json": ["mã\n004", '[\n  {\n    "mã": "004"\n  }\n]'],
  "json-csv": ['[{"a":2},{"b":"c,d"}]', 'a,b\r\n2,\r\n,"c,d"'],
  urls: ["https://example.org, https://example.org.", "https://example.org"],
  emails: ["thao+1@example.org thao+1@example.org", "thao+1@example.org"],
  stats: ["👩‍💻 e\u0301", "Ký tự  3\nTừ  2\nDòng  1\nĐoạn  1"],
  "shift-subs": [vtt, "1\n00:00:01,950 --> 00:00:03,550\nHuế\nTháng ba\n"],
  "scale-subs": [srt, "1\n00:00:00,960 --> 00:00:02,240\nHuế\nTháng ba\n"],
  "trim-overlaps": [srt, expected],
  gaps: [srt, "Khoảng trống từ 500 ms  0"],
  "reading-speed": [vtt, "Câu vượt 17 ký tự/giây  0 / 1"],
  "wrap-subs": [vtt, expected],
  "unique-subs": [srt + "\n\n" + srt, expected],
  "strip-tags": [srt.replace("Huế", "<i>Huế</i>"), expected]
};
test("All tools are unique and have examples", () => {
  assert.deepEqual(tools.map(t => t.id), Object.keys(cases));
  for (const tool of tools) assert.ok(run(tool.id, tool.example).length > 0);
});
for (const [id, [input, expectedValue]] of Object.entries(cases))
  test(id, () => assert.equal(run(id, input), expectedValue));

test("CSV supports embedded double-quotes and multiline cells", () => {
  const list = [{"mã": "001", ghi: 'a,b\nc"d'}, {"mã": "003", ghi: ""}];
  assert.deepEqual(fmt.readCsv(fmt.writeCsv(list)), list);
  assert.deepEqual(fmt.readCsv("id,__proto__\n1,x")[0].__proto__, "x");
});
test("CSV guards formula-like strings while preserving signed numbers", () => {
  assert.equal(fmt.writeCsv([{n:-1, f:"=1+1", k:" +42"}]), "n,f,k\r\n-1,'=1+1,' +42");
});
test("Errors do not silently drop data", () => {
  for (const sample of ["x,x\n1,2", "a,b\n1", 'x\n"z', "x,\n1,2", 'x\n"b"a'])
    assert.throws(() => fmt.readCsv(sample));
  for (const sample of ["wrong", "[]", "[1]", "{}", "null"]) assert.throws(() => run("json-csv", sample));
  for (const sample of ["", "x", srt.replace("02,800", "01,200"), srt.replace("01,200", "60,200")])
    assert.throws(() => run("to-vtt", sample));
  assert.throws(() => run("missing-tool", ""));
});
test("WebVTT settings, comments and cue IDs", () => {
  const v = "WEBVTT\n\nNOTE test\n\nid\n00:01.200 --> 00:02.800 align:start\nHuế\nTháng ba";
  assert.equal(run("to-srt", v), expected);
  assert.equal(run("to-srt", run("to-vtt", srt)), expected);
});
test("Offsets at a minute boundary and at zero", () => {
  assert.match(run("delay", srt.replace("02,800","59,900")), /00:01:00,400/);
  assert.match(run("advance","1\n00:00:00,000 --> 00:00:00,250\nHi"), /00:00:00,000 --> 00:00:00,001/);
});
test("Subtitle report refers to original positions and finds nested overlaps", () => {
  const file = [
    "WEBVTT", "NOTE ignored", "long\n00:01.000 --> 00:10.000\nA",
    "7\n00:07.000 --> 00:08.500\nB", "7\n00:02.000 --> 00:03.000\nC",
    "00:10.000 --> 00:11.000\nD"
  ].join("\n\n");
  assert.equal(run("check-subs", file), [
    "Tổng số câu  4", "Mốc bắt đầu lùi  1", "Câu chồng thời gian  2",
    "Câu 3 (00:00:02.000) bắt đầu trước câu 2.",
    "Câu 3 (00:00:02.000) chồng 1000 ms với câu 1.",
    "Câu 2 (00:00:07.000) chồng 1500 ms với câu 1."
  ].join("\n"));
});
test("Touching cues are allowed and a simultaneous cue is reported just once", () => {
  const file = ["00:01.000 --> 00:03.000\nA", "00:01.000 --> 00:04.000\nB",
    "00:02.999 --> 00:04.001\nC", "00:04.001 --> 00:05.000\nD"].join("\n\n");
  const report = run("check-subs", file);
  assert.match(report, /Mốc bắt đầu lùi  0\nCâu chồng thời gian  2/);
  assert.match(report, /chồng 2000 ms với câu 1/);
  assert.match(report, /chồng 1001 ms với câu 2/);
});
test("Stable chronological order preserves Vietnamese combining marks, lines and times", () => {
  const file = "\uFEFF" + [
    "20\n01:00:00,001 --> 01:00:01,010\nKết thúc",
    "11\n00:59:59,002 --> 01:00:00,000\nHuế\nTháng ba".normalize("NFD"),
    "11\n00:59:59,002 --> 00:59:59,010\nĐà Nẵng"
  ].join("\n\n").replace(/\n/g, "\r\n");
  const [last, first, second] = fmt.readSubs(file);
  const sorted = run("sort-subs", file);
  assert.deepEqual(fmt.readSubs(sorted), [first, second, last]);
  assert.equal(run("to-srt", run("to-vtt", sorted)), sorted);
  assert.equal(run("sort-subs", sorted), sorted);
  assert.equal(run("renumber", file), run("to-srt", file));
  assert.deepEqual(fmt.readSubs(run("renumber", file)), [last, first, second]);
});
test("Subtitle CSV keeps multiline dialogue together and escapes formulas", () => {
  const file = 'WEBVTT\n\n00:02.000 --> 00:03.005 align:start\n"Chào, Huế!"\nHẹn gặp lại.' +
    '\n\n00:01.999 --> 00:02.000\n=1+1';
  const data = fmt.readCsv(run("subs-csv", file));
  assert.equal(data.length, 2);
  assert.equal(data[0]["Lời thoại"], '"Chào, Huế!"\nHẹn gặp lại.');
  assert.equal(data[0]["Thời lượng (ms)"], "1005");
  assert.equal(data[1]["Lời thoại"], "'=1+1");
  assert.equal(data[1]["Thời lượng (ms)"], "1");
});
test("Timing tools reject missing separators and invalid durations", () => {
  for (const id of ["check-subs", "sort-subs", "subs-csv"]) {
    assert.throws(() => run(id, srt + "\n" + srt), /dòng trống/);
    assert.throws(() => run(id, srt.replace("02,800", "01,000")), /kết thúc/);
  }
});
test("A missing cue separator cannot silently swallow the next timecode", () => {
  assert.throws(() => run("transcript", srt + "\n" + srt), /dòng trống/);
  assert.equal(run("transcript", srt + "\n\n" + srt), "Huế\nTháng ba\nHuế\nTháng ba");
  assert.equal(run("transcript", srt + "\nA --> B"), "Huế\nTháng ba\nA --> B");
});
test("Wide sparse JSON data fails before the rectangular CSV is allocated", () => {
  const sparse = Array.from({length: 1500}, (_, i) => ({["key"+i]: i}));
  assert.throws(() => fmt.writeCsv(sparse), /2 triệu ô/);
  assert.equal(fmt.writeCsv(sparse.slice(0, 2)), "key0,key1\r\n0,\r\n,1");
});
test("CLI reads UTF-8 from stdin and exits on malformed input", () => {
  function cli(id, input) {
    return spawnSync(process.execPath, [path.join(__dirname, "../cli.js"),id], {input, encoding:"utf8"});
  }
  assert.equal(cli("slug","Đường về nhà").stdout,"duong-ve-nha");
  for (const id of ["check-subs", "sort-subs", "subs-csv"])
    assert.equal(cli(id, vtt).stdout, run(id, vtt));
  assert.equal(cli("--list","").stdout.trim().split("\n").length, tools.length);
  assert.equal(cli("compact","{").status,1);
  assert.equal(cli("other","").status,2);
});
test("UI refers to existing IDs and local assets", () => {
  const page = fs.readFileSync(path.join(__dirname, "../index.html"), "utf8");
  const app = fs.readFileSync(path.join(__dirname, "../app.js"), "utf8");
  const ids = Array.from(page.matchAll(/\bid="([^"]+)"/g), m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [,id] of app.matchAll(/\bel\("([^"]+)"\)/g)) assert.ok(ids.includes(id), id);
  for (const [,file] of page.matchAll(/(?:src|href)="([^"#]+)"/g))
    assert.ok(fs.existsSync(path.join(__dirname, "..", file)), file);
});
