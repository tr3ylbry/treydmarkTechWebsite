import { expect, test } from "@playwright/test";

const enabled = process.env.TREYDMARK_LABS_RELEASE === "enabled" &&
  (!process.env.VERCEL || process.env.VERCEL_ENV === "production");

const marketplace = "/labs/marketplace-posting-assistant";
const fullStack = "https://github.com/tr3ylbry/MarketplacePostingApp/tree/01ac25c0ad2eb9a7d4030a8c178a70a089150dd3";
const demo = marketplace + "/files/demo.html";
const slides = marketplace + "/files/slides.pdf";

const studies = [
  ["/labs/home-digital-twin", "https://house.treydmarktech.com/demo/"],
  [marketplace, fullStack],
  ["/labs/astronauts-vs-aliens", "https://expedition.treydmarktech.com/expedition/rc.4/?from=labs"],
  ["/labs/treydmark-trivia", "https://trivia.treydmarktech.com/labs/trivia/v1.0.0-rc.2/"],
] as const;

test("Labs discovery and server-rendered content follow the release switch", async ({ request }) => {
  const home = await (await request.get("/")).text();
  expect(home.includes('href="/labs"')).toBe(enabled);
  const list = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/labs", ...studies.map(([url]) => url)]) {
    expect(list.includes(`<loc>https://www.treydmarktech.com${path}</loc>`)).toBe(enabled);
    const response = await request.get(path);
    expect(response.status()).toBe(enabled ? 200 : 404);
    const body = await response.text();
    if (enabled) {
      expect(body).toContain(`rel="canonical" href="https://www.treydmarktech.com${path}"`);
      for (const [detail, launch] of studies) {
        if (path === "/labs" || path === detail) expect(body).toContain(`href="${launch}"`);
      }
    } else {
      for (const payload of [body, await (await request.get(path, { headers: { RSC: "1" } })).text()]) {
        expect(payload).not.toMatch(/Canyon House|Marketplace Posting Assistant|Listing Studio|studio-nord|MarketplacePostingApp|\/labs\/images\/|(house|trivia|expedition)\.treydmarktech\.com/);
      }
    }
  }
});

