"use strict";
const fs = require("node:fs");
const path = require("node:path");
const read = file => fs.readFileSync(path.join(__dirname, file), "utf8");
const html = read("index.html")
  .replace('<link rel="stylesheet" href="style.css">', () => "<style>\n" + read("style.css") + "\n</style>")
  .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => "<script>\n" + read(file) + "\n</script>");
const dst = path.join(__dirname, "dist");
fs.mkdirSync(dst, {recursive: true});
fs.writeFileSync(path.join(dst, "Gon-Chu.html"), html);
