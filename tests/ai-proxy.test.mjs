// 프록시 실제 동작 시험 — 출처·본문 검사가 라우트 앞에서 실제로 끊는지 본다.
//   실행: npm --prefix server install && node --test tests/ai-proxy.test.mjs
import assert from "node:assert/strict";
import test from "node:test";

import { createApp } from "../server/index.js";

const listen = (app) =>
  new Promise((resolve) => {
    const srv = app.listen(0, "127.0.0.1", () => resolve(srv));
  });

const base = (srv) => `http://127.0.0.1:${srv.address().port}`;

test("출처·본문 검사 — 남의 사이트는 403, 단순 폼은 415, 같은 출처는 통과", async (t) => {
  delete process.env.CORS_ORIGIN;
  delete process.env.ANTHROPIC_API_KEY; // 키 없음 → 통과한 요청은 503 으로 떨어진다(그 앞에서 끊기는지 본다)
  const srv = await listen(createApp());
  t.after(() => srv.close());
  const url = `${base(srv)}/api/ai`;
  const post = (headers, body = JSON.stringify({ messages: [] })) =>
    fetch(url, { method: "POST", headers, body });

  // 1) 남의 웹사이트에서 온 요청 → 403, CORS 허용 헤더 없음
  const evil = await post({ Origin: "https://evil.example", "Content-Type": "application/json" });
  assert.equal(evil.status, 403);
  assert.equal(evil.headers.get("access-control-allow-origin"), null);

  // 2) 같은 출처 + JSON → 출처 검사는 통과(키가 없어 503)
  const host = new URL(url).host;
  const same = await post({ Origin: `http://${host}`, "Content-Type": "application/json" });
  assert.equal(same.status, 503);
  assert.equal(same.headers.get("access-control-allow-origin"), `http://${host}`);

  // 3) 단순 폼 전송(CSRF 모양) → 415
  const form = await post({ Origin: `http://${host}`, "Content-Type": "text/plain" }, "hello");
  assert.equal(form.status, 415);

  // 4) 허용 목록에 있으면 다른 출처도 통과
  process.env.CORS_ORIGIN = "https://demo.example";
  const listed = await post({ Origin: "https://demo.example", "Content-Type": "application/json" });
  assert.equal(listed.status, 503); // 키 없음 → 출처 검사 통과
  assert.equal(listed.headers.get("access-control-allow-origin"), "https://demo.example");
  delete process.env.CORS_ORIGIN;

  // 5) preflight 는 남의 출처에서 오면 역시 403
  const pre = await fetch(url, { method: "OPTIONS", headers: { Origin: "https://evil.example" } });
  assert.equal(pre.status, 403);

  // 6) healthz 는 그대로
  const health = await fetch(`${base(srv)}/healthz`);
  assert.equal(health.status, 200);
});
