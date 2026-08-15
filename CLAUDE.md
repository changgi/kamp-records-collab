# CLAUDE.md — KAMP v3 프로젝트 가이드

이 문서는 Claude Code가 이 저장소에서 작업할 때 반드시 따라야 할 규칙과 맥락입니다.

## 프로젝트 개요

**KAMP v3** (Korea Archives Management Platform) — 한국 공공기록관리 기관 통합 분석 대시보드.
React 18 + Vite 6 SPA. 50개 기관·36개 기능 탭·AI 분석 27곳. 현재 **v3.4.0** (보안 하드닝 완료).

- 소유자: 카일 (@카일의_AI_기록관리, GitHub `changgi`) · MIT · 서명 *Soli Deo Gloria*
- 데모 데이터 기준일: **2025-02-08** (아래 "시계 고정" 규칙 참조)

## 자주 쓰는 명령어

```bash
npm run dev          # 개발 서버 (5173)
npm run build        # 프로덕션 빌드 → dist/ (gzip ≈ 262KB, 3청크)
npm run test:e2e     # Playwright E2E 4케이스 (build 후 실행; 로컬은 NO_PROXY=127.0.0.1,localhost 필요할 수 있음)
npm run smoke        # dist 산출물 무결성 체크
npm run serve:ai     # Express AI 프록시 단독 실행 (ANTHROPIC_API_KEY 필요)
ANTHROPIC_API_KEY=... docker compose up -d   # 풀스택 (nginx:8080 + 프록시)
```

## 아키텍처 (수정 전 필독)

```
src/data/core.jsx   # 데이터·유틸·공통UI 코어 — 54개 export
                    # 헤더의 `const h = React.createElement`는 원본 단일파일 관례 유지용. 제거 금지.
src/App.jsx         # KAMP3 단일 컴포넌트(36탭, ~9,200줄) — 의도된 설계(단일파일 혈통)
src/lib/storage.js  # window.storage shim — localStorage `kamp3:` prefix
api/ai.js           # Vercel 서버리스 AI 프록시  ─┐ 두 프록시는 화이트리스트·상한 로직을
server/index.js     # Express AI 프록시(자체호스팅) ─┘ 동일하게 유지할 것 (한쪽만 수정 금지)
standalone/         # v3.1 시점 단일 HTML 스냅샷 — 직접 수정 금지 (재생성 파이프라인은 로드맵)
scripts/split.cjs   # 과거 마이그레이션 도구 — src/가 유일한 source of truth
```

### AI 요청 경로
`AI.ask()` 3단 폴백: `VITE_AI_ENDPOINT` → `/api/ai`(키는 서버 env에만) → Anthropic 직접호출(Claude.ai 아티팩트 환경 전용). 모델 문자열 `claude-sonnet-4-6`, max_tokens 기본 1000.

## ⚠️ 절대 규칙 (이 세션에서 실제로 밟았던 함정들)

