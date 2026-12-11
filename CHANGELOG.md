# Changelog

## [Unreleased] — 쇼케이스 편집 톤 (2026-12-11)
### Changed
- `docs/index.html` 재작성 — 어두운 글로우·유리 카드·알약 배지·이모지를 걷어내고 세리프 제목·헤어라인·모노 라벨·단일 액센트로. 포트폴리오 허브 토큰 사용.
- 외부 요청 0 — 'Google Fonts' 링크 없이 `docs/fonts/` 자체 호스팅(Noto Serif KR 추가). 라이브 기준 외부 호스트 요청 0.
- 공유 카드 — `canonical`·`og:url`·`og:image`(1200×630)·`twitter:card` 추가. 공유 이미지(`docs/og.png`)를 페이지와 같은 잉크·금색 톤으로 다시 그림.
- 크로스링크 — `전시장 218점`(hub)·`구조도 3장`(architecture.html) 푸터에 연결.
- `docs/demo.html` — 로딩 화면의 그림문자와 이모지 파비콘을 K 워드마크로. 앱 내부 기관·분류 아이콘 데이터는 제품 UI라 그대로 둔다.
- 푸터 버전 `쇼케이스 v1.1 · 2026-12-11`.

## [3.4.0] — 보안 하드닝
### Security
- AI 프록시: tools 화이트리스트(web_search만) · 메시지 20개/각 8,000자 상한 · Retry-After · 서버리스 rate limit
- Express: trust proxy(X-Real-IP) · x-powered-by 제거 · CORS_ORIGIN 제한 옵션
- nginx: limit_req 10r/s · server_tokens off · body 256k · HSTS 가이드
- Docker: non-root(USER node) · no-new-privileges · ai 서비스 내부망 전용
- 백업 복원: 파일 512KB 상한 · 필드 화이트리스트 · 개수/길이 상한 · 테마 hasOwnProperty 검증(프로토타입 우회 차단)
- CSV 수식 인젝션 가드(csvCell) 3곳 · SECURITY.md · CI npm audit(critical 차단)
### Fixed
- E2E 테마 케이스 레이스 컨디션 → expect.poll 대기

## [3.3.0] — 성능·보안·품질 보강
### Added
- Playwright E2E 스위트 4케이스 (렌더·팔레트 이동·테마 전환·게시판 CRUD) + CI e2e job
- GitHub Pages 자동 배포 워크플로 (`deploy-pages.yml`)
- README.en.md (영문) · 테마 스와치 접근성 (role/aria-pressed/키보드)
### Changed
- 번들 3분할 청크 (react 46 + core 42 + app 173 gzip) — 캐시 효율 개선
- 보안 헤더 3면 적용: nginx CSP·nosniff·frame-deny / Vercel headers / Express CORS
- 폰트 preconnect

## [3.2.0] — 프로덕션 보강 (아키텍처·인프라·서버)
### Added
- AI 프록시 2종: `api/ai.js`(Vercel 서버리스) · `server/`(Express, rate limit·/healthz)
- `AI.ask()` 3단 엔드포인트 폴백 체인 (VITE_AI_ENDPOINT → /api/ai → 직접호출)
- ErrorBoundary 복구 UI · PWA(manifest·아이콘) · SEO/OG 메타
- Docker 풀스택: 멀티스테이지 Dockerfile · nginx(/api 중계·자산 캐시) · docker-compose
- docs/ARCHITECTURE.md · docs/DEPLOY.md · .env.example · scripts/smoke.cjs
### Changed
- CI 강화: 빌드 + 스모크 + 서버 문법 체크

## [3.1.0] — 모듈 프로젝트 전환
### Added
- Vite + React 18 프로젝트 구조 (`src/` 모듈 분리: core 54개 export)
- 워크스페이스 백업 v3.1 (게시글·행사·마감완료·스크랩 포함)
- 게시판 글쓰기/삭제 · 행사 참가신청 · 마감 완료 체크 · 채용 스크랩
- 스튜디오 AI 콘텐츠 생성기 · 보고서 MD 다운로드
- 기관목록/다중비교 CSV 내보내기 · 상관관계 산점도 · 교육 연간 타임라인
### Fixed
- 외부기관 참조 복원(EXT_ORGS, 소장 컬렉션 15건) · 시계-세계관 불일치(데이터 기준일 고정)
- h 섀도잉 및 스코프 밖 참조 전수 제거

## [3.0.0]
- 단일파일 플랫폼 최초 공개 (36탭 · 50기관 · 7테마)
