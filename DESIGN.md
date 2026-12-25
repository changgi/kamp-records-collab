# kamp-records-collab — 디자인 규칙 (DESIGN.md)

> 화면의 색 · 글꼴 · 간격 · 컴포넌트를 이 문서의 토큰만으로 정한다. 새 화면·탭도 같은 토큰을 쓴다.
> 토큰의 원본은 `src/data/core.jsx` 의 `THEMES` 이고, 테마 전역은 `__syncTheme()` 로만 바꾼다.
> 최종 갱신: 2026-12-25

## 색 (Color)

7개 테마(`THEMES`: dark · midnight · ocean · forest · light · warm · rose)가 같은 키를 공유한다.
컴포넌트는 hex 를 직접 쓰지 않고 `T.bg` · `T.text` · `T.textSub` · `T.accent` 같은 테마 토큰을 쓴다.

| 테마 | 배경 `bg` | 강조 `accent` | 본문 `text` |
|---|---|---|---|
| 🌙 다크 (기본) | `#070B14` | `#3B82F6` | `#E2E8F0` |
| 🌌 미드나잇 | `#0B0D1A` | `#818CF8` | `#E0E7FF` |
| 🌊 오션 | `#021526` | `#06B6D4` | `#E0F2FE` |
| 🌲 포레스트 | `#071209` | `#10B981` | `#D1FAE5` |
| ☀️ 라이트 | `#F8FAFC` | `#1D4ED8` | `#0F172A` |
| 🌅 웜톤 | `#1C1412` | `#F97316` | `#FED7AA` |
| 🌸 로즈 | `#1A0A14` | `#F43F5E` | `#FFE4E6` |

- 표면: `card` rgba(255,255,255,0.04) / 라이트 rgba(0,0,0,0.04), 테두리 `cardBorder`, 패널 `panelBg`.
- 상태색: 성공 `#10B981` · 주의 `#F59E0B` · 오류 `#EF4444` · 정보 `T.accent`.
- 브랜드 포인트: `theme-color` 메타 `#7C3AED`, AI 버튼 그라데이션 `T.accent → #7C3AED`.

## 글꼴 (Font)

- 본문: **Noto Sans KR** (300 · 400 · 500 · 700 · 900) — `index.html` Google Fonts 로드, `font-family: inherit`.
- 숫자·시각·코드: **JetBrains Mono** (400 · 600 · 700), 인라인 `fontFamily:"monospace"` 사용 지점.
- 크기 단계(px): 7–10 메타·차트 라벨, 11–13 본문·버튼, 14–16 탭 제목·검색 입력, 18–22 패널 제목·온보딩.
- 굵기: 400 본문 · 500–600 강조 · 700 버튼 · 800–900 제목/수치.

## 간격 (Spacing)

- 기본 단위는 2px 배수 — 가장 많이 쓰는 값: `gap` 4 · 6 · 8 · 10 · 12 · 14, `padding` `3px 8px` · `4px 10px` · `8px 10px`.
- 카드 내부 여백 10–16px, 섹션 사이 12–20px, 화면 좌우 여백 12–20px(모바일 768px 미만).
- 모서리 반지름: 4–8 작은 배지·칩, 6–10 버튼·입력·카드, 14 패널, `50%` 원형 버튼(FAB 56px).

## 컴포넌트 (Component)

- **버튼**: `background: T.accent`, 흰 글자, `borderRadius` 8–10, `fontWeight` 700, `padding` `8px 14px` 안팎.
  보조 버튼은 `background: T.card` + `1px solid T.cardBorder` + `color: T.textSub`.
- **입력·검색**: `background: T.card`, `border: 1px solid T.cardBorder`, `borderRadius` 9–10, `outline: none`
  (초점 표시는 전역 `:focus-visible` 규칙이 담당).
- **카드·패널**: `background: T.card`, `border: 1px solid T.cardBorder`, `borderRadius` 10–14.
- **배지 `B`** · **패널 `P`** · **리더보드 `RL`** — `core.jsx` 공통 UI를 재사용한다.
- **토스트**: 우상단 고정, 왼쪽 3px 상태색 띠, `toastIn` 0.25s.
- **모션**: 전환 0.15–0.3s, `transform` 0.2s, `slideUp` 0.25s — 과한 애니메이션은 넣지 않는다.
- 상태: 기본 · 호버(밝기/배경 변화) · 초점(`:focus-visible` 2px `T.accent` 테두리) · 오류(오류색 띠·문구).

## 접근성 (Accessibility)

- 본문 대비 4.5:1 이상을 목표로 `text`/`textSub` 를 배경 `bg` 위에서 쓴다. `textDim`·`textMuted` 는 보조 정보에만.
- 전역 `*:focus-visible { outline: 2px solid T.accent; outline-offset: 2px }` 로 키보드 초점을 항상 보인다.
- `role="button"` · `aria-label` · `tabIndex` · 키보드 핸들러(`kb()` 헬퍼)로 비-버튼 요소에도 키보드 접근을 준다.
- 아이콘 전용 버튼에는 `title`/`aria-label` 을 붙이고, 아이콘만으로 뜻을 전하지 않는다.
- `prefers-reduced-motion: reduce` 에서 애니메이션·전환을 0.01ms 로 끈다.
- 커맨드 팔레트 `Ctrl/⌘+K`, `?` 도움말, `1–6` 그룹 이동, `Esc` 닫기 단축키를 유지한다.
