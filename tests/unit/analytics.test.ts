import { test } from "node:test";
import assert from "node:assert/strict";
import { analyticsHeader, linkEvent, measurementId, studioOrigin } from "../../src/lib/analytics.ts";
import { createLeadReporter, leadPayload } from "../../src/lib/inquiry/measurement.ts";
import { createInquiryHandler } from "../../src/lib/inquiry/handler.ts";

const headers = new Headers({
  origin: studioOrigin, "content-type": "application/json", [analyticsHeader]: "123.456:789",
  cookie: "other=private", referer: studioOrigin + "/?email=private",
});

test("no identifiers, malformed, GPC, preview and client origins stay out of the stream", () => {
  for (const [key, value] of [
    [analyticsHeader, ""], [analyticsHeader, "123.456:0"], [analyticsHeader, "name@example.test"],
    [analyticsHeader, "123.456:789;extra"], ["sec-gpc", "1"], ["origin", "https://preview.example.test"],
    ["origin", "https://house.treydmarktech.com"], ["origin", "http://localhost:3188"],
  ]) {
    const changed = new Headers(headers);
    changed.set(key, value);
    assert.equal(leadPayload(changed), null);
  }
  assert.equal(linkEvent("/documents/treydmark-tech-service-pricing-guide.pdf"), "pricing_guide_click");
  assert.equal(linkEvent("/documents/HLB3_Resume.pdf"), undefined);
  assert.equal(linkEvent("https://example.test/#contact"), undefined);
  assert.equal(linkEvent("mailto:visitor@example.test"), "email_click");
  assert.equal(linkEvent("tel:+12025550100"), "phone_click");
  assert.equal(linkEvent("/#contact"), "inquiry_cta_click");
  assert.equal(linkEvent("#intro-call"), "inquiry_cta_click");
  assert.equal(linkEvent("/#intro-call"), "inquiry_cta_click");
  assert.equal(linkEvent("https://example.test/#intro-call"), undefined);
});

test("real acceptance path sends only minimal GA4 data; spam, uncertain delivery and replay are excluded", async () => {
  const collected: unknown[] = [];
  const report = createLeadReporter("synthetic", async (url, init) => {
    collected.push({ target: String(url), body: JSON.parse(String(init?.body)) });
    return new Response(null, { status: 204 });
  });
  const handle = createInquiryHandler({
    origins: [studioOrigin],
    configuration: () => ({ configured: true, from: "form@example.test", to: "owner@example.test" }),
    send: async email => email.text.includes("uncertain") ? {} : { data: { id: "private-receipt" } },
    onAcceptedInquiry: report,
  });
  function submit(message: string) {
    return handle(new Request(studioOrigin + "/api/inquiry", {
      method: "POST", headers,
      body: JSON.stringify({
        name: "Synthetic Visitor", email: "visitor@example.test", service: "Starter Site",
        budget: "Not sure yet", timeline: "Flexible", message,
      }),
    }));
  }
  assert.equal((await submit("We offer SEO services to improve your rankings.")).status, 200);
  assert.equal((await submit("Delivery is uncertain on this inquiry.")).status, 502);
  assert.equal(collected.length, 0);
  for (let i = 0; i < 2; i++) {
    const result = await submit("We need a new site for our test business.");
    assert.deepEqual(await result.json(), { success: true, code: "accepted" });
  }
  assert.deepEqual(collected, [{
    target: "https://www.google-analytics.com/mp/collect?measurement_id=" + measurementId + "&api_secret=synthetic",
    body: {
      client_id: "123.456", consent: { ad_user_data: "DENIED", ad_personalization: "DENIED" },
      events: [{ name: "generate_lead", params: { session_id: 789, form_id: "studio_inquiry" } }],
    },
  }]);
});

test("no secret means no outbound request", async () => {
  let requests = 0;
  const report = createLeadReporter("", async () => { requests++; return new Response(); });
  await report("test", headers);
  assert.equal(requests, 0);
});