1. **테마 전역 재할당 금지** — `T = ...`, `isLight = ...`를 App.jsx에서 쓰면 ES 모듈 import 바인딩 에러. 반드시 `__syncTheme(themeObj, light)` 호출 (core.jsx가 export, live binding으로 전파).
2. **`h` 섀도잉 금지** — 콜백 파라미터·지역변수 이름으로 `h` 사용 금지 (`(_hm,hi)=>` 처럼 회피). core의 `h`는 React.createElement 별칭.
3. **JSX 조건부는 삼항 권장** — `{n>0&&<X/>}` 의 `>0&&<` 패턴이 단일파일 Babel 파이프라인에서 파서 충돌 전례. `{n>0 ? <X/> : null}` 사용 (CONTRIBUTING에도 명문화됨).
4. **탭 IIFE 지역 데이터의 스코프 밖 참조 금지** — `COLLECT_AGENTS`(agents 탭 내부)·`DOMESTIC_JOBS`(jobs 탭 내부)는 지역변수. 워크스페이스 등 다른 곳에서 쓰려면 **스냅샷 저장 패턴**(savedJobs처럼 필요한 필드를 localStorage에 통째 저장) 또는 고정 수치 사용.
5. **시계 고정** — 행사/마감 D-day는 실시간 `new Date()` 금지, 기준일 `new Date("2025-02-08")` 고정 (EVENTS nowStr 2곳·deadline now 2곳·calcDday). 실시간으로 바꾸면 2025년 데모 데이터가 전부 "지연/종료" 처리됨.
6. **새 localStorage 키(`kamp3:pref:*`) 추가 시 3종 세트 필수** — ① 워크스페이스 백업 data에 포함 ② 복원부에 **sanitizer 포함** if 블록 추가(화이트리스트·길이/개수 상한) ③ 워크스페이스 빈 상태(empty) 조건 반영. 백업 스키마 버전(`_version`)도 올릴 것.
7. **복원 검증은 hasOwnProperty** — `THEMES[s.theme]` 같은 truthy 체크는 `"__proto__"`에 뚫림. `Object.prototype.hasOwnProperty.call(...)` 사용 (실제 발견·수정된 취약점).
8. **CSV 내보내기엔 `csvCell` 가드 필수** — 수식 인젝션(`= + - @` 시작 셀) 방지. core.jsx export.
9. **프록시 보안 불변식** — tools 화이트리스트(`web_search_20250305`만)·messages ≤20개/각 8,000자·max_tokens ≤2000·rate limit. `api/ai.js`와 `server/index.js` 양쪽 동기 수정.
10. **DEADLINES id는 숫자형** (1,2,…) — 문자열 "D01" 아님.
11. **데이터·수치 일관성** — 탭 36개·기관 50개·법령 47/122조문·교육 12과정·수집 에이전트 27종. UI 문구에 수치를 하드코딩하면 어긋나기 쉬우니 가능하면 `.length` 동적 참조(단, 규칙 4의 스코프 주의).
12. **외부기관 참조는 `fX()`** — NEWS/EVENTS/DEADLINES/COLLECTIONS가 INSTITUTIONS에 없는 외부기관(NMK 등 18종, `EXT_ORGS` 사전)을 참조함. `fI()`만 쓰면 데이터가 조용히 사라짐.

## 검증 워크플로 (기능 추가·수정 시)

1. `npm run build` — 경고·에러 0 확인
2. `npm run test:e2e` — 기존 4케이스 통과 + **새 기능은 E2E 케이스 추가** (tests/e2e.spec.js)
   - 셀렉터는 role/aria 기반 권장 (테마명 등에 이모지 포함 — 정규식 매치 `/테마:.*라이트/` 참고)
   - 렌더 후 상태 검증은 `expect.poll` 로 레이스 컨디션 회피
3. UI 인터랙티브 요소 신설 시 접근성 부여: `role="button"`·`aria-label`·`tabIndex`·키보드 핸들러
4. 커밋: `type: 요약` (feat/fix/sec/docs/refactor/chore) — 본문에 변경 요지 bullet

## 로드맵 (우선순위순)

1. **standalone 재생성 파이프라인** — `npm run build:standalone`: src/ → 단일 HTML (현 standalone은 v3.1 스냅샷이라 최신 보안가드 미반영)
2. **App.jsx 탭 lazy 분리** — src/tabs/*.jsx + React.lazy (30개+ 공유 state가 얽혀 있어 대수술 — 탭 1~2개씩 점진 분리 권장)
3. Lighthouse 측정·개선 리포트, 데모 GIF/스크린샷을 README에 추가
4. i18n(EN) · 알림 센터에 신규 사용자 데이터(게시글 등) 반영 · guide 탭 체크리스트

## 이력 요약

단일 HTML(9,463줄)에서 출발 → 기능 실작동 루프 8회(게시판 CRUD·행사신청·마감완료·스크랩·스튜디오 생성기·백업 v3.1) → Vite 모듈 전환(v3.1) → 프록시·Docker·PWA(v3.2) → E2E·청크·Pages(v3.3) → 보안 하드닝(v3.4). 상세: `docs/HANDOFF.md`, `CHANGELOG.md`.
