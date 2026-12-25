# 주간 유지보수 (WEEKLY_MAINTENANCE.md)

> 매주 한 번, 사람이 아니라 **에이전트가 돌려도 되는** 점검 목록. 결과는 숫자로 적는다(예: "263 → 255 KB").
> 규칙: 읽고 재는 것만 자동으로 한다. **커밋 · 푸시 · 배포 · 삭제는 사람의 승인 뒤에** 한다.
> 대상 저장소: `changgi/kamp-records-collab` (main) · 최종 갱신: 2026-12-25

## 체크리스트

- [ ] **죽은 코드(dead code)** — `src/App.jsx`·`src/data/core.jsx` 에서 아무도 부르지 않는 함수·export 목록과 줄 수 (export 90개 기준으로 미사용 확인)
- [ ] **안 쓰는 의존성** — `package.json`(dependencies 2 · devDependencies 3)과 `server/package.json` 에서 import 되지 않는 패키지 확인
- [ ] **불안정 테스트(flaky)** — `npm run test:guard` 와 `npm run test:e2e` 를 3번 돌려 결과가 바뀌는 시험과 원인 한 줄 (`python3 scripts/gate_selftest.py` 4케이스 포함)
- [ ] **CI 시간** — `gh run list -R changgi/kamp-records-collab --workflow ci.yml --limit 10` 로 가장 느린 작업(build · e2e)의 소요 시간과 지난주 대비 증감
- [ ] **번들 · 저장소 용량** — `npm run build` 산출물의 청크별 gzip KB 합계(지난 실측 263KB)와 저장소 큰 파일 TOP 5
- [ ] **문서 최신화** — `python3 scripts/verify_doc_sync.py --gate`(버전 3.4.0 · 기관 50 · 보안 회귀 시험 6) 와 README·PRODUCT.md·DESIGN.md·SECURITY.md·기능명세의 숫자·명령이 코드와 맞나
- [ ] **의존성 · 보안** — `npm audit --omit=dev --audit-level=critical` 0건, 메이저 1개 이상 뒤진 패키지, 비밀 키·환경변수 섞임 0건 (`.env` 커밋 금지 확인)
- [ ] **남겨 둔 표시** — `grep -rn "TODO\|FIXME" src/ scripts/ server/ api/` 로 임시 주석 개수와 늘어난 것
- [ ] **크래시 · 오류 로그** — CI 실패 로그와 브라우저 콘솔 오류(E2E 의 `pageerror`) 상위 3개

## 확인 명령 (한 줄 요약)

```bash
npm ci && npm --prefix server ci && npm run build && npm run smoke
npm run test:guard && python3 scripts/gate_selftest.py && python3 scripts/verify_doc_sync.py --gate
npm audit --omit=dev --audit-level=critical
npx playwright install --with-deps chromium && npm run test:e2e   # E2E 4케이스
```

전체 실행 레시피는 `.claude/skills/verify/verify.recipe.json` (`repo_standard.py run --project .`).

## 보고 형식

| 항목 | 지난주 | 이번 주 | 조치(했나 / 사람이 정할 것) |
|---|---|---|---|
| 번들 gzip KB | 263 | 측정 | — |
| CI 최장 작업(초) | 100 | 측정 | — |
| 보안 회귀 시험 | 6/6 | 측정 | — |
| `npm audit` critical | 0 | 측정 | — |
