import { analyticsHeader, measurementId, sessionIds, studioOrigin } from "../analytics.ts";

export function leadPayload(headers: Headers) {
  if (headers.get("origin") !== studioOrigin || headers.get("sec-gpc") === "1") return null;
  const ids = sessionIds(headers.get(analyticsHeader));
  if (!ids) return null;
  return {
    client_id: ids.client_id,
    consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
    events: [{
      name: "generate_lead",
      params: { session_id: ids.session_id, form_id: "studio_inquiry" },
    }],
  };
}

// Match the handler's per-instance attempt limits. This is not distributed deduplication.
export function createLeadReporter(secret: string, send: typeof fetch = fetch) {
  const recent = new Map<string, number>();
  return async (receipt: string, headers: Headers) => {
    const body = leadPayload(headers);
    if (!secret || !body || !receipt) return;
    const now = Date.now();
    for (const [key, expires] of recent) if (expires <= now) recent.delete(key);
    if (recent.has(receipt) || recent.size >= 240) return;
    recent.set(receipt, now + 30 * 60_000);

    const url = new URL("https://www.google-analytics.com/mp/collect");
    url.searchParams.set("measurement_id", measurementId);
    url.searchParams.set("api_secret", secret);
    try {
      const response = await send(url, {
        method: "POST", redirect: "error", cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body), signal: AbortSignal.timeout(2500),
      });
      if (!response.ok) console.warn("Studio lead measurement unavailable");
    } catch {
      // Do not log the destination, credentials, provider receipt or visitor data.
      console.warn("Studio lead measurement unavailable");
    }
  };
}
