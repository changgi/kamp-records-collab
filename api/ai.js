// KAMP v3 — Vercel Serverless AI Proxy
// 목적: 브라우저에 API 키를 노출하지 않고 Anthropic Messages API를 중계
// 설정: Vercel 프로젝트 환경변수에 ANTHROPIC_API_KEY 등록
export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(503).json({ error: "ANTHROPIC_API_KEY not configured" });

  try {
    const body = req.body || {};
    // 화이트리스트: 허용 필드만 전달 (프롬프트 주입으로 임의 옵션 못 넘기게)
    const payload = {
      model: typeof body.model === "string" ? body.model : "claude-sonnet-4-6",
      max_tokens: Math.min(Number(body.max_tokens) || 1000, 2000),
      system: typeof body.system === "string" ? body.system.slice(0, 4000) : undefined,
      messages: Array.isArray(body.messages) ? body.messages.slice(0, 20) : [],
    };
    if (Array.isArray(body.tools)) payload.tools = body.tools;

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(payload),
    });
    const data = await r.json();
    return res.status(r.status).json(data);
  } catch (e) {
    return res.status(502).json({ error: "upstream_failed", detail: String(e).slice(0, 200) });
  }
}
