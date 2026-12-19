# 🏛️ KAMP v3 — Korea Archives Management Platform

> 🔗 **쇼케이스 사이트**: https://kamp-records-collab.archives.ai.kr/ · 저장소는 **public** 입니다.

> **한국 공공기록관리 기관 통합 분석 대시보드**
> 50개 기관 · 36개 기능 탭 · AI 분석 27곳 · 서버리스 단일 배포

[![CI](https://github.com/changgi/kamp-records-collab/actions/workflows/ci.yml/badge.svg)](https://github.com/changgi/kamp-records-collab/actions)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[English](README.en.md)** available.

전국 공공기록관리 기관의 역량(디지털화·보존·접근성·교육)을 다차원으로 시각화하고,
비교·진단·법령·교육·채용까지 기록관리 실무의 전 주기를 하나의 대시보드에서 다룹니다.

---

## ✨ 주요 기능

| 영역 | 기능 |
|---|---|
| 📊 **분석·시각화** | 6각 레이더 · 상관관계 산점도(피어슨 r·회귀선) · 전국 히트맵 · 리더보드 |
| ⚖️ **기관 비교** | 1:1 비교 + 비교함 다중 비교표(최우수 👑 강조) + CSV 내보내기 |
| 🤖 **AI 어시스턴트** | 플로팅 AI · 탭별 맥락 질의 27곳 · 법령 상담 · 콘텐츠 생성기 (Claude API) |
| 🗂️ **워크스페이스** | 북마크 · 메모 · 즐겨찾기 · 비교함 · 행사 신청 · 공고 스크랩 — JSON 백업/복원 |
| ✍️ **참여 기능** | 게시판 글쓰기 · 행사 참가신청 · 마감 완료 체크 · 채용 스크랩 (전부 localStorage 영속) |
| 📚 **지식 베이스** | 법령 47건·122조문 · 교육 12과정 · 뉴스 32건 · 소장 컬렉션 20건 |
| ♿ **품질** | 전 화면 반응형 · 키보드 내비게이션 · 7가지 테마 · reduced-motion |
| 🛡️ **보안·안정성** | CSP·rate limit·복원 검증·CSV 가드 ([SECURITY.md](SECURITY.md)) · ErrorBoundary · PWA |

## 🚀 시작하기

```bash
git clone https://github.com/changgi/kamp-records-collab.git
cd kamp-records-collab
npm install
npm run dev        # http://localhost:5173
```

```bash
npm run build      # dist/ 프로덕션 빌드 (gzip ≈ 260KB)
npm run preview    # 빌드 결과 미리보기
```

### 무설치 실행 (Standalone)

빌드 도구 없이 브라우저만으로 실행하려면
[`standalone/kamp-v3-platform.html`](standalone/kamp-v3-platform.html) 파일 하나를 열면 됩니다.
React CDN 기반 사전 컴파일 버전으로, 오프라인 환경·내부망 배포에 적합합니다.

## 📦 배포

### Vercel (권장 — AI 프록시 포함 zero-config)

```bash
npm i -g vercel && vercel
```

`vercel.json` + `api/ai.js`(서버리스 AI 프록시)가 포함되어 저장소 연결만으로 즉시 배포됩니다.
대시보드 환경변수에 `ANTHROPIC_API_KEY`를 등록하면 AI 기능이 활성화됩니다 (키는 서버에만 존재).

### Docker (자체 호스팅 · 사내망)

```bash
ANTHROPIC_API_KEY=sk-ant-... docker compose up -d
# → http://localhost:8080  (nginx + Express AI 프록시 풀스택)
```

### GitHub Pages / 정적 호스팅

`base:"./"` 설정으로 하위 경로 호환. AI는 `VITE_AI_ENDPOINT`로 외부 프록시를 지정하세요.

### 무설치 단일 파일 (오프라인·폐쇄망)

[`standalone/kamp-v3-platform.html`](standalone/kamp-v3-platform.html) 하나를 브라우저로 열면 끝.

> 상세: [docs/DEPLOY.md](docs/DEPLOY.md) · 구조: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## 🗂️ 프로젝트 구조

```
kamp-records-collab/
├─ src/
│  ├─ main.jsx              # 엔트리 (ErrorBoundary + storage shim)
│  ├─ App.jsx               # KAMP3 메인 컴포넌트 (36개 탭)
│  ├─ data/core.jsx         # 데이터·유틸·공통 UI 코어 (54개 export)
│  ├─ components/           # ErrorBoundary 등
│  └─ lib/storage.js        # localStorage shim (kamp3: prefix)
├─ api/ai.js                # Vercel 서버리스 AI 프록시
├─ server/                  # 자체호스팅 Express AI 프록시 (+Dockerfile)
├─ public/                  # PWA manifest · 아이콘
├─ standalone/              # 무설치 단일 HTML 배포판
├─ scripts/                 # split.cjs(마이그레이션) · smoke.cjs(CI)
├─ docs/                    # ARCHITECTURE · DEPLOY · 기능명세
├─ Dockerfile · nginx.conf · docker-compose.yml
└─ vercel.json · .env.example
```

### 아키텍처 노트

- **`data/core.jsx`** — 기관·법령·뉴스 등 도메인 데이터 + `fI`/`fX` 조회 유틸 + `P`/`B`/`RL` 공통 UI. 테마 전역(`T`)은 ES 모듈 **live binding**으로 App과 동기화되며, 재할당은 `__syncTheme()` 단일 지점으로만 수행합니다.
- **AI 연동** — `AI.ask()`는 3단 폴백 체인으로 동작합니다: ① `VITE_AI_ENDPOINT` → ② `/api/ai`(동봉 프록시, 키 서버보관) → ③ 직접호출(Claude.ai 아티팩트 환경 전용). 프록시는 필드 화이트리스트·토큰 상한·rate limit을 적용합니다.
- **영속성** — 모든 사용자 데이터는 `kamp3:pref:*` localStorage 키에 저장되고, 워크스페이스 백업(JSON v3.1)으로 통째 이동 가능합니다.

## 🧭 로드맵

- [ ] `App.jsx` 탭 단위 코드 스플리팅 (`src/tabs/*.jsx` + lazy)
- [ ] `npm run build:standalone` — 모듈 → 단일 HTML 재생성 파이프라인
- [x] AI 프록시 서버 (`api/` Vercel · `server/` Express — API 키 보호)
- [ ] i18n (EN) · 데이터 스키마 문서화 · E2E 테스트(Playwright) CI 편입

## 🚦 게이트 (자기시험 · 문서 수치)

```bash
npm --prefix server ci                      # server/index.js(express) 의존성 — 보안 회귀 시험에 필요
npm run test:guard                          # 보안 회귀 시험 6개 (출처 가드 5 · AI 프록시 1)
python3 scripts/gate_selftest.py            # 게이트 자기시험 — 결함을 넣어 실제로 멈추는지(4케이스)
python3 scripts/verify_doc_sync.py --gate   # 문서–코드 수치 동기화 — 지난 값이 현재 주장으로 남으면 실패
```

`scripts/gate_selftest.json` 이 `npm run test:guard`(보안 회귀 시험 6개)를 결함 주입 대상으로 삼는다(남의 출처 허용 · CSRF 본문 검사 해제 · Express 프록시 403 해제).
문서 수치는 `scripts/doc_sync_facts.json`(버전 3.4.0 · 기관 50개 · 시험 6개)을 저장소 실물과 대조한다.

## 📚 출처 · 계보

- **Claude 웹세션**: 「전세계 기록관리 협력 플랫폼」 (`/chat/60e5bbca-73d9-4666-a3ad-def4e4007838`, 2026-07~08, 32개 메시지)
  — 세션은 국제 협력 플랫폼에서 출발했고, 최종 산출물은 국내 공공기관 통합 대시보드 **KAMP v3.4.0**입니다.
- **추출 원본**: 세션 최종 아티팩트 `kamp-v3-project.zip` (2026-08-15, 커밋 5개 포함)
- **레포화**: 2026-12-06 — 원본 git 히스토리(v3.1→3.4)를 그대로 보존해 옮겼고, 저장소 이름만 `kamp-records-collab`으로 두었습니다.
- **인수인계**: `CLAUDE.md`(절대규칙 12) + `docs/HANDOFF.md`(작업 이력·검증 상태·로드맵 3건)에 세션에서 밟은 함정이 모두 기록되어 있습니다.

## 🤝 기여

[CONTRIBUTING.md](CONTRIBUTING.md)를 참고해 주세요. 이슈·PR 환영합니다.

## 📄 라이선스

[MIT](LICENSE) © 카일 (@카일의_AI_기록관리)

수록 데이터는 데모용으로 실제 기관 통계와 다를 수 있습니다.

---

*Soli Deo Gloria*
