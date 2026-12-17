// 출처(CORS) 판정 — 화면과 AI 프록시가 같은 출처일 때만 브라우저가 부를 수 있게 한다.
//
// 왜: 프록시는 `Access-Control-Allow-Origin: *` 로 열려 있었다. 그러면 **아무 웹사이트나**
// 방문자 브라우저에서 이 배포의 /api/ai 를 불러 관리자의 Anthropic 키로 토큰을 쓸 수 있다
// (열린 프록시, CWE-942). 실제 배포는 nginx 가 /api/ 를 같은 출처로 프록시하므로
// CORS 가 아예 필요 없다. 다른 출처에서 정말 써야 할 때만 CORS_ORIGIN 목록에 적는다.
//
// 규칙
//   · CORS_ORIGIN 이 비어 있으면 → 같은 출처(요청 Host 와 같은 출처)만 허용
//   · CORS_ORIGIN 에 목록이 있으면 → 그 목록에 있는 출처만 허용
//   · Origin 헤더가 없는 호출(curl·서버 간)은 브라우저 요청이 아니므로 막지 않는다
//   · 허용되지 않은 출처는 403 으로 끊는다 — CORS 헤더만 빼면 «브라우저가 막아 주겠지»에 기대게 된다

/** "https://a.example, https://b.example/" → ["https://a.example", "https://b.example"] */
export function parseAllowedOrigins(raw) {
  return String(raw || "")
    .split(",")
    .map((s) => s.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

/** 출처 문자열에서 host 만 — 깨진 값이면 빈 문자열 */
function hostOf(origin) {
  try {
    return new URL(origin).host;
  } catch {
    return "";
  }
}

/**
 * @param {{origin?: string|null, host?: string|null, allowed?: string[]}} input
 * @returns {{allow: boolean, echo: string|null, reason: string}}
 *   allow=false 면 요청을 끊는다. echo 는 Access-Control-Allow-Origin 에 되돌려 줄 값.
 */
export function decideOrigin({ origin, host, allowed = [] }) {
  if (!origin) return { allow: true, echo: null, reason: "no-origin" }; // 브라우저 밖 호출
  const norm = String(origin).replace(/\/+$/, "");

  if (allowed.length) {
    return allowed.includes(norm)
      ? { allow: true, echo: norm, reason: "listed" }
      : { allow: false, echo: null, reason: "not-listed" };
  }
  const fromHost = hostOf(norm);
  if (fromHost && host && fromHost === String(host)) {
    return { allow: true, echo: norm, reason: "same-origin" };
  }
  return { allow: false, echo: null, reason: "cross-origin" };
}

/** 요청 본문이 JSON 인지 — 단순 폼 전송(CSRF)을 415 로 끊는다 */
export function isJsonRequest(contentType) {
  return /^application\/json\b/i.test(String(contentType || "").split(";")[0].trim());
}
