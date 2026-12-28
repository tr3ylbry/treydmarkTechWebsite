import { expect, test } from "@playwright/test";

const origin = "https://www.treydmarktech.com";

test("mobile redesign buyers can reach Luxe from pricing and FAQ and continue to contact", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const path of ["/", "/faq"]) {
    await page.goto(path);
    if (path === "/faq") await page.getByText("Can you improve or redesign my existing site?").click();
    const link = page.getByRole("link", { name: /See How Luxe Moved|Explore the Luxe Realty/ });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects\/luxe-realty-photography$/);
    await expect(page.locator("#case-contact")).toContainText("redesign or migration");
    await page.getByRole("main").getByRole("link", { name: "Start a Project" }).click();
    await expect(page.locator("#contact form")).toBeInViewport();
  }
});
const studies = [
  ["luxe-realty-photography", "Luxe Realty Photography", "A website built around two markets", "https://luxerealtyphotography.com/"],
  ["jorge-pensky-tennis-academy", "Jorge Pensky Tennis Academy", "One academy website, two languages", "https://jorgepenskytennisacademy.com/"],
  ["the-brassanovas", "The Brassanovas", "Stage energy, without a second calendar to maintain", "https://thebrassanovas.com/"],
] as const;

const entrances = [
  ["/", "See the Redesign", "Back to Home", "/"],
  ["/", "View Case Study: Luxe", "Back to Selected Work", "/#work"],
  ["/", "View Case Study: The Brassanovas", "Back to Selected Work", "/#work"],
  ["/", "See How Luxe Moved", "Back to Pricing", "/#pricing"],
  ["/services/website-redesign", "View Case Study", "Back to Website Redesign", "/services/website-redesign"],
  ["/services/inquiry-and-booking", "View Case Study", "Back to Inquiry & Booking", "/services/inquiry-and-booking"],
  ["/faq", "Explore the Luxe Realty", "Back to FAQ", "/faq#existing-website"],
  ...studies.map(([, client]) => ["/projects", "View Case Study: " + client, "All Projects", "/projects"]),
];

entrances.forEach(([path, name, label, destination], index) => {
  test(`case return: ${path} via ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: index % 2 ? 390 : 1280, height: 800 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    if (path === "/faq") await page.locator("#existing-website summary").click();
    const entry = page.getByRole("main").getByRole("link", { name });
    await page.evaluate(() => document.fonts.ready);
    await entry.evaluate(el => {
      el.scrollIntoView({ block: "center", behavior: "instant" });
      window.scrollTo({ top: Math.round(window.scrollY), behavior: "instant" });
    });
    await entry.focus();
    const y = await page.evaluate(() => window.scrollY);
    const href = await entry.getAttribute("href");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(href!);
    const top = page.getByRole("navigation", { name: "Breadcrumb" });
    const end = page.getByRole("navigation", { name: "Continue browsing" });
    for (const nav of [top, end]) {
      await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute("href", destination);
    }
    await expect(end.getByText("View All Projects")).toHaveCount(path === "/projects" ? 0 : 1);
    await (index % 2 ? end : top).getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(destination);
    await expect(entry).toBeFocused();
    await expect(entry).toBeInViewport();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(y, 0);
  });
});

test("case return: related studies keep the entry point through browser history and reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /See the Redesign/ }).click();
  const home = page.getByRole("navigation", { name: "Breadcrumb" }).getByText("Back to Home");
  await expect(home).toBeVisible();
  await page.getByRole("navigation", { name: "Other case studies" }).getByText("The Brassanovas").click();
  await expect(page).toHaveURL("/projects/the-brassanovas");
  await expect(home).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL("/projects/luxe-realty-photography");
  await expect(home).toBeVisible();
  await page.goForward();
  await expect(page).toHaveURL("/projects/the-brassanovas");
  await page.reload();
  await expect(home).toBeVisible();
  await home.click();
  await expect(page).toHaveURL("/");
  await expect(page.getByRole("link", {name:/See the Redesign/})).toBeFocused();
  await page.goto("/projects/the-brassanovas");
  await expect(page.getByRole("navigation", { name: "Breadcrumb" }).getByText("All Projects")).toBeVisible();
});

test("case return: a changed viewport refocuses the project and a new tab has no prior context", async ({ page, context }) => {
  await page.goto("/");
  const entry = page.getByRole("link", { name: "View Case Study: The Brassanovas" });
  await entry.click();
  const breadcrumb = page.getByRole("navigation", { name: "Breadcrumb" });
  await expect(breadcrumb).toContainText("Back to Selected Work");
  const fresh = await context.newPage();
  try {
    await fresh.goto(page.url());
    await expect(fresh.getByRole("navigation", { name: "Breadcrumb" })).toContainText("All Projects");
  } finally {
    await fresh.close();
  }
  await page.setViewportSize({ width: 360, height: 780 });
  await breadcrumb.getByRole("link").click();
  await expect(entry).toBeFocused();
  await expect(entry).toBeInViewport({ ratio: 1 });
  await expect.poll(() => entry.evaluate(el => el.getBoundingClientRect().top)).toBeGreaterThan(80);
});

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
    const sections = ["The challenge", "The approach", "What the site delivers"];
    if (slug === "luxe-realty-photography") sections.unshift("Homepage before and after");
    await expect(article.getByRole("heading", { level: 2 })).toHaveText(sections);
    const destination = slug === "luxe-realty-photography" ? "https://luxerealtyphotography.com/southern-arizona" : liveUrl;
    await expect(article.getByRole("link", { name: "Visit Website" })).toHaveAttribute("href", destination);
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
    const imageCount = slug === "luxe-realty-photography" ? 3 : slug === "jorge-pensky-tennis-academy" ? 4 : 2;
    await expect(article.getByRole("img")).toHaveCount(imageCount);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const back = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "All Projects" });
    await back.focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/projects$/);
  });
}

for (const width of [767, 768]) {
  test(`Luxe comparison stays stable during delayed image loading at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const pending = new Set<string>();
    let release!: () => void;
    const gate = new Promise<void>((resolve) => { release = resolve; });
    await page.route(/\/portfolio\/case-studies\/luxe-home-(before|after)-(mobile|desktop)\.webp$/, async (route) => {
      pending.add(route.request().url());
      await gate;
      await route.continue();
    });

    const comparison = page.getByRole("region", { name: "Homepage before and after" });
    const images = comparison.locator("img");
    const geometry = () => comparison.evaluate((section) =>
      [section, ...section.querySelectorAll("figure, img, figcaption")].map((element) => {
        const rect = element.getBoundingClientRect();
        return [rect.left + scrollX, rect.top + scrollY, rect.width, rect.height];
      }),
    );
    let reserved;
    try {
      await page.goto("/projects/luxe-realty-photography", { waitUntil: "domcontentloaded" });
      await expect(images).toHaveCount(2);
      for (const image of await images.all()) await image.scrollIntoViewIfNeeded();
      await expect.poll(() => pending.size).toBe(2);
      // WebKit can defer fonts.ready until the blocked images finish loading.
      await page.waitForFunction(() => document.fonts.status === "loaded");
      for (const image of await images.all()) {
        await expect(image).toHaveJSProperty("naturalWidth", 0);
        await expect(image).toBeVisible();
      }
      reserved = await geometry();
    } finally {
      release();
    }
    await images.evaluateAll((nodes) => Promise.all(nodes.map((node) => (node as HTMLImageElement).decode())));
    expect(await geometry()).toEqual(reserved);
  });
}

