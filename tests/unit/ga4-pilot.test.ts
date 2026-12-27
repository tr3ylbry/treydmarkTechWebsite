import { test } from "node:test";
import assert from "node:assert/strict";
import { createInquiryHandler } from "../../src/lib/inquiry/handler.ts";
import { createPilot } from "../pilot/ga4.ts";

const origin = "http://localhost:3000";
const details = {
  name: "Synthetic Visitor", email: "visitor@example.test", phone: "555-0100",
  website: "https://example.test/?private=1", business: "Test only",
  service: "Starter Site", budget: "Not sure yet", timeline: "Flexible",
  message: "Can you help us redesign our current website?",
};
const accepted = { data: { id: "local-receipt" } };
const lead = { name: "generate_lead", params: { form_id: "studio_inquiry" } };

function submitter(
  onAcceptedInquiry: (id: string) => void | Promise<void>,
  send: () => Promise<unknown> = async () => accepted,
) {
  const handle = createInquiryHandler({
    origins: [origin], onAcceptedInquiry, send,
    configuration: () => ({ configured: true, from: "forms@example.test", to: "owner@example.test" }),
  });
  return (changes = {}) => handle(new Request(origin + "/api/inquiry", {
    method: "POST", headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({ ...details, ...changes }),
  }));
}

test("one fixed event per distinct receipt, including concurrent replays; no visitor or provider data", async () => {
  const pilot = createPilot(() => true);
  const submit = submitter(pilot.onAcceptedInquiry);
  const results = await Promise.all([submit(), submit()]);
  for (const result of results) assert.deepEqual(await result.json(), { success: true, code: "accepted" });
  assert.deepEqual(pilot.events, [lead]);
  await submitter(pilot.onAcceptedInquiry, async () => ({ data: { id: "another" } }))();
  assert.deepEqual(pilot.events, [lead, lead]);
});

test("no consent by default; re-check consent at acceptance and never backfill", async () => {
  const off = createPilot();
  await submitter(off.onAcceptedInquiry)();
  off.onLink("#contact");
  assert.deepEqual(off.events, []);
  let consent = true;
  const pilot = createPilot(() => consent);
  await submitter(pilot.onAcceptedInquiry, async () => { consent = false; return accepted; })();
  consent = true;
  assert.deepEqual(pilot.events, []);
});

test("invalid, honeypot, throttled and accepted flagged mail produce no leads", async () => {
  const pilot = createPilot(() => true);
  let sends = 0;
  const submit = submitter(pilot.onAcceptedInquiry, async () => { sends++; return accepted; });
  assert.equal((await submit({ companyWebsite: "trap" })).status, 400);
  assert.equal((await submit({ message: "We offer SEO services to improve your rankings." })).status, 200);
  for (let n = 0; n < 58; n++) assert.equal((await submit({ email: "invalid" })).status, 400);
  assert.equal((await submit()).status, 429);
  assert.equal(sends, 1);
  assert.deepEqual(pilot.events, []);
});

test("timeout, ambiguous receipt and rejection count nothing; successful retry counts once", async () => {
  const pilot = createPilot(() => true);
  for (const send of [
    async () => { throw new Error("mock timeout"); },
    async () => ({ data: { id: " " } }),
    async () => ({ ...accepted, error: { message: "refused" } }),
  ]) assert.equal((await submitter(pilot.onAcceptedInquiry, send)()).status, 502);
  assert.deepEqual(pilot.events, []);
  await submitter(pilot.onAcceptedInquiry)();
  assert.deepEqual(pilot.events, [lead]);
});

test("unavailable or hung measurement cannot break acceptance", async () => {
  for (const observer of [
    () => { throw new Error("mock failure"); },
    async () => { throw new Error("mock rejection"); },
    () => new Promise<void>(() => {}),
  ]) assert.equal((await submitter(observer)()).status, 200);
});

test("intent is not acceptance; link destinations and queries never enter the event", () => {
  const pilot = createPilot(() => true);
  for (const link of ["/#contact", "mailto:visitor@example.test", "tel:5550100", "/projects", "https://example.test/#contact"]) {
    pilot.onLink(link);
  }
  assert.deepEqual(pilot.events, ["inquiry_cta_click", "email_click", "phone_click"].map(name => ({
    name, params: { form_id: "studio_inquiry" },
  })));
});
