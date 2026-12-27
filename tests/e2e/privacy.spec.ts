import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

test("privacy sections and contact options work without scripts on narrow screens", async ({ page }) => {
  await page.goto("/privacy");
  const nav = page.getByRole("navigation", { name: "On this page" });
  const links = nav.getByRole("link");
  await expect(links).toHaveCount(8);
  for (const link of await links.all()) {
    const target = await link.getAttribute("href");
    await expect(page.locator(`article ${target} h2`)).toHaveCount(1);
  }
  await nav.getByRole("link", { name: "Analytics" }).press("Enter");
  await expect(page).toHaveURL(/#analytics$/);
  await expect(page.locator("#analytics h2")).toBeInViewport();
  await expect(page.locator('article a[href="mailto:info@treydmarktech.com"]')).toBeVisible();
  await expect(page.locator('article a[href="/#contact"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
