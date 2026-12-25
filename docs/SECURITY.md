# kamp-records-collab — 위협 모델·보안 정책 (SECURITY.md)

> 위험을 재는 기준. 기능을 더할 때 **신뢰 경계**를 먼저 본다. 기능 요약은 `README.md`,
> 구조는 `docs/ARCHITECTURE.md`, 배포 절차는 `docs/DEPLOY.md` 를 본다.
> 최종 갱신: 2026-12-25 · 적용 버전: 3.x (main)

## 자산 (Assets)

- **사용자 데이터** — 브라우저 `localStorage` 의 `kamp3:pref:*` 키(북마크·메모·즐겨찾기·비교함·게시글·
  행사 신청·마감 완료·스크랩·환경설정)와 워크스페이스 백업 JSON(`_type: KAMP3_WORKSPACE`, v3.1).
- **API 키** — Anthropic 호출 키(`ANTHROPIC_API_KEY`). 서버 환경변수에만 두고 프론트 번들·저장소에 넣지 않는다.
- **AI 프록시의 신뢰** — 허용된 출처의 요청만 받고, 요청 필드·도구·토큰·본문 크기를 제한한다.
- **정적 자산과 배포** — 빌드 산출물(`dist/`), GitHub Pages·Vercel·Docker 배포본, CI·Pages 워크플로.
- **문서 수치의 정합성** — README·기능명세의 수치가 코드 실물과 어긋나면 `verify_doc_sync.py --gate` 가 막는다.

## 행위자 (Actors)

- **방문 사용자** — 대시보드를 읽고 게시글·행사 신청·백업 복원을 한다. 브라우저 밖으로 데이터를 보내지 않는다.
- **저장소 기여자·에이전트** — 코드·문서·레시피를 바꾼다. `CLAUDE.md` 절대 규칙 12개와 이 문서를 따른다.
- **외부 서비스** — Anthropic Messages API(프록시가 호출), Google Fonts(정적 글꼴), GitHub Actions.
- **공격자** — 악의적 백업 파일을 복원시키는 사용자, 남의 출처에서 AI 프록시를 호출하는 스크립트,
  CSV 수식 인젝션을 심은 데이터, 의존성 공급망 공격자.

## 신뢰 경계 (Trust boundaries)

- **브라우저 ↔ AI 프록시** (`POST /api/ai` — `api/ai.js` · `server/index.js`) — 경계 밖 입력: `Origin`,
  `Content-Type`, 요청 본문. `shared/origin-guard.mjs` 의 출처 가드가 same-origin 만 허용하고
  JSON 본문만 통과시킨다(CSRF 차단).
- **백업 JSON ↔ localStorage** — 파일 업로드는 신뢰하지 않는다: 512KB 상한, 필드 화이트리스트,
  항목 수·문자열 길이 상한, `hasOwnProperty` 로 테마·메뉴 값 검증(`__proto__` 차단).
- **앱 데이터 ↔ 내보내기(CSV·MD·복사)** — 셀 값이 `= + - @` 로 시작하면 `csvCell` 가 `'` 를 붙인다.
- **프록시 ↔ Anthropic API** — 서버 환경변수의 키가 경계 밖으로 나가지 않는다.
- **저장소 ↔ 배포** — `.env`·비밀값은 커밋하지 않고, CI 는 `npm audit --omit=dev --audit-level=critical` 로 막는다.
- **정적 HTML(`standalone/`)** — v3.1 스냅샷으로 최신 보안 가드가 없다. 배포 전 근거로 쓰지 않는다.

## 위협 (Threats · STRIDE)

- **Spoofing · CSRF** — 다른 출처 페이지가 사용자의 브라우저로 `/api/ai` 를 호출해 키 할당량을 소모하거나
  남의 키로 보내는 것. 대응: 출처 가드(교차 출처 거부) + `application/json` 본문 강제 + Express 403.
- **Tampering · 악성 백업(프로토타입 오염)** — 조작된 백업 JSON 의 `__proto__` 키로 테마·메뉴 검증을
  우회하는 것. 대응: `hasOwnProperty` 검증, 화이트리스트, 길이·개수 상한(악성 백업 8종 실측 방어).
- **Information disclosure · 키 노출** — API 키가 번들이나 저장소에 섞이는 것. 대응: 서버 전용 환경변수,
  프론트에는 엔드포인트만, `verify` 레시피·문서에 비밀값 0(RS-10).
- **Elevation of privilege · 프록시 오용** — 클라이언트가 `tools`·`max_tokens`·`messages` 를 임의로 키우는 것.
  대응: tools 화이트리스트(`web_search` 만), `max_tokens ≤ 2000`, `messages ≤ 20개 · 각 8,000자`, IP당 분당 30회.
