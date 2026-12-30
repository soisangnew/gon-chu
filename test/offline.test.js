"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {execFileSync} = require("node:child_process");
const base = path.join(__dirname, "..");

function start(html) {
  class Element {
    constructor(tagName) {
      this.tagName = tagName;
      this.children = [];
      this.value = "";
      this.classList = {toggle() {}};
    }
    get childElementCount() {return this.children.length;}
    setAttribute(k, v) { this[k] = v; }
    addEventListener(name, cb) {this["on" + name] = cb;}
    append(el) {this.children.push(el);}
    replaceChildren() {this.children = [];}
    querySelectorAll(tag) {return this.children.filter(x => x.tagName === tag);}
    focus() {}
  }
  const els = {};
  for (const m of html.matchAll(/<(\w+)[^>]*\sid="([^"]+)"/g)) els[m[2]] = new Element(m[1]);
  const document = {
    getElementById: id => els[id],
    createElement: tag => new Element(tag),
    addEventListener() {}
  };
  const context = vm.createContext({
    document, location: {hash: ""}, Option: class {}, Blob, TextDecoder, clearTimeout, setTimeout
  });
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 4);
  for (const code of scripts) vm.runInContext(code[1], context, {timeout: 3000});
  return els;
}

test("Standalone build runs offline on the test DOM", async () => {
  execFileSync(process.execPath, [path.join(base, "build.js")]);
  const html = fs.readFileSync(path.join(base, "dist/Gon-Chu.html"), "utf8");
  assert.doesNotMatch(html, /<script src|<link rel="stylesheet"/);
  const ui = start(html);
  assert.equal(ui.tools.querySelectorAll("button").length, 50);
  assert.equal(ui.copy.disabled, true);
  ui.sample.onclick();
  assert.ok(ui.result.value.startsWith("Hôm nay trời đẹp"));
  ui.query.value = "bo dau";
  ui.query.oninput();
  const matches = ui.tools.querySelectorAll("button");
  assert.equal(matches.length, 1);
  matches[0].onclick();
  assert.ok(ui.result.value.includes("Hom nay"));
  const original = ui.source.value;
  ui.reuse.onclick();
  assert.notEqual(ui.source.value, original);
  ui.undo.onclick();
  assert.equal(ui.source.value, original);
  ui.mobile.value = "csv-json";
  ui.mobile.onchange();
  assert.ok(ui.status.textContent.length > 0);
  assert.equal(ui.result.value, "");
  assert.ok(ui.download.disabled);
  ui.sample.onclick();
  assert.equal(JSON.parse(ui.result.value)[1]["tên"], "Bưởi");
  await ui.file.onchange({target:{files:[new Blob(["x\n1"])]}});
  assert.equal(JSON.parse(ui.result.value)[0].x, "1");
  await ui.file.onchange({target:{files:[new Blob([new Uint8Array([255])])]}});
  assert.match(ui.status.textContent, /UTF-8/);
  assert.equal(ui.source.value, "x\n1");
  ui.clear.onclick();
  assert.equal(ui.source.value, "");
  assert.equal(ui.result.value, "");
  ui.query.value = "kiem tra thoi gian";
  ui.query.oninput();
  const [check] = ui.tools.querySelectorAll("button");
  check.onclick();
  ui.sample.onclick();
  assert.match(ui.result.value, /chồng 250 ms/);
  const source = ui.source.value;
  ui.mobile.value = "sort-subs";
  ui.mobile.onchange();
  assert.equal(ui.extension.textContent, ".srt");
  assert.ok(ui.result.value.startsWith("1\n00:00:01,000"));
  ui.mobile.value = "subs-csv";
  ui.mobile.onchange();
  assert.equal(ui.source.value, source);
  assert.equal(ui.extension.textContent, ".csv");
  assert.ok(ui.result.value.includes("1,3000,5000,2000,Ở bến đò."));
  ui.source.value = "Dòng thiếu thời gian";
  ui.source.oninput();
  assert.match(ui.status.textContent, /khối phụ đề/);
  assert.equal(ui.download.disabled, true);
  assert.equal(ui.result.value, "");

  const choose = id => {ui.mobile.value = id; ui.mobile.onchange();};
  choose("shift-subs");
  ui.sample.onclick();
  assert.equal(ui.options.hidden, false);
  assert.equal(ui.value.value, "750");
  ui.value.value = "-250";
  ui.value.oninput();
  assert.match(ui.result.value, /00:00:00,750/);
  const shifted = ui.result.value;
  ui.reuse.onclick();
  choose("scale-subs");
  assert.equal(ui.value.value, "125");
  ui.undo.onclick();
  assert.equal(ui.result.value, shifted);
  assert.equal(ui.value.value, "-250");
  ui.value.value = "";
  ui.value.oninput();
  assert.equal(ui.download.disabled, true);
  assert.equal(ui.result.value, "");
  ui.reset.onclick();
  assert.match(ui.result.value, /00:00:01,750/);
  choose("subs-csv");
  assert.equal(ui.options.hidden, true);
  ui.reuse.onclick();
  choose("csv-subs");
  assert.match(ui.result.value, /00:00:01,000 --> 00:00:03,500\nMột ngày ở Huế/);
  assert.equal(ui.extension.textContent, ".srt");
  assert.equal(ui.download.disabled, false);
});
