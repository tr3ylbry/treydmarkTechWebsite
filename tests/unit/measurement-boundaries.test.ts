import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";
import * as analytics from "../../src/lib/analytics.ts";
import { createInquiryHandler } from "../../src/lib/inquiry/handler.ts";
import { createLeadReporter } from "../../src/lib/inquiry/measurement.ts";

// Evaluate the real boundary code with only explicit offline dependencies.
// Never instantiate the provider SDK, read a credential or contact a live host.
function isolated(file: string, imports: Record<string, unknown>, globals: object) {
  const source = readFileSync(new URL("../../src/" + file, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  runInNewContext(outputText, {
    exports, ...globals,
    require(name: string) {
      assert.ok(Object.hasOwn(imports, name), name);
      return imports[name];
    },
  });
  return exports;
}

test("route defers a single consented lead and does not schedule spam, invalid or failed mail", async () => {
  const work: (() => Promise<void>)[] = [];
  const reports: string[] = [];
  const report = createLeadReporter("synthetic", async (_url, init) => {
    reports.push(String(init?.body));
    return new Response(null, { status: 204 });
  });
  let fail = false;
  const route = isolated("app/api/inquiry/route.ts", {
    "@/lib/resend": { getResend: () => ({ emails: { send: async () =>
      fail ? { error: true } : { data: { id: "mock-receipt" } } } }) },
    "@/lib/inquiry/handler": { createInquiryHandler },
    "@/lib/inquiry/measurement": { createLeadReporter: () => report },
    "next/server": { after: (fn: () => Promise<void>) => work.push(fn) },
  }, { process: { env: {
    VERCEL_ENV: "production", TREYDMARK_ANALYTICS: "enabled", GA4_API_SECRET: "mock",
    RESEND_API_KEY: "mock", CONTACT_EMAIL_TO: "owner@example.test",
  } } }) as typeof import("../../src/app/api/inquiry/route");
  const submit = (message: string, consent = true) => route.POST(new Request(analytics.studioOrigin + "/api/inquiry", {
    method: "POST",
    headers: { origin: analytics.studioOrigin, "content-type": "application/json",
      ...(consent ? { [analytics.analyticsHeader]: "123.456:789" } : {}) },
    body: JSON.stringify({ name: "Synthetic Visitor", email: "visitor@example.test", service: "Starter Site",
      budget: "Not sure yet", timeline: "Flexible", message }),
  }));
  const message = "Can you help us redesign our business site?";
  assert.equal((await submit("")).status, 400);
  assert.equal((await submit("We offer SEO services to improve your rankings.")).status, 200);
  fail = true;
  assert.equal((await submit(message)).status, 502);
  assert.equal(work.length, 0);
  fail = false;
  for (const consent of [false, true, true]) {
    assert.equal((await submit(message, consent)).status, 200);
    assert.equal(work.length, 1);
    await work.shift()!();
    assert.equal(reports.length, consent ? 1 : 0);
  }
  assert.match(reports[0], /generate_lead/);
  assert.doesNotMatch(reports[0], /visitor|mock-receipt|example|redesign/i);
});

test("delayed callbacks cannot restore revoked or stale IDs; excluded routes suspend without erasing cookies", () => {
  const dataLayer: IArguments[] = [];
  const doc = { cookie: "_ga=synthetic", addEventListener() {}, removeEventListener() {} };
  const location = { origin: analytics.studioOrigin, pathname: "/" };
  const browser = isolated("lib/studio-browser.ts", { "./analytics": analytics }, {
    window: { dataLayer }, location, document: doc, navigator: {},
    localStorage: { getItem: () => "yes" }, URL,
  }) as typeof import("../../src/lib/studio-browser");
  const session = () => browser.inquiryAnalyticsHeaders()[analytics.analyticsHeader];
  const last = () => dataLayer.at(-1)![3];
  browser.measurePage("/", true);
  last()("123.456");
  const delayed = last();
  browser.stopMeasurement(false);
  assert.equal(doc.cookie, "_ga=synthetic");
  browser.measurePage("/", true);
  last()("111.222");
  last()(333);
  delayed(444);
  assert.equal(session(), "111.222:333");
  browser.stopMeasurement(true);
  assert.match(doc.cookie, /Max-Age=0/);
  browser.measurePage("/", true);
  delayed(444);
  assert.equal(session(), undefined);
});

test("a throwing tag and failing storage cannot override a local withdrawal", () => {
  const doc = { cookie: "_ga=synthetic", addEventListener() {}, removeEventListener() {} };
  const queue: unknown[] = [];
  const deny = () => { throw new Error("Blocked"); };
  const browser = isolated("lib/studio-browser.ts", { "./analytics": analytics }, {
    window: { dataLayer: queue, dispatchEvent() {} }, document: doc, navigator: {},
    location: {origin: analytics.studioOrigin, pathname: "/"}, Event, URL,
    localStorage: {getItem: () => "yes", setItem: deny, removeItem: deny},
  }) as typeof import("../../src/lib/studio-browser");
  browser.measurePage("/", true);
  queue.push = deny;
  browser.saveChoice("no");
  assert.equal(browser.preferenceValue(), "unsaved");
  assert.match(doc.cookie, /Max-Age=0/);
  assert.equal(browser.measurePage("/", true), undefined);
});

test("a failed queue stays disabled after route suspension and re-entry", () => {
  const target = { dataLayer: [] as unknown[], ["ga-disable-" + analytics.measurementId]: false };
  const browser = isolated("lib/studio-browser.ts", { "./analytics": analytics }, {
    window: target, document: { cookie: "", addEventListener() {}, removeEventListener() {} },
    navigator: {}, location: {origin: analytics.studioOrigin, pathname: "/"}, URL,
    localStorage: {getItem: () => "yes"},
  }) as typeof import("../../src/lib/studio-browser");
  browser.measurePage("/", true);
  target.dataLayer.push = () => { throw new Error("Unavailable"); };
  browser.stopMeasurement(false);
  browser.measurePage("/", true);
  assert.equal(target["ga-disable-" + analytics.measurementId], true);
});

test("unreadable and read-only opt-out flags cannot interrupt an inquiry or withdrawal", () => {
  const dataLayer: IArguments[] = [];
  const target = { dataLayer, dispatchEvent() {} };
  let choice = "yes";
  const browser = isolated("lib/studio-browser.ts", { "./analytics": analytics }, {
    window: target, document: { cookie: "", addEventListener() {}, removeEventListener() {} }, navigator: {},
    location: {origin: analytics.studioOrigin, pathname: "/"}, Event, URL,
    localStorage: {getItem: () => choice, setItem: (_key: string, value: string) => { choice = value; }},
  }) as typeof import("../../src/lib/studio-browser");
  browser.measurePage("/", true);
  dataLayer.at(-1)![3]("111.222");
  dataLayer.at(-1)![3](333);
  Object.defineProperty(target, "ga-disable-" + analytics.measurementId, {
    get() { throw new Error("Unavailable"); },
  });
  assert.equal(browser.inquiryAnalyticsHeaders()[analytics.analyticsHeader], undefined);
  browser.saveChoice("no");
  assert.equal(choice, "no");
});
