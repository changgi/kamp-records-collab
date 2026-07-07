# 🏛️ KAMP v3 — Korea Archives Management Platform

> **한국 공공기록관리 기관 통합 분석 대시보드**
> 50개 기관 · 36개 기능 탭 · AI 분석 27곳 · 서버리스 단일 배포

[![CI](https://github.com/changgi/kamp-v3/actions/workflows/ci.yml/badge.svg)](https://github.com/changgi/kamp-v3/actions)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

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

## 🚀 시작하기

```bash
git clone https://github.com/changgi/kamp-v3.git
cd kamp-v3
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

### Vercel (권장)

```bash
npm i -g vercel && vercel
```

`vercel.json`이 포함되어 있어 저장소 연결만으로 즉시 배포됩니다.

### GitHub Pages

`vite.config.js`의 `base: "./"` 설정으로 하위 경로 배포와 호환됩니다.
`dist/`를 `gh-pages` 브랜치에 푸시하거나 Actions 워크플로를 확장하세요.

## 🗂️ 프로젝트 구조

```
kamp-v3/
├─ src/
│  ├─ main.jsx            # 엔트리 (storage shim + 전역 CSS 로드)
│  ├─ App.jsx             # KAMP3 메인 컴포넌트 (36개 탭)
│  ├─ data/core.jsx       # 데이터·유틸·공통 UI 코어 (54개 export)
│  ├─ lib/storage.js      # localStorage 기반 storage shim (kamp3: prefix)
│  └─ index.css
├─ standalone/            # 무설치 단일 HTML 배포판
├─ scripts/split.cjs      # 단일파일 → 모듈 마이그레이션 도구 (기록)
├─ docs/                  # 기능 명세서
├─ .github/workflows/     # CI (빌드 검증)
└─ vercel.json
```

### 아키텍처 노트

- **`data/core.jsx`** — 기관·법령·뉴스 등 도메인 데이터 + `fI`/`fX` 조회 유틸 + `P`/`B`/`RL` 공통 UI. 테마 전역(`T`)은 ES 모듈 **live binding**으로 App과 동기화되며, 재할당은 `__syncTheme()` 단일 지점으로만 수행합니다.
- **AI 연동** — `AI.ask()`가 Anthropic Messages API를 호출합니다. 데모 환경(Claude.ai 아티팩트)에서는 키 없이 동작하며, 자체 배포 시 프록시 서버를 두고 엔드포인트를 교체하는 것을 권장합니다.
- **영속성** — 모든 사용자 데이터는 `kamp3:pref:*` localStorage 키에 저장되고, 워크스페이스 백업(JSON v3.1)으로 통째 이동 가능합니다.

## 🧭 로드맵

- [ ] `App.jsx` 탭 단위 코드 스플리팅 (`src/tabs/*.jsx` + lazy)
- [ ] `npm run build:standalone` — 모듈 → 단일 HTML 재생성 파이프라인
- [ ] AI 프록시 서버 예제 (`server/` — API 키 보호)
- [ ] i18n (EN) · 데이터 스키마 문서화 · E2E 테스트(Playwright) CI 편입

## 🤝 기여

[CONTRIBUTING.md](CONTRIBUTING.md)를 참고해 주세요. 이슈·PR 환영합니다.

## 📄 라이선스

[MIT](LICENSE) © 카일 (@카일의_AI_기록관리)

수록 데이터는 데모용으로 실제 기관 통계와 다를 수 있습니다.

---

*Soli Deo Gloria*
