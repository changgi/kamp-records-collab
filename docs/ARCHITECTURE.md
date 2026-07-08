# KAMP v3 아키텍처

## 전체 구성

```
┌─ 브라우저 (React 18 SPA) ─────────────────────────────┐
│  App.jsx (36탭)  ←live binding→  data/core.jsx (54 exports)│
│  ErrorBoundary · storage shim(kamp3:*) · PWA manifest      │
└──────────────┬────────────────────────────────────────┘
               │  POST /api/ai  (키는 서버에만 존재)
      ┌────────┴─────────┐
      │  배포 방식별 프록시  │
      ├──────────────────┤
      │ Vercel: api/ai.js │  서버리스 함수 (zero-config)
      │ Docker: server/   │  Express + rate limit + /healthz
      └────────┬─────────┘
               ▼
      Anthropic Messages API
```

## 모듈 경계

| 모듈 | 책임 | 규칙 |
|---|---|---|
| `src/data/core.jsx` | 도메인 데이터, 조회 유틸(fI/fX), 공통 UI(P/B/RL), 차트, AI 클라이언트 | 테마 전역 `T`는 `__syncTheme()`로만 재할당 (ES live binding) |
| `src/App.jsx` | 화면 상태·탭 렌더 | 사용자 데이터는 `kamp3:pref:*` 키 규약, 신규 키는 백업 v3.x에 반드시 편입 |
| `src/lib/storage.js` | `window.storage` shim | 아티팩트 환경과 API 호환 유지 |
| `api/` · `server/` | AI 중계, 필드 화이트리스트, 한도(max_tokens≤2000, messages≤20) | 키는 환경변수로만 |

## AI 요청 경로 (폴백 체인)

1. `VITE_AI_ENDPOINT` (명시 설정 시)
2. `/api/ai` — Vercel 함수 또는 nginx→Express
3. Anthropic 직접호출 — Claude.ai 아티팩트 환경 전용 (404/503 시에만 도달)

프록시는 **필드 화이트리스트**로 임의 옵션 전달을 차단하고,
Express 버전은 IP당 분당 30회 rate limit을 둡니다.

## 데이터 영속성

localStorage `kamp3:pref:*` 13+키. 워크스페이스 백업(JSON `_type:KAMP3_WORKSPACE`, v3.1)이
북마크·메모·즐겨찾기·비교함·게시글·행사·마감완료·스크랩·환경설정 전체를 왕복합니다.

## 알려진 트레이드오프 · 로드맵

- `App.jsx`(695KB)는 의도적 단일 컴포넌트(단일파일 혈통) — 탭 단위 lazy 분리는 로드맵 1순위
- 데모 데이터는 기준일 2025-02-08로 시계 고정 (행사/마감 D-day 일관성)
