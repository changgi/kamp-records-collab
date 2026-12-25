---
name: verify
description: "kamp-records-collab 변경이 실제로 동작하는지 E2E로 확인한다. 빌드 → 프리뷰 실행 → 실제 요청 → 게이트 → 수치 목표 비교. 테스트만으로 통과라고 말하지 않는다."
---

# verify — 실제로 돌려서 확인한다

KAMP v3(React 18 + Vite 6) 변경을 끝냈다고 말하기 전에 이 스킬을 쓴다.
절차와 수치는 같은 폴더의 `verify.recipe.json` 에 있다.

## 규칙

1. 레시피의 `build` → `launch` → `checks` 순서대로 **실제로 실행**한다.
   단위 테스트 · 타입 검사 · 빌드 성공만으로 대신하지 않는다.
   `build` 는 `npm ci` → `npm --prefix server ci` → `npm run build`, `launch` 는
   `npm run preview -- --port 4173 --host 127.0.0.1 --strictPort` (health: `http://127.0.0.1:4173/`).
2. 한 번에 돌리려면:

   ```bash
   python3 <툴킷>/skills/agentic-repo-standard/scripts/repo_standard.py run --project repos/kamp-records-collab \
     --out deliverables/kamp-records-collab/verify
   ```

   (PATH 에 node 22+ 가 있어야 한다. 로컬 클론은 `repos/kamp-records-collab`.)
3. **건너뜀(skip)은 통과가 아니다.** 서버가 안 떴거나 확인을 못 했으면 FAIL 로 보고한다.
   `skip_policy` 는 `fail` 이다.
4. `budgets` 의 숫자 목표(`ready_ms`, `ci_p90_minutes`)를 넘으면 FAIL 이다.
   `run` 이 직접 재는 것은 `ready_ms`(실행 → health 준비) 하나뿐이다. `ci_p90_minutes` 처럼
   못 잰 목표는 통과로 세지 않고 `unmeasured_budgets` 에 남긴다 — 보고에 N/A 로 적는다.
5. `checks` 가 하나라도 0 이 아니거나 `expect.contains` 를 못 찾으면 고치고 다시 돌린다.
   결과는 `verify-report.json` · `verify-report.md` 에 남는다.

## 확인 항목 (verify.recipe.json)

| 이름 | 확인 |
|---|---|
| `home-200` | 프리뷰 서버 `/` 가 HTTP 200 |
| `home-title` | HTML 에 `KAMP v3` 제목이 있다 |
| `smoke-dist` | `npm run smoke` — `dist/` 산출물 무결성 |
| `proxy-syntax` | `node --check server/index.js api/ai.js` |
| `guard-tests` | `npm run test:guard` — 출처 가드 5 · AI 프록시 1 = 6 통과 |
| `gate-selftest` | `python3 scripts/gate_selftest.py` — 결함 주입 4케이스 |
| `doc-sync` | `python3 scripts/verify_doc_sync.py --gate` — 문서–코드 수치 대조 |

- **Playwright E2E 4케이스**는 브라우저가 필요해 CI `e2e` job 에서 따로 돈다
  (`npx playwright install --with-deps chromium && npm run test:e2e`). 로컬에 Chromium 이 있으면 함께 돌린다.

## 수치 목표

`budgets` 는 레시피를 고칠 때만 바꾼다. 바꾸면 이유를 한 줄 적는다.
- `ready_ms: 1000` — `vite preview` 실행→health 200 까지 (2026-12-25 실측 420ms, 한도 2.4배 여유)
- `ci_p90_minutes: 4` — GitHub Actions `ci.yml` 성공 실행 소요 p90 (2026-12-19 CI 실측 72~100초)