test("only approved screenshots can be read, never the runtime or private drafts", async ({ request }) => {
  for (const name of ["canyon-house", "room-study", "the-nest", "trivia-rc2"]) {
    for (const suffix of ["", "-mobile"]) {
      const r = await request.get(`/labs/images/${name}${suffix}.jpg`);
      expect(r.status()).toBe(enabled ? 200 : 404);
      if (enabled) expect(r.headers()["content-type"]).toContain("image/jpeg");
    }
  }
  for (const name of [
    "demo-inventory", "demo-progress", "demo-sold", "studio-nord-cover", "studio-nord-desktop",
    "studio-nord-mobile", "studio-inbox", "studio-review", "studio-phone-ready", "studio-conflict",
    "studio-first-25-results-before", "studio-first-25-results-after",
  ]) {
    const r = await request.get(`/labs/images/${name}.png`);
    expect(r.status()).toBe(enabled ? 200 : 404);
    if (enabled) {
      expect(r.headers()["content-type"]).toBe("image/png");
      expect(r.headers()["x-content-type-options"]).toBe("nosniff");
    }
  }
  for (const path of ["/labs/images/demo-sold.jpg", "/labs/images/demo-other.png",
    "/labs/images/studio-nord-original.png", "/labs/images/demo.html", marketplace + "/files/screens.json",
    marketplace + "/files/slides.pptx", marketplace + "/_samples/demo.html",
    "/labs/images/trivia-recovered.webp", "/labs/cluelab", "/demo/view.js",
    "/labs/trivia/v1.0.0-rc.2/index.html", "/expedition/rc.4/index.html", "/status.json"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
});

test("only the sample demo and presentation follow the Labs gate, with isolated scripts", async ({ request }) => {
  for (const path of [demo, slides]) {
    const r = await request.get(path);
    expect(r.status()).toBe(enabled ? 200 : 404);
    if (!enabled) continue;
    expect(r.headers()["x-content-type-options"]).toBe("nosniff");
    expect(r.headers()["x-robots-tag"]).toContain("noindex");
    expect(r.headers()["content-type"]).toContain(path === demo ? "text/html" : "application/pdf");
    const csp = r.headers()["content-security-policy"];
    expect(csp).toContain("frame-ancestors 'none'");
    if (path === demo) {
      expect(csp).toContain("sandbox allow-scripts;");
      expect(csp).toContain("connect-src 'none'");
      expect(csp).not.toMatch(/allow-same-origin|unsafe-inline|unsafe-eval/);
      // The page can display the first step before the script below the images arrives.
      const opening = (await r.text()).split('<div data-stage="1"')[0];
      const buttons = opening.match(/<button\b[^>]*>/g) ?? [];
      expect(buttons).toHaveLength(7);
      for (const button of buttons) expect(button).toMatch(/\bdisabled\b/);
    } else {
      expect((await r.body()).subarray(0, 5).toString()).toBe("%PDF-");
    }
  }
});

test("Labs lists Marketplace second, before both games, in navigation and case studies", async ({ page }) => {
  test.skip(!enabled, "The release gate is covered by the server checks");
  await page.goto("/labs");
  const jumps = page.getByRole("navigation", { name: "Jump to projects" }).getByRole("link");
  await expect(jumps).toHaveText(["House Assistant", "Marketplace", "Astronauts vs Aliens", "Treydmark Trivia"]);
  await expect(page.getByRole("link", { name: "GitHub Profile", exact: true })).toHaveCount(2);
  const projects = page.locator("main section:has(h2)");
  await expect(projects).toHaveCount(studies.length);
  await expect(projects.getByRole("heading", { level: 2 })).toHaveText([
    "House Assistant", "Listing Studio", "Astronauts vs Aliens", "Treydmark Trivia",
  ]);
  for (const [index, [path]] of studies.entries()) {
    const project = projects.nth(index);
    const id = await project.getByRole("heading", { level: 2 }).getAttribute("id");
    await expect(jumps.nth(index)).toHaveAttribute("href", `#${id}`);
    await expect(project.locator("p").first()).toHaveText(new RegExp(`^0${index + 1} /`));
    await expect(project.locator(`a[href="${path}"]`)).toBeVisible();
  }
  const studio = projects.nth(1);
  await expect(studio.locator("img")).toHaveCount(2);
  await expect(studio.locator("img").first()).toHaveAttribute("src", "/labs/images/studio-nord-cover.png");
  for (const width of [1440, 900, 899, 390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const project of await projects.all()) {
      const copy = await project.locator(":scope > div").boundingBox();
      const figure = await project.locator("figure").boundingBox();
      if (!copy || !figure) throw new Error("Missing Labs project");
      if (width >= 900) expect(figure.x).toBeGreaterThan(copy.x + copy.width);
      else expect(figure.y).toBeGreaterThan(copy.y + copy.height);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("Marketplace links to a pinned local walkthrough, not a hosted seller account", async ({ page }) => {
  test.skip(!enabled, "The release gate is covered by the server checks");
  await page.goto("/labs");
  const link = page.getByRole("link", { name: "Listing Studio case study" });
  await expect(link).toHaveAttribute("href", marketplace);
  await link.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Listing Studio");
  await expect(page.getByRole("link", { name: "Full-stack source on GitHub" })).toHaveAttribute("href", fullStack);
  await expect(page.getByText(/Local application · Sample prices and statuses · No live ads/)).toBeVisible();
  await expect(page.getByRole("link", { name: "View slides (PDF)" })).toHaveAttribute("href", slides);
  await page.getByRole("link", { name: "Follow the Sale", exact: true }).press("Enter");
  await expect(page.locator("#sale")).toBeFocused();
  await page.getByRole("link", { name: "Technical Decisions", exact: true }).press("Enter");
  await expect(page.locator("#engineering")).toBeFocused();
  const images = page.locator("article figure img");
  await expect(images).toHaveCount(10);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute("alt", /\S+/);
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await expect(page.locator("article > figure img:visible")).toHaveCount(width <= 600 ? 1 : 2);
    await expect(page.locator('img[src$="studio-nord-mobile.png"]')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const links = await page.locator("article a[href*='github.com']").evaluateAll(nodes =>
    nodes.map(node => node.getAttribute("href")));
  expect(links).toContain(fullStack.replace("/tree/", "/blob/") + "/docs/demo/README.md");
  for (const link of links) {
    expect(link === fullStack || link?.startsWith(fullStack.replace("/tree/", "/blob/") + "/")).toBe(true);
  }
  await expect(page.getByRole("link", { name: /^Full size:/ })).toHaveCount(2);
  await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link").click();
  await expect(page).toHaveURL(/\/labs#marketplace-title$/);
});

test("Listing Studio runs the sample sale without a backend", async ({ page }) => {
  test.skip(!enabled, "The release gate is covered by the server checks");
  await page.goto(marketplace);
  const link = page.getByRole("link", { name: "Try the interactive demo" });
  await expect(link).toHaveAttribute("href", demo);
  const expected = new URL(demo, page.url()).href;
  const outbound: string[] = [];
  await page.route(/^https?:/, route => {
    const request = route.request();
    if (request.isNavigationRequest() && request.url() === expected) return route.continue();
    if (request.frame().url() !== expected && new URL(request.url()).origin === new URL(expected).origin) {
      return route.continue();
    }
    if (["fetch", "xhr", "ping"].includes(request.resourceType())) outbound.push(request.resourceType());
    return route.abort();
  });
  await link.click();
  await page.getByRole("button", { name: "Send sample to Mac" }).click();
  await page.locator("#open-pack").click();
  await page.locator("#price").fill("79.50");
  await page.locator("#price").press("Enter");
  await expect(page.locator("article:visible [data-asking]")).toHaveText("79.50");
  await page.locator("[data-note=OfferUp]").click();
  await page.locator("#sell").click();
  await expect(page.locator("#summary")).toContainText("remaining ads on OfferUp");
  await page.locator("[data-note=OfferUp]").click();
  await expect(page.locator("#summary")).toContainText("No posting notes remain");
  expect(outbound).toEqual([]);
});
