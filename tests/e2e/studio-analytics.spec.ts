import { expect, test, type Page } from "@playwright/test";

// No client embeds or actual Google traffic, including when the browser navigates.
test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", route => {
    if (new URL(route.request().url()).origin === new URL(baseURL!).origin) return route.continue();
    return route.fulfill({ contentType: "text/html", body: "<p>Offline</p>" });
  });
});

test("all four portfolio pages are discoverable in HTML and allow indexing", async ({ request }) => {
  const origin = "https://www.treydmarktech.com";
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect((await robots.text()).trim()).toBe("User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml");
  const home = await (await request.get("/")).text();
  const index = await (await request.get("/projects")).text();
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of ["", "/luxe-realty-photography", "/jorge-pensky-tennis-academy", "/the-brassanovas"]) {
    const path = "/projects" + slug;
    const response = await request.get(path);
    const html = await response.text();
    expect(response.status()).toBe(200);
    expect(response.headers()["x-robots-tag"] ?? "").not.toContain("noindex");
    expect(html).not.toMatch(/<meta[^>]+name="robots"[^>]*noindex/);
    expect(html).toContain('rel="canonical" href="' + origin + path + '"');
    const source = slug ? index : home;
    expect([...source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(match => match[1])).toContain(path);
    expect(sitemap).toContain("<loc>" + origin + path + "</loc>");
  }
});

async function events(page: Page) {
  return page.evaluate(() => {
    const layer = (window as Window & { dataLayer?: IArguments[] }).dataLayer ?? [];
    return layer.filter(args => args[0] === "event").map(args => [args[1], args[2]]);
  });
}

test.describe("offline consent fixture", () => {
  test.skip(!process.env.STUDIO_ANALYTICS_TEST, "Run with the isolated local config");
  test("decline, opt in, click, change route and withdraw without collecting query strings", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/?email=visitor@example.test");
    const notice = page.getByRole("complementary", { name: "Analytics cookies" });
    await expect(notice).toBeVisible();
    expect(await notice.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    expect(await events(page)).toEqual([]);
    await notice.getByRole("button", { name: "Decline" }).click();
    await page.reload();
    const manage = page.getByRole("button", { name: /Change preference/ });
    await manage.click();
    expect(await events(page)).toEqual([]);
    await notice.getByRole("button", { name: "Allow", exact: true }).click();
    await expect.poll(async () => (await events(page)).length).toBe(1);
    await page.locator('a[href="#intro-call"]').click();
    await page.locator('main a[href="/projects"]').first().click();
    await expect.poll(async () => (await events(page)).map(e => e[0])).toEqual(["page_view","inquiry_cta_click","page_view"]);
    expect(JSON.stringify(await events(page))).not.toContain("visitor");
    await manage.click();
    await notice.getByRole("button", { name: "Decline" }).click();
    await page.goBack();
    await expect(manage).toContainText("off");
    expect((await events(page)).length).toBe(3);
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  });

  test("global privacy control and Labs do not initiate measurement", async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem("studio.analytics.v1", "yes");
      if (location.pathname === "/") Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
    });
    for (const route of ["/", "/labs"]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
      await expect(page.getByRole("button", { name: /Change preference/ })).toHaveCount(0);
      expect(await events(page)).toEqual([]);
    }
  });
});
