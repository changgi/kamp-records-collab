# 보안 정책 (Security Policy)

## 지원 버전

| 버전 | 지원 |
|---|---|
| 3.x (main) | ✅ |

## 취약점 신고

- GitHub **Private vulnerability reporting** 또는 이슈(민감 정보 제외)로 알려주세요.
- 재현 절차·영향 범위를 함께 주시면 빠르게 대응합니다. 통상 72시간 내 1차 회신을 목표로 합니다.

## 적용된 보안 조치

**서버 (AI 프록시 — `api/` · `server/`)**
- API 키는 서버 환경변수 전용 (프론트 번들 미포함)
- 요청 필드 화이트리스트: model 길이 제한 · `max_tokens ≤ 2000` · `messages ≤ 20개, 각 8,000자`
- tools 화이트리스트 (`web_search`만) — 클라이언트 임의 도구 주입 차단
- IP당 분당 30회 rate limit (+`Retry-After`) · body 256KB 상한
- Express: `trust proxy`·`x-powered-by` 제거 · CORS `CORS_ORIGIN` 환경변수로 제한 가능

**인프라 (nginx · Docker)**
- CSP(`script-src 'self'` · `connect-src` self+Anthropic 한정) · nosniff · frame-ancestors none · Permissions-Policy
- nginx `limit_req` 10r/s(burst 20) · `server_tokens off` · `client_max_body_size 256k` · HSTS(TLS 환경 주석 해제)
- 컨테이너 `no-new-privileges` · 프록시 non-root(`USER node`) · ai 서비스 외부 포트 미노출

**프론트**
- XSS: `dangerouslySetInnerHTML`·`eval` 미사용, React 기본 이스케이프
- 백업 복원 검증: 파일 512KB 상한 · 필드 화이트리스트 · 항목 수/문자열 길이 상한 · 테마/메뉴 값 화이트리스트
- CSV 수식 인젝션 방지: `= + - @` 시작 셀 `'` 접두 (내보내기 3곳)
- 외부 링크 `rel="noreferrer"` · localStorage 접근 전면 try/catch

**프로세스**
- CI에서 프로덕션 의존성 `npm audit` (critical 차단)

## 범위 밖 (Known Limitations)

- `standalone/` 단일 HTML은 v3.1 시점 스냅샷입니다 — 최신 보안 가드는 모듈판(`src/`) 기준이며, standalone 재생성 파이프라인은 로드맵에 있습니다.
- 서버리스 rate limit은 인스턴스 단위 best-effort — 강한 한도가 필요하면 플랫폼 WAF를 병용하세요.
