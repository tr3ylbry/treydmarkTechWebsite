// Public GA4 stream identifier, not the server credential.
export const measurementId = "G-PVZXV8YDL0";
export const studioOrigin = "https://www.treydmarktech.com";
export const analyticsHeader = "X-Studio-Analytics";

export function linkEvent(href: string) {
  if (["/#contact", "#contact", "/#intro-call", "#intro-call"].includes(href)) return "inquiry_cta_click";
  if (href === "/documents/treydmark-tech-service-pricing-guide.pdf") return "pricing_guide_click";
  if (href.startsWith("mailto:")) return "email_click";
  if (href.startsWith("tel:")) return "phone_click";
}

export function sessionIds(value: string | null) {
  const match = /^(\d{1,10}\.\d{1,10}):([1-9]\d{0,9})$/.exec(value ?? "");
  return match ? { client_id: match[1], session_id: Number(match[2]) } : null;
}
