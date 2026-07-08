# 배포 가이드

## 1) Vercel — 가장 빠른 길 (3분)

```bash
vercel                      # 저장소 연결 또는 CLI 배포
```
- `vercel.json` + `api/ai.js` 포함 → 프론트와 AI 프록시가 함께 배포됩니다.
- 대시보드 → Settings → Environment Variables에 `ANTHROPIC_API_KEY` 등록.
- 키 미등록 시에도 앱은 정상 동작하며 AI 기능만 안내 후 비활성됩니다.

## 2) Docker — 자체 호스팅 (사내망 포함)

```bash
ANTHROPIC_API_KEY=sk-ant-... docker compose up -d
# → http://localhost:8080  (nginx가 /api/를 Express 프록시로 중계)
```

## 3) GitHub Pages — 정적 전용

`base:"./"` 설정으로 하위경로 호환. AI는 `VITE_AI_ENDPOINT`로 외부 프록시를 지정하세요.

```bash
npm run build && npx gh-pages -d dist
```

## 4) 무설치 단일 파일 — 오프라인/폐쇄망

`standalone/kamp-v3-platform.html` 하나를 복사해 브라우저로 열면 끝.

## 체크리스트

- [ ] `ANTHROPIC_API_KEY`는 서버 환경변수로만 (프론트 번들 금지)
- [ ] `npm run build` 경고 0 확인
- [ ] 배포 후 `/healthz`(Docker) 또는 `/api/ai` OPTIONS 응답 확인
