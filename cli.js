#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const {tools, run} = require("./src/tools.js");
const [id, path, ...extra] = process.argv.slice(2);
const help = "node cli.js <mã> [tệp UTF-8]\nnode cli.js --list\n";
if (id === "--list") {
  process.stdout.write(tools.map(t => t.id.padEnd(15) + " " + t.name).join("\n") + "\n");
} else if (!id || id === "--help" || id === "-h") {
  process.stdout.write(help);
} else if (extra.length || !tools.some(t => t.id === id)) {
  process.stderr.write("Tham số không hợp lệ.\n" + help);
  process.exitCode = 2;
} else {
  try {
    const input = new TextDecoder("utf-8", {fatal: true}).decode(fs.readFileSync(path && path !== "-" ? path : 0));
    process.stdout.write(run(id, input));
  } catch (e) {
    process.stderr.write(e.message + "\n");
    process.exitCode = 1;
  }
}
