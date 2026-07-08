#!/usr/bin/env node
// 빌드 산출물 스모크 체크 (CI용)
const fs = require("fs");
const must = ["dist/index.html", "dist/manifest.webmanifest", "dist/icon.svg"];
let ok = true;
for (const f of must) {
  if (!fs.existsSync(f)) { console.error("❌ missing:", f); ok = false; }
}
const html = fs.readFileSync("dist/index.html", "utf8");
if (!/assets\/index-.*\.js/.test(html)) { console.error("❌ JS 번들 링크 없음"); ok = false; }
if (!html.includes("og:title")) { console.error("❌ OG 메타 없음"); ok = false; }
console.log(ok ? "✅ smoke passed" : "smoke failed");
process.exit(ok ? 0 : 1);