test("Luxe compares matched homepage captures with viewport-specific images", async ({ page }) => {
  for (const width of [320, 390, 767, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/projects/luxe-realty-photography");

    const comparison = page.getByRole("region", { name: "Homepage before and after" });
    const before = comparison.getByRole("figure", { name: "Before homepage screenshot" });
    const after = comparison.getByRole("figure", { name: "After homepage screenshot" });
    await expect(before).toContainText("Squarespace homepage");
    await expect(after).toContainText("Southern Arizona homepage");
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /luxe-home-after-desktop\.webp$/);
    const isDesktop = width >= 768;
    const variant = isDesktop ? "desktop" : "mobile";
    const boxes = [];
    for (const [era, figure] of [["before", before], ["after", after]] as const) {
      const image = figure.getByRole("img");
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute("alt", era === "before" ? /former Luxe homepage/ : /Southern Arizona homepage.*partner logos/);
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => (
        img.complete && img.currentSrc ? new URL(img.currentSrc).pathname : ""
      ))).toBe("/portfolio/case-studies/luxe-home-" + era + "-" + variant + ".webp");
      const dimensions = await image.evaluate((img: HTMLImageElement) => ({
        natural: [img.naturalWidth, img.naturalHeight],
        renderedRatio: img.clientWidth / img.clientHeight,
      }));
      expect(dimensions.natural).toEqual(isDesktop ? [1440, 900] : [390, 844]);
      expect(dimensions.renderedRatio).toBeCloseTo(dimensions.natural[0] / dimensions.natural[1], 2);
      const linkLabel = era === "before" ? "Open Before Desktop Screenshot" : "Open After Desktop Screenshot";
      const desktopLink = figure.getByRole("link", { name: linkLabel + " (opens in a new tab)" });
      await expect(desktopLink).toContainText(linkLabel);
      await expect(desktopLink).toHaveAttribute("href", "/portfolio/case-studies/luxe-home-" + era + "-desktop.webp");
      const box = await image.evaluate((img) => {
        const rect = img.getBoundingClientRect();
        return { x: rect.x + scrollX, y: rect.y + scrollY, width: rect.width, height: rect.height };
      });
      boxes.push(box);
    }
    const [oldImage, newImage] = boxes;
    expect(oldImage.width).toBeCloseTo(newImage.width, 0);
    if (isDesktop) {
      expect(oldImage.y).toBeCloseTo(newImage.y, 0);
      expect(newImage.x).toBeGreaterThan(oldImage.x + oldImage.width);
    } else {
      expect(newImage.y).toBeGreaterThan(oldImage.y + oldImage.height);
      expect(oldImage.width).toBeLessThanOrEqual(390);
      const sectionCenter = await comparison.evaluate((section) => {
        const rect = section.getBoundingClientRect();
        return rect.left + scrollX + rect.width / 2;
      });
      expect(oldImage.x + oldImage.width / 2).toBeCloseTo(sectionCenter, 0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.getByRole("link", { name: "Explore the Southern Arizona Site" }))
    .toHaveAttribute("href", "https://luxerealtyphotography.com/southern-arizona");
});

test("Jorge’s desktop design leads and the inquiry comparison stacks on narrow phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/projects/jorge-pensky-tennis-academy");
  const images = page.getByRole("article").getByRole("img");
  await expect(images.first()).toHaveAttribute("alt", /desktop homepage.*Coach Jorge/);
  const english = page.getByRole("img", { name: /^English inquiry field/ });
  const spanish = page.getByRole("img", { name: /^Spanish inquiry field/ });
  const checkLayout = async () => {
    const [en, es] = await english.or(spanish).evaluateAll((images) => images.map((image) => {
      const { x, y, width, height } = image.getBoundingClientRect();
      return { x, y, width, height };
    }));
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
