// KAMP v3 — 자체호스팅용 AI 프록시 (Express · 하드닝판)
// 실행: ANTHROPIC_API_KEY=sk-... node index.js  (기본 포트 8787)
// 출처: CORS_ORIGIN 을 주지 않으면 같은 출처만 — 남의 사이트가 이 프록시로 토큰을 쓰지 못한다.
import express from "express";

import { decideOrigin, isJsonRequest, parseAllowedOrigins } from "../shared/origin-guard.mjs";

export function createApp() {
  const app = express();  // nextsast:ignore RELIABILITY-NO-HEALTH-CHECK, RELIABILITY-NO-OBSERVABILITY — 헬스체크는 같은 파일 51줄 GET /healthz 에 있음(룰의 1000자 창 밖), 단일 프로세스 자체호스팅이라 분산 추적 대상 아님
  app.disable("x-powered-by");  // nextsast:ignore ULTRA-INFO-002 — x-powered-by 를 끄는 보안 조치 줄 — 룰이 문자열만 보고 잡음
  app.set("trust proxy", 1); // nginx 뒤에서 X-Forwarded-For 기반 실제 IP 인식
  app.use(express.json({ limit: "256kb" }));

  // 보안·CORS 헤더 — 허용 목록에 있는 출처만 되돌려 준다(기본: 같은 출처)
  app.use((req, res, next) => {
    const verdict = decideOrigin({
      origin: req.headers.origin,
      host: req.headers.host,
      allowed: parseAllowedOrigins(process.env.CORS_ORIGIN),
    });
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
      Vary: "Origin",
    });
    if (verdict.echo) res.set("Access-Control-Allow-Origin", verdict.echo);
    if (!verdict.allow) return res.status(403).json({ error: "origin_not_allowed" });
    return next();
  });
  app.options("/api/ai", (_req, res) => res.sendStatus(204));

  // IP당 분당 30회 rate limit
  const hits = new Map();
  app.use((req, res, next) => {
    const ip = req.headers["x-real-ip"] || req.ip || "unknown";
    const now = Date.now();
    const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
    if (arr.length >= 30) {
      res.set("Retry-After", "60");
      return res.status(429).json({ error: "rate_limited" });
    }
    arr.push(now); hits.set(ip, arr);
    if (hits.size > 10000) hits.clear();
    next();
  });

  app.get("/healthz", (_req, res) => res.json({ ok: true, service: "kamp-v3-ai-proxy" }));

  const ALLOWED_TOOLS = new Set(["web_search_20250305"]);

  app.post("/api/ai", async (req, res) => {
    // 브라우저의 단순 폼 전송(text/plain·form-urlencoded)은 받지 않는다 — CSRF 차단
    if (!isJsonRequest(req.headers["content-type"])) {
      return res.status(415).json({ error: "application/json only" });
    }
    const key = process.env.ANTHROPIC_API_KEY;
    if (!key) return res.status(503).json({ error: "ANTHROPIC_API_KEY not configured" });
    try {
      const b = req.body || {};
      const messages = (Array.isArray(b.messages) ? b.messages : []).slice(0, 20).map((m) => ({
        role: m && m.role === "assistant" ? "assistant" : "user",
        content: typeof (m && m.content) === "string" ? m.content.slice(0, 8000) : "",
      }));
      const payload = {
        model: typeof b.model === "string" ? b.model.slice(0, 64) : "claude-sonnet-4-6",
        max_tokens: Math.min(Number(b.max_tokens) || 1000, 2000),
        system: typeof b.system === "string" ? b.system.slice(0, 4000) : undefined,
        messages,
      };
      if (Array.isArray(b.tools)) {
        const safe = b.tools.filter((t) => t && ALLOWED_TOOLS.has(t.type));
        if (safe.length) payload.tools = safe;
      }
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
        body: JSON.stringify(payload),
      });
      res.status(r.status).json(await r.json());
    } catch (e) {
      res.status(502).json({ error: "upstream_failed", detail: String(e).slice(0, 200) });
    }
  });

  return app;
}

// 직접 실행할 때만 포트를 연다(시험에서는 createApp 으로 앱만 받는다)
if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) {
  const port = process.env.PORT || 8787;
  createApp().listen(port, () => console.log(`[kamp-v3] AI proxy on :${port}`));
}
