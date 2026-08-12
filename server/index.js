// KAMP v3 — 자체호스팅용 AI 프록시 (Express)
// 실행: ANTHROPIC_API_KEY=sk-... node index.js  (기본 포트 8787)
import express from "express";

const app = express();
app.use(express.json({ limit: "256kb" }));

// 보안·CORS 헤더 (프록시 단독 노출 시 대비)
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

// 간단한 IP당 분당 요청 제한 (남용 방지)
const hits = new Map();
app.use((req, res, next) => {
  const ip = req.ip || "unknown";
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter(t => now - t < 60_000);
  if (arr.length >= 30) return res.status(429).json({ error: "rate_limited" });
  arr.push(now); hits.set(ip, arr); next();
});

app.get("/healthz", (_req, res) => res.json({ ok: true, service: "kamp-v3-ai-proxy" }));

app.post("/api/ai", async (req, res) => {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: "ANTHROPIC_API_KEY not configured" });
  try {
    const b = req.body || {};
    const payload = {
      model: typeof b.model === "string" ? b.model : "claude-sonnet-4-6",
      max_tokens: Math.min(Number(b.max_tokens) || 1000, 2000),
      system: typeof b.system === "string" ? b.system.slice(0, 4000) : undefined,
      messages: Array.isArray(b.messages) ? b.messages.slice(0, 20) : [],
    };
    if (Array.isArray(b.tools)) payload.tools = b.tools;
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
