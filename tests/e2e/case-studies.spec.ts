import { expect, test } from "@playwright/test";

const origin = "https://www.treydmarktech.com";
const studies = [
  ["luxe-realty-photography", "Luxe Realty Photography", "A website built around two markets", "https://luxerealtyphotography.com/"],
  ["jorge-pensky-tennis-academy", "Jorge Pensky Tennis Academy", "One academy website, two languages", "https://jorgepenskytennisacademy.com/"],
  ["the-brassanovas", "The Brassanovas", "Stage energy, without a second calendar to maintain", "https://thebrassanovas.com/"],
] as const;

test.beforeEach(async ({ page }) => {
  await page.route(/https:\/\/(?:www\.)?(?:luxerealtyphotography|sellwithcaseyjames|jorgepenskytennisacademy|thebrassanovas|heartofthematterschoolofmusic|hondoshandyman)\.com\/.*/, (route) =>
    route.fulfill({ contentType: "text/html", body: "<html><body>Preview fixture</body></html>" }),
  );
});

test("home preserves two previews and Projects lists the three studies in the approved order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const work = page.locator("#work");
  await expect(work).toContainText("Explore selected projects and the design, development, and business solutions behind them.");
  await expect(work.locator("[data-live-preview]")).toHaveCount(2);
  await expect(work.getByRole("link", { name: /View Case Study:/ })).toHaveCount(2);
  await expect(work.getByRole("link", { name: /View Case Study: Luxe/ })).toHaveAttribute("href", "/projects/luxe-realty-photography");
  await expect(work.getByRole("link", { name: /View Case Study: The Brassanovas/ })).toHaveAttribute("href", "/projects/the-brassanovas");
  await work.getByRole("link", { name: "View All Projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  const index = page.getByRole("main");
  const caseLinks = index.getByRole("link", { name: /View Case Study:/ });
  await expect(caseLinks).toHaveCount(3);
  await expect(index.locator("[data-live-preview]")).toHaveCount(6);

  for (const [index, [slug, client, , liveUrl]] of studies.entries()) {
    const link = caseLinks.nth(index);
    await expect(link).toHaveAccessibleName(`View Case Study: ${client}`);
    await expect(link).toHaveAttribute("href", `/projects/${slug}`);
    const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: client, exact: true }) });
    await expect(card.getByRole("link", { name: "Visit Website" })).toHaveAttribute("href", liveUrl);
  }
  for (const client of ["Hondo’s Handyman", "Sell With Casey James", "Heart of the Matter School of Music"]) {
    const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: client, exact: true }) });
    await expect(card.getByRole("link", { name: /View Case Study/ })).toHaveCount(0);
    await expect(card.getByRole("link", { name: "View Live Site" }).filter({ visible: true }).last()).toBeVisible();
  }
});

for (const [slug, client, headline, liveUrl] of studies) {
  const path = `/projects/${slug}`;

  test(`${client} is rendered with independent metadata, images and project links`, async ({ page, request }) => {
    const response = await request.get(path);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(headline);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(headline);
    await expect(page).toHaveTitle(`${client} Case Study | Treydmark Tech`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", origin + path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", origin + path);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/portfolio\/case-studies\/.+\.webp$/);

    const article = page.getByRole("article");
    await expect(article.getByRole("heading", { level: 2 })).toHaveText(["The challenge", "The approach", "What the site delivers"]);
    await expect(article.getByRole("link", { name: "Visit Website" })).toHaveAttribute("href", liveUrl);
    await expect(article.getByRole("link", { name: "Visit Website" })).toHaveAttribute("target", "_blank");
    await expect(page.getByRole("navigation", { name: "Other case studies" }).getByRole("link")).toHaveCount(2);
    await expect(page.getByRole("main").getByRole("link", { name: "Start a Project" })).toHaveAttribute("href", "/#contact");

    for (const img of await article.getByRole("img").all()) {
      await expect(img).toHaveAttribute("alt", /.+/);
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
      expect(await img.evaluate((image: HTMLImageElement) =>
        Math.abs(image.width / image.height - Number(image.getAttribute("width")) / Number(image.getAttribute("height"))),
      )).toBeLessThan(0.035);
    }
    await expect(article.getByRole("img")).toHaveCount(slug === "jorge-pensky-tennis-academy" ? 4 : 2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const back = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "All projects" });
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects$/);
  });
}

test("Jorge’s desktop design leads and the inquiry comparison stacks on narrow phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/projects/jorge-pensky-tennis-academy");
  const images = page.getByRole("article").getByRole("img");
  await expect(images.first()).toHaveAttribute("alt", /desktop homepage.*Coach Jorge/);
  const english = page.getByRole("img", { name: /^English inquiry field/ });
  const spanish = page.getByRole("img", { name: /^Spanish inquiry field/ });
  const checkLayout = async () => {
    const en = await english.boundingBox();
    const es = await spanish.boundingBox();
    if (!en || !es) throw new Error("Missing inquiry comparison images");
    return { en, es };
  };
  const narrow = await checkLayout();
  expect(narrow.en.width).toBeGreaterThanOrEqual(260);
  expect(narrow.es.y).toBeGreaterThan(narrow.en.y + narrow.en.height);

  await page.setViewportSize({ width: 1024, height: 860 });
  const wide = await checkLayout();
  expect(wide.en.y).toBeCloseTo(wide.es.y);
  expect(wide.es.x).toBeGreaterThan(wide.en.x + wide.en.width);
});

test("keyboard opens a case study and its inquiry CTA reaches the main contact section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projects");
  const link = page.getByRole("link", { name: "View Case Study: Jorge Pensky Tennis Academy" });
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/projects\/jorge-pensky-tennis-academy$/);
  const cta = page.getByRole("main").getByRole("link", { name: "Start a Project" });
  await cta.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact").getByRole("heading", { level: 2 })).toBeInViewport();
});

test("only case-study routes appear in the sitemap and unsupported slugs return 404", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const urls = [...(await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  expect(urls.filter((url) => url.startsWith(origin + "/projects/"))).toEqual(studies.map(([slug]) => `${origin}/projects/${slug}`));

  for (const slug of ["hondos-handyman", "not-a-project", "constructor"]) {
    const response = await request.get(`/projects/${slug}`);
    expect(response.status()).toBe(404);
    expect(await response.text()).not.toMatch(/<link\b[^>]*rel="canonical"/);
  }
});
