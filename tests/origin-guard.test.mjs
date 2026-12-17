// 출처 판정 회귀 시험 — `node --test tests/` 로 실행
// 결함: 프록시가 `Access-Control-Allow-Origin: *` 로 열려 있어 아무 웹사이트나
//       방문자 브라우저에서 관리자의 Anthropic 키로 토큰을 쓸 수 있었다.
import assert from "node:assert/strict";
import test from "node:test";

import { decideOrigin, isJsonRequest, parseAllowedOrigins } from "../shared/origin-guard.mjs";

test("허용 목록이 없으면 같은 출처만 통과한다", () => {
  const same = decideOrigin({ origin: "https://kamp.example", host: "kamp.example", allowed: [] });
  assert.equal(same.allow, true);
  assert.equal(same.echo, "https://kamp.example");

  const cross = decideOrigin({ origin: "https://evil.example", host: "kamp.example", allowed: [] });
  assert.equal(cross.allow, false);
  assert.equal(cross.echo, null);
  assert.equal(cross.reason, "cross-origin");
});

test("허용 목록이 있으면 목록에 있는 출처만 통과한다", () => {
  const allowed = parseAllowedOrigins("https://kamp.example/, https://demo.example");
  assert.deepEqual(allowed, ["https://kamp.example", "https://demo.example"]);

  assert.equal(decideOrigin({ origin: "https://demo.example", host: "x.example", allowed }).allow, true);
  const other = decideOrigin({ origin: "https://evil.example", host: "kamp.example", allowed });
  assert.equal(other.allow, false);
  assert.equal(other.reason, "not-listed");
});

test("Origin 없는 호출(브라우저 밖)은 CORS 헤더 없이 통과한다", () => {
  const r = decideOrigin({ origin: undefined, host: "kamp.example", allowed: [] });
  assert.equal(r.allow, true);
  assert.equal(r.echo, null);
});

test("깨진 Origin 값은 통과하지 않는다", () => {
  assert.equal(decideOrigin({ origin: "not a url", host: "kamp.example", allowed: [] }).allow, false);
  // 호스트가 비어 있으면 같은 출처로 볼 수 없다
  assert.equal(decideOrigin({ origin: "https://kamp.example", host: "", allowed: [] }).allow, false);
});

test("JSON 이 아닌 본문은 거부 대상으로 본다(CSRF)", () => {
  assert.equal(isJsonRequest("application/json"), true);
  assert.equal(isJsonRequest("application/json; charset=utf-8"), true);
  assert.equal(isJsonRequest("text/plain"), false);
  assert.equal(isJsonRequest("application/x-www-form-urlencoded"), false);
  assert.equal(isJsonRequest(undefined), false);
});