- **Denial of service** — 큰 본문·연속 호출. 대응: body 256KB 상한, Express rate limit(+`Retry-After`),
  nginx `limit_req` 10r/s(burst 20).
- **Repudiation · 수치 불일치** — README 의 오래된 수치가 현재 주장으로 남는 것. 대응: 문서–코드 수치 게이트.
- **XSS·CSV 인젝션** — `dangerouslySetInnerHTML`·`eval` 미사용, React 이스케이프, `csvCell` 가드.

## 비밀 관리 (Secrets)

- API 키는 **서버 환경변수에만** 둔다 — Vercel 프로젝트 설정의 `ANTHROPIC_API_KEY`, Docker `env_file`,
  로컬 `.env`(커밋 금지, `.gitignore`). 키 이름은 문서에 써도 값은 어디에도 남기지 않는다.
- 프론트 번들에는 키를 넣지 않는다. AI 요청 경로는 `VITE_AI_ENDPOINT` → `/api/ai` → 아티팩트 환경 직접 호출 순서다.
- CORS 는 `CORS_ORIGIN` 환경변수로 지정한 출처만 허용한다.
- 키가 노출됐다고 판단되면 Anthropic 콘솔에서 즉시 회전(재발급)하고, git 이력에 값이 남았는지 확인한다.
- CI·문서·레시피에 비밀값이 없는지 `verify` 레시피의 RS-10 검사와 사람 검토로 확인한다.

## 취약점 신고 (Reporting)

- GitHub **Private vulnerability reporting** 또는 이슈(민감 정보 제외)로 알려준다.
- 재현 절차·영향 범위를 함께 주면 빠르게 대응한다. 통상 72시간 내 1차 회신을 목표로 한다.
- 지원 버전: 3.x (main) 만 보안 수정 대상으로 지원한다.

## 적용된 보안 조치

**서버 (AI 프록시 — `api/` · `server/`)**
- API 키는 서버 환경변수 전용(프론트 번들 미포함)
- 요청 필드 화이트리스트: model 길이 제한 · `max_tokens ≤ 2000` · `messages ≤ 20개, 각 8,000자`
- tools 화이트리스트(`web_search` 만) — 클라이언트 임의 도구 주입 차단
- IP당 분당 30회 rate limit(+`Retry-After`) · body 256KB 상한
- Express: `trust proxy` · `x-powered-by` 제거 · CORS `CORS_ORIGIN` 환경변수로 제한 가능
- 두 프록시(`api/ai.js` · `server/index.js`)는 같은 상한·화이트리스트를 유지하고 함께 수정한다

**인프라 (nginx · Docker)**
- CSP(`script-src 'self'` · `connect-src` self+Anthropic 한정) · nosniff · frame-ancestors none · Permissions-Policy
- nginx `limit_req` 10r/s(burst 20) · `server_tokens off` · `client_max_body_size 256k` · HSTS(TLS 환경 주석 해제)
- 컨테이너 `no-new-privileges` · 프록시 non-root(`USER node`) · ai 서비스 외부 포트 미노출

**프론트**
- XSS: `dangerouslySetInnerHTML` · `eval` 미사용, React 기본 이스케이프
- 백업 복원 검증: 파일 512KB 상한 · 필드 화이트리스트 · 항목 수/문자열 길이 상한 · 테마/메뉴 값 화이트리스트
- CSV 수식 인젝션 방지: `= + - @` 시작 셀에 `'` 접두(내보내기 3곳, `csvCell`)
- 외부 링크 `rel="noreferrer"` · localStorage 접근 전면 try/catch

**프로세스 · 게이트**
- CI: 프로덕션 의존성 `npm audit`(critical 차단), 보안 회귀 시험 6개(`npm run test:guard`),
  게이트 자기시험 4케이스(`python3 scripts/gate_selftest.py`), 문서–코드 수치 동기화(`python3 scripts/verify_doc_sync.py --gate`)
- 변경 뒤에는 `.claude/skills/verify/SKILL.md` 의 절차대로 `verify.recipe.json` 을 실제로 실행한다

## 범위 밖 (Known Limitations)

- `standalone/` 단일 HTML 은 v3.1 시점 스냅샷이다 — 최신 보안 가드는 모듈판(`src/`) 기준이며,
  standalone 재생성 파이프라인은 로드맵에 있다.
- 서버리스 rate limit 은 인스턴스 단위 best-effort 다 — 강한 한도가 필요하면 플랫폼 WAF 를 병용한다.
- 수록 데이터는 데모용이며 실제 기관 통계와 다를 수 있다 — 데이터 정확성은 이 위협 모델의 범위가 아니다.
