import { expect, test } from "@playwright/test";

for (const path of ["/", "/projects"]) {
  test(`${path}: icon metadata is consistent and every declared icon resolves`, async ({ page, request }) => {
    await page.route("**/*", route => {
      const r = route.request();
      if (!["GET", "HEAD"].includes(r.method())) return route.abort();
      if (r.isNavigationRequest() && r.frame().parentFrame()) return route.fulfill({ contentType: "text/html", body: "<p>Preview fixture</p>" });
      return route.continue();
    });
    await page.goto(path);
    await expect(page).toHaveTitle(path === "/projects" ? "Projects | Treydmark Tech" : "Treydmark Tech | Modern Websites, Branding & SEO");
    const icons = await page.locator('head link[rel="icon"]').evaluateAll(links => links.map(link => ({
      href: link.getAttribute("href"), sizes: link.getAttribute("sizes"), type: link.getAttribute("type"),
    })));
    expect(icons).toEqual([
      { href: "/favicon.ico?v=2", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { href: "/favicon-32x32.png?v=2", sizes: "32x32", type: "image/png" },
      { href: "/favicon-16x16.png?v=2", sizes: "16x16", type: "image/png" },
      { href: "/favicon-v2.svg", sizes: "any", type: "image/svg+xml" },
    ]);
    await expect(page.locator('head link[rel="shortcut icon"]')).toHaveCount(0);
    await expect(page.locator('head link[rel="mask-icon"]')).toHaveAttribute("href", "/safari-pinned-tab.svg");
    await expect(page.locator('head link[rel="mask-icon"]')).toHaveAttribute("color", "#e8bca6");
    await expect(page.locator('head link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png?v=2");
    for (const icon of await page.locator('head link[rel*="icon"]').evaluateAll(links => links.map(link => link.getAttribute("href")!))) {
      const response = await request.get(icon);
      expect(response.status()).toBe(200);
      expect(response.headers()["content-type"]).toMatch(/image\/(?:png|svg\+xml|vnd\.microsoft\.icon|x-icon)/);
    }
  });
}
