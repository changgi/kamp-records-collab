// KAMP v3 — 자체호스팅용 AI 프록시 (Express · 하드닝판)
// 실행: ANTHROPIC_API_KEY=sk-... node index.js  (기본 포트 8787)
import express from "express";

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1); // nginx 뒤에서 X-Forwarded-For 기반 실제 IP 인식
app.use(express.json({ limit: "256kb" }));

// 보안·CORS 헤더
app.use((_req, res, next) => {
  res.set({
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Access-Control-Allow-Origin": process.env.CORS_ORIGIN || "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  });
  next();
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

const port = process.env.PORT || 8787;
app.listen(port, () => console.log(`[kamp-v3] AI proxy on :${port}`));
