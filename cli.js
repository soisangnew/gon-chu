#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const {tools, run, readOption} = require("./src/tools.js");
const [id, ...args] = process.argv.slice(2);
const tool = tools.find(t => t.id === id);
const help = "node cli.js <mã> [tệp UTF-8 hoặc -] [--value số]\nnode cli.js --list\n";
const at = args.indexOf("--value");
const value = at < 0 ? undefined : args.splice(at, 2)[1];
const [path] = args;
if (id === "--list") {
  process.stdout.write(tools.map(t => t.id.padEnd(15) + " " + t.name +
    (t.option ? " · " + t.option.label + " · --value " + t.option.value : "")).join("\n") + "\n");
} else if (!id || id === "--help" || id === "-h") {
  process.stdout.write(help);
} else if (!tool || args.length > 1 || args.includes("--value") || (at >= 0 && (!tool.option || value === undefined))) {
  process.stderr.write("Tham số không hợp lệ.\n" + help);
  process.exitCode = 2;
} else {
  // Validate options before waiting for stdin.
  try { readOption(tool, value); }
  catch (e) {
    process.stderr.write(e.message + "\n");
    process.exitCode = 2;
    return;
  }
  try {
    const input = new TextDecoder("utf-8", {fatal: true}).decode(fs.readFileSync(path && path !== "-" ? path : 0));
    process.stdout.write(run(id, input, value));
  } catch (e) {
    process.stderr.write(e.message + "\n");
    process.exitCode = 1;
  }
}
