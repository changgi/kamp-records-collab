# 기여 가이드

KAMP v3에 관심 가져주셔서 감사합니다!

## 개발 흐름
1. 이슈를 먼저 등록해 논의합니다 (버그 리포트 / 기능 제안 템플릿 사용).
2. `main`에서 브랜치를 만듭니다: `feat/…`, `fix/…`, `docs/…`
3. `npm run dev`로 개발, `npm run build`로 빌드 검증 후 PR을 엽니다.

## 코드 규칙
- 데이터·유틸·공통 UI는 `src/data/core.jsx`, 화면 로직은 `src/App.jsx`에 둡니다.
- 테마 전역 `T`는 절대 직접 재할당하지 않고 `__syncTheme()`만 사용합니다.
- 사용자 데이터는 `kamp3:pref:*` localStorage 키 규약을 따르고,
  새 키를 추가하면 **워크스페이스 백업/복원(v3.x)** 에도 반드시 포함시킵니다.
- 조건부 JSX는 `cond ? <X/> : null` 형태를 권장합니다
  (`{n>0&&<X/>}` 는 단일파일 파이프라인에서 파서 충돌 전례가 있습니다).

## 커밋 메시지
`type: 요약` 형식 — `feat|fix|docs|refactor|chore` 등.
