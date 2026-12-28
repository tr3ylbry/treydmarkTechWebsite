import { expect, test } from "@playwright/test";

const enabled = process.env.TREYDMARK_LABS_RELEASE === "enabled" &&
  (!process.env.VERCEL || process.env.VERCEL_ENV === "production");

const marketplace = "/labs/marketplace-posting-assistant";
const fullStack = "https://github.com/tr3ylbry/MarketplacePostingApp/tree/25f8431f13a558dac8e9c665b95f571a4742ec37";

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
        expect(payload).not.toMatch(/Canyon House|Marketplace Posting Assistant|MarketplacePostingApp|\/labs\/images\/|(house|trivia|expedition)\.treydmarktech\.com/);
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
  for (const name of ["inventory", "progress", "sold"]) {
    const r = await request.get(`/labs/images/demo-${name}.png`);
    expect(r.status()).toBe(enabled ? 200 : 404);
    if (enabled) {
      expect(r.headers()["content-type"]).toBe("image/png");
      expect(r.headers()["x-content-type-options"]).toBe("nosniff");
    }
  }
  for (const path of ["/labs/images/demo-sold.jpg", "/labs/images/demo-other.png",
    "/labs/images/trivia-recovered.webp", "/labs/cluelab", "/demo/view.js",
    "/labs/trivia/v1.0.0-rc.2/index.html", "/expedition/rc.4/index.html", "/status.json"]) {
    expect((await request.get(path)).status()).toBe(404);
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
  for (const [index, [path]] of studies.entries()) {
    const project = projects.nth(index);
    const id = await project.getByRole("heading", { level: 2 }).getAttribute("id");
    await expect(jumps.nth(index)).toHaveAttribute("href", `#${id}`);
    await expect(project.locator("p").first()).toHaveText(new RegExp(`^0${index + 1} /`));
    await expect(project.locator(`a[href="${path}"]`)).toBeVisible();
  }
});

test("Marketplace links to a pinned local walkthrough, not a hosted seller account", async ({ page }) => {
  test.skip(!enabled, "The release gate is covered by the server checks");
  await page.goto("/labs");
  const link = page.getByRole("link", { name: "Marketplace case study" });
  await expect(link).toHaveAttribute("href", marketplace);
  await link.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Marketplace Posting Assistant");
  await expect(page.getByRole("link", { name: "Full-stack source on GitHub" })).toHaveAttribute("href", fullStack);
  await expect(page.getByText(/Sample inventory and simulated services/)).toBeVisible();
  await page.getByRole("link", { name: "Follow the Sale", exact: true }).press("Enter");
  await expect(page.locator("#sale")).toBeFocused();
  await page.getByRole("link", { name: "Technical Decisions", exact: true }).press("Enter");
  await expect(page.locator("#engineering")).toBeFocused();
  const images = page.locator("article figure img");
  await expect(images).toHaveCount(3);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect(image).toHaveAttribute("alt", /\S+/);
    await expect.poll(() => image.evaluate(el => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  }
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 });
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
