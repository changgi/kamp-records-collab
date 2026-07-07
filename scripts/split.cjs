#!/usr/bin/env node
// KAMP v3 단일파일 → 모듈 분리기 (기록용)
// 사용: node scripts/split.js <단일파일.jsx>
const fs = require("fs");
const inFile = process.argv[2] || "kamp-v3-lite.jsx";
const src = fs.readFileSync(inFile, "utf8");
const lines = src.split("\n");
const ci = lines.findIndex(l => l.startsWith("export default function KAMP3"));
if (ci < 0) { console.error("KAMP3 컴포넌트 시작을 찾지 못함"); process.exit(1); }

const pre = lines.slice(0, ci).filter(l => !/^import /.test(l)).join("\n");
const names = [...new Set([
  ...[...pre.matchAll(/^(?:const|let|var)\s+(\w+)\s*=/gm)].map(m => m[1]),
  ...[...pre.matchAll(/^function\s+(\w+)/gm)].map(m => m[1])
])];

// core.jsx — 데이터·유틸·공통 UI (원본은 전역 h=React.createElement 가정 → 헤더에서 주입)
const core = [
  '// ═══ KAMP v3 코어 모듈 (데이터·유틸·공통 UI) — scripts/split.js 로 생성 ═══',
  'import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";',
  'const h = React.createElement; // 원본 단일파일의 전역 h 관례 유지',
  '',
  pre,
  '',
  '// 테마 가변 상태 setter (ES 모듈 live binding으로 App에 전파)',
  'export const __syncTheme = (themeObj, light) => { T = themeObj; isLight = light; };',
  '',
  'export {',
  '  ' + names.join(",\n  "),
  '};',
  ''
].join("\n");
fs.writeFileSync("src/data/core.jsx", core);

// App.jsx — KAMP3 컴포넌트 (테마 재할당 1곳을 setter 호출로 치환)
let comp = lines.slice(ci).join("\n").replace(
  'T=THEMES[themeId]||THEMES.dark; isLight=themeId==="light";',
  '__syncTheme(THEMES[themeId]||THEMES.dark, themeId==="light");'
);
const app = [
  'import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";',
  'import {',
  '  __syncTheme,',
  '  ' + names.join(",\n  "),
  '} from "./data/core.jsx";',
  '',
  comp
].join("\n");
fs.writeFileSync("src/App.jsx", app);
console.log(`분리 완료: 식별자 ${names.length}개, core ${Math.round(core.length/1024)}KB, App ${Math.round(app.length/1024)}KB`);
