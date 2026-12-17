// KAMP v3 — Vercel Serverless AI Proxy (하드닝판)
// 설정: Vercel 환경변수 ANTHROPIC_API_KEY
// 출처: CORS_ORIGIN 을 주지 않으면 같은 출처만 — 남의 사이트가 이 프록시로 토큰을 쓰지 못한다.
import { decideOrigin, isJsonRequest, parseAllowedOrigins } from "../shared/origin-guard.mjs";

const ALLOWED_TOOLS = new Set(["web_search_20250305"]); // 클라이언트 임의 도구 차단
const hits = new Map(); // 인스턴스 단위 best-effort rate limit

export default async function handler(req, res) {
  const verdict = decideOrigin({
    origin: req.headers.origin,
    host: req.headers.host,
    allowed: parseAllowedOrigins(process.env.CORS_ORIGIN),
  });
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Vary", "Origin");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (verdict.echo) res.setHeader("Access-Control-Allow-Origin", verdict.echo);
  if (!verdict.allow) return res.status(403).json({ error: "origin_not_allowed" });
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  // 브라우저의 단순 폼 전송(text/plain·form-urlencoded)은 받지 않는다 — CSRF 차단
  if (!isJsonRequest(req.headers["content-type"])) {
    return res.status(415).json({ error: "application/json only" });
  }

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: "ANTHROPIC_API_KEY not configured" });

  // 분당 30회 (엣지 인스턴스별 best-effort — 강한 한도는 플랫폼 WAF 병용 권장)
  const ip = (req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (arr.length >= 30) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ error: "rate_limited" });
  }
  arr.push(now); hits.set(ip, arr);
  if (hits.size > 5000) hits.clear(); // 메모리 상한

  try {
    const b = req.body || {};
    // 메시지 개수·각 content 길이 상한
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
    return res.status(r.status).json(await r.json());
  } catch (e) {
    return res.status(502).json({ error: "upstream_failed", detail: String(e).slice(0, 200) });
  }
}
