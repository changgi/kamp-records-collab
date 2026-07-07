# scripts/

`split.js` — 단일파일(`standalone/` 원형)에서 `src/data/core.jsx` + `src/App.jsx`를
자동 분리했던 마이그레이션 스크립트 기록입니다. 현재는 src/가 원본(source of truth)이며,
단일파일 배포판은 `npm run build:standalone`(로드맵)으로 재생성할 예정입니다.
