"use strict";
const {test} = require("node:test");
const assert = require("node:assert/strict");
const {spawnSync} = require("node:child_process");
const path = require("node:path");
const {run, tools} = require("../src/tools.js");
const {readSubs, writeSubs} = require("../src/formats.js");

const cue = (start, end, text = "Huế") => ({start, end, text});
const sample = writeSubs([cue(1250, 2850), cue(5000, 6800, "Đà Nẵng")]);
const change = (tool, list, value) => readSubs(run(tool, writeSubs(list), value));

test("CSV and JSON round trips preserve multilines, leading apostrophes and literal formulas", () => {
  const dialogue = ['"Chào, Huế!"\nĐến chưa?', "'Bên sông'", "- Xin chào!", "'- Lời đáp",
    "''=1", "=1+1", " +2", "@tên", "\tLời thoại", "👩‍💻 Đường về".normalize("NFD")];
  const srt = writeSubs(dialogue.map((s, i) => cue(i * 1000, i * 1000 + 500, s)));
  for (const target of ["csv", "json"]) {
    const data = run("subs-" + target, srt);
    assert.equal(run(target + "-subs", data), srt);
  }
  assert.match(run("subs-csv", srt), /,'- Xin chào!/);
});

test("CSV imports reordered columns, CRLF and a replacement line of dialogue", () => {
  const rows = '\uFEFFLời thoại,Kết thúc (ms),Bắt đầu (ms),STT\r\n"Xin chào,\r\nHà Nội!",2200,0,18';
  assert.deepEqual(readSubs(run("csv-subs", rows)), [cue(0, 2200, "Xin chào,\nHà Nội!")]);
  const edit = run("subs-csv", sample).replace("Huế", "Hue City");
  assert.deepEqual(readSubs(run("csv-subs", edit))[0], cue(1250, 2850, "Hue City"));
});

test("Invalid CSV and JSON fail before writing partial or ambiguous subtitles", () => {
  for (const value of ["a,b\n1,2", "Lời thoại,Kết thúc (ms),Bắt đầu (ms)\nA,10,",
    "Bắt đầu (ms),Kết thúc (ms),Lời thoại\n1.2,2,x", "Lời thoại,Kết thúc (ms),Bắt đầu (ms)\nA,10,10"])
    assert.throws(() => run("csv-subs", value));
  for (const item of [null, {}, cue("1", 2), cue(2, 1), cue(-1, 1), cue(0, 1.2), cue(0, 360000000000),
    cue(0, 5, false), cue(0, 1, "\n"), cue(0, 1, "a\n \nb"), cue(0, 1, "a\n00:01.000 --> 00:02.000\nb")])
    assert.throws(() => run("json-subs", JSON.stringify([cue(0, 1), item])), /câu 2/i);
  for (const value of ["{}", "null", "[]", "[oops"]) assert.throws(() => run("json-subs", value));
});

test("Custom shifts preserve duration, allow zero and report the first invalid source position", () => {
  const list = [cue(5000, 5001), cue(1000, 1800)];
  assert.deepEqual(change("shift-subs", list, -1000), [cue(4000, 4001), cue(0, 800)]);
  assert.throws(() => change("shift-subs", list, -1001), /Câu 2/);
  assert.equal(run("shift-subs", sample, 0), sample);
  assert.equal(run("shift-subs", run("shift-subs", sample, 750), -750), sample);
});

test("Scaling uses absolute timestamps and preserves minimum durations", () => {
  assert.deepEqual(change("scale-subs", [cue(0, 1), cue(3600000, 3600011)], 200),
    [cue(0, 1), cue(1800000, 1800006)]);
  assert.deepEqual(change("scale-subs", [cue(125, 1000)], 50), [cue(250, 2000)]);
  assert.equal(run("scale-subs", sample, "100"), sample);
});

test("Short overlaps are trimmed in source order, leaving gaps, equal starts and long overlaps alone", () => {
  const list = [cue(1500, 3000), cue(0, 1600), cue(4000, 5200), cue(5000, 7500)];
  assert.deepEqual(change("trim-overlaps", list, 100), [list[0], cue(0, 1500), list[2], list[3]]);
  const simultaneous = [cue(100, 150), cue(100, 160), cue(155, 320), cue(500, 700), cue(520, 600)];
  assert.deepEqual(change("trim-overlaps", simultaneous, 300), simultaneous);
});

test("Empty intervals ignore nested cues and use an inclusive minimum duration", () => {
  const input = writeSubs([cue(3400, 4000), cue(100, 3000), cue(345, 450), cue(4000, 4200)]);
  assert.equal(run("gaps", input, 400), "Khoảng trống từ 400 ms  1\n00:00:03.000 → 00:00:03.400  ·  400 ms");
  assert.equal(run("gaps", input, 401), "Khoảng trống từ 401 ms  0");
});

test("Reading speed counts combining accents and emoji as displayed characters", () => {
  const input = writeSubs([cue(0, 1000, "<b>Huế</b>\n👩‍💻".normalize("NFD"))]);
  assert.match(run("reading-speed", input, 4), /5,00 ký tự\/giây/);
  assert.match(run("reading-speed", input, 5), /0 \/ 1/);
});

test("Wrapping preserves words, tags, accents and explicit dialogue lines", () => {
  const first = "Đà Nẵng".normalize("NFD");
  const line = "<v Bảo Anh>" + first + " rất đẹp\n- ABCDEFGHI";
  const [out] = change("wrap-subs", [cue(0, 1000, line)], 7);
  assert.equal(out.text, "<v Bảo Anh>" + first + "\nrất đẹp\n- ABCDEFGHI");
  assert.equal(change("wrap-subs", [out], 7)[0].text, out.text);
});

test("Wrapping avoids a single final word when another word fits", () => {
  const [out] = change("wrap-subs", [cue(0, 500, "Hà Nội mùa thu")], 10);
  assert.equal(out.text, "Hà Nội\nmùa thu");
});

test("Only entire repeated cues are removed, even when non-adjacent", () => {
  const list = [cue(0, 1), cue(1000, 1200), cue(0, 1, "Hà Nội")];
  assert.deepEqual(change("unique-subs", [...list, list[0]]), list);
});

test("Removing tags preserves mathematical comparisons and rejects empty output", () => {
  assert.deepEqual(change("strip-tags", [cue(0, 1000, "<v An>3 < 5 <i>đúng</i><00:00.500>")]),
    [cue(0, 1000, "3 < 5 đúng")]);
  assert.throws(() => change("strip-tags", [cue(0, 1000, "<i></i>")]), /lời thoại/);
});

test("JSON Lines accepts blank lines and reports the original invalid line", () => {
  const array = [{text: "Dòng 1\nDòng 2"}, 0, null, [], false, "X"];
  const lines = run("json-jsonl", JSON.stringify(array));
  assert.equal(lines.split("\n").length, array.length);
  assert.deepEqual(JSON.parse(run("jsonl-json", "\uFEFF" + lines)), array);
  assert.throws(() => run("jsonl-json", "{}\n\n{"), /dòng 3/);
  assert.throws(() => run("json-jsonl", "{}"));
  assert.throws(() => run("jsonl-json", "\n"));
});

test("Every configurable tool checks its limits", () => {
  for (const t of tools.filter(t => t.option)) {
    for (const bad of ["", " ", "1.5", "1e2", NaN, t.option.min - 1, t.option.max + 1])
      assert.throws(() => run(t.id, t.example, bad), /số nguyên/);
  }
  assert.throws(() => run("to-vtt", sample, 100), /tham số/);
});

test("CLI accepts a negative option on either side of stdin and checks invalid flags", () => {
  const cli = (...args) => spawnSync(process.execPath, [path.join(__dirname, "../cli.js"), ...args],
    {input: sample, encoding: "utf8"});
  for (const args of [["-", "--value", "-500"], ["--value", "-500", "-"]]) {
    const result = cli("shift-subs", ...args);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, run("shift-subs", sample, -500));
  }
  assert.equal(cli("shift-subs", "--value", "xx").status, 2);
  assert.equal(cli("shift-subs", "--value").status, 2);
  assert.equal(cli("scale-subs", "--value", "0").status, 2);
  assert.equal(cli("scale-subs", "--value", "100", "--value").status, 2);
  assert.equal(cli("to-vtt", "--value", "1").status, 2);
});
