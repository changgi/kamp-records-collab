# HANDOFF — 작업 인수인계 (Claude.ai 세션 → Claude Code)

> 최종 상태: **v3.4.0** · git 커밋 5개 · 빌드/E2E 4/4/보안검증 8/8 전부 통과 · 콘솔 에러 0

## 1. 세션에서 진행된 작업 (시간순)

| 단계 | 내용 | 결과 |
|---|---|---|
| 개선 라운드 | 산점도(피어슨 r)·교육 12과정·법령 빈결과·소장품 검색·접근성(kb 헬퍼·Esc 확장)·다중비교표(👑)·CSV 내보내기·SNS 캐러셀 8장·기능명세 14섹션 | 단일 HTML에 누적 |
| 불완전성 감사 | 수치 불일치 정정(36탭·27에이전트), **EXT_ORGS 사전+fX()로 사장된 소장 컬렉션 15건 복원**, 뉴스·행사 외부기관 배지 복원 | 정보 손실 해소 |
| 실작동 루프 8회 | AI 모델 규격(`claude-sonnet-4-6`)·게시판 CRUD·행사 참가신청·마감 완료 체크·채용 스크랩(스냅샷 패턴)·보고서 MD·스튜디오 AI 생성기·**백업 v3.1(신규 4키 편입)** | 전 기능 브라우저 실측 |
| v3.1 | Vite 모듈 전환 — `scripts/split.cjs`로 core.jsx(54 export)+App.jsx 분리, **테마 live binding + `__syncTheme`** 설계 | gzip 260KB |
| v3.2 | AI 프록시 2종(api/·server/)·`AI.ask` 3단 폴백·ErrorBoundary·PWA·SEO·Docker/nginx/compose·ARCHITECTURE/DEPLOY 문서 | 프로덕션화 |
| v3.3 | Playwright E2E 4케이스+CI e2e job·번들 3청크(react46/core42/app173)·보안 헤더 3면·Pages 워크플로·README.en | 품질 체계 |
| v3.4 | 보안 하드닝 — tools 화이트리스트·rate limit·nginx limit_req·Docker non-root·**복원 sanitizer(hasOwnProperty로 `__proto__` 우회 차단)**·CSV csvCell 가드·SECURITY.md·CI audit | 악성 백업 8종 실측 방어 |

## 2. 현재 검증 상태 (마지막 실행 기준)

- `npm run build` ✅ (react 45.8 + core 42.5 + app 173.7 gzip)
- `npm run test:e2e` ✅ 4/4 (렌더 무에러·팔레트 이동·테마 live binding·게시판 CRUD 왕복)
- 악성 백업 시나리오 8/8 방어 ✅ · `npm audit` 취약점 0 ✅
- git: `v3.1 초기 공개 → v3.2.0 → v3.3.0 → v3.4.0` (+ 이 핸드오프 커밋)

## 3. Claude Code에서 시작하는 법

```bash
unzip kamp-v3-project.zip && cd kamp-v3
npm install
claude          # 저장소 루트에서 실행 → CLAUDE.md 자동 인식
```

첫 확인 커맨드 제안: `npm run build && NO_PROXY=127.0.0.1,localhost npm run test:e2e`

## 4. 다음 작업 제안 (로드맵 상세)

### ① standalone 재생성 파이프라인 (권장 1순위)
현 `standalone/kamp-v3-platform.html`은 v3.1 스냅샷 → 최신 기능·보안가드 미반영.
- 방법 A: Vite 빌드 산출물을 단일 HTML로 인라인(vite-plugin-singlefile 계열)
- 방법 B: 과거 파이프라인 재현 — src를 역결합 후 Babel(classic, `h` 치환) + React CDN 래퍼
- 완료 기준: `npm run build:standalone` → file://로 열어 대시보드·게시판·테마 동작

### ② App.jsx 탭 lazy 분리 (대수술 — 점진 접근)
- 공유 state 30여 개가 얽혀 있어 한 번에 불가. 독립성 높은 탭(laws·news·guide)부터 props 주입형으로 1~2개씩 추출
- 각 추출마다 build+E2E 통과를 게이트로

### ③ 빠른 승리 후보
- 알림 센터에 신규 사용자 데이터 반영 · Lighthouse 리포트 · README 스크린샷/GIF · guide 체크리스트

## 5. 주의: 반드시 CLAUDE.md의 "절대 규칙" 12개를 먼저 읽을 것
특히 ①`__syncTheme`(T 직접 재할당 금지) ②시계 고정(2025-02-08) ③새 localStorage 키의 3종 세트(백업 편입+sanitizer+empty 조건) ④IIFE 지역 데이터 스코프.
