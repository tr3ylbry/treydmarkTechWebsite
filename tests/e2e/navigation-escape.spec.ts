import { expect, test, type BrowserContext, type Page } from "@playwright/test";

async function guardRequests(context: BrowserContext) {
  await context.route("**/*", (route) => {
    const request = route.request();
    if (!["GET", "HEAD"].includes(request.method())) return route.abort();
    if (request.isNavigationRequest() && request.frame().parentFrame()) {
      return route.fulfill({ contentType: "text/html", body: "<p>Preview fixture</p>" });
    }
    return route.continue();
  });
}

async function leaveFocusOnBody(page: Page) {
  // Chromium focuses clicked buttons; reproduce the unfocused WebKit path there too.
  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
  });
  await expect(page.locator("body")).toBeFocused();
}

async function expectDismissed(page: Page) {
  const toggle = page.getByRole("button", { name: /navigation menu/ });
  await expect(page.locator("#mobile-navigation-menu")).toHaveCount(0);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-style", "solid");
  // Firefox may keep pointer modality after Escape. Check the rendered ring itself.
  await expect(toggle).toHaveCSS("outline-width", "2px");
  await expect(toggle).toHaveCSS("outline-offset", "4px");
  await expect(toggle).toHaveCSS("outline-color", "rgba(230, 184, 162, 0.5)");
}

test.beforeEach(async ({ context }) => guardRequests(context));

test("Escape already handled by an inquiry dropdown keeps its own focus", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: /navigation menu/ });
  await toggle.click();
  const dropdown = page.getByRole("combobox", { name: "Service Interested In" });
  await dropdown.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("listbox")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("listbox")).toHaveCount(0);
  await expect(dropdown).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await leaveFocusOnBody(page);
  await page.keyboard.press("Escape");
  await expectDismissed(page);
});

for (const path of ["/", "/projects"]) {
  test(`${path}: an active portfolio preview consumes Escape before navigation`, async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 812 });
    await page.goto(path);
    const toggle = page.getByRole("button", { name: /navigation menu/ });
    await toggle.click();
    const preview = page.locator("[data-live-preview]").first();
    const activate = preview.getByRole("button", { name: /Explore Live Preview/ });
    await activate.click();
    await expect(preview).toHaveAttribute("data-active", "true");
    await page.keyboard.press("Escape");
    await expect(preview).toHaveAttribute("data-active", "false");
    await expect(activate).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expectDismissed(page);
  });

  test(`${path}: Escape restores focus without scrolling the page`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
    const toggle = page.getByRole("button", { name: /navigation menu/ });
    await toggle.click();
    await leaveFocusOnBody(page);
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBeGreaterThan(0);
    await page.keyboard.press("Escape");
    await expectDismissed(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
  });

  test(`${path}: pointer-opened BODY-focus menu dismisses on Escape`, async ({ page, browserName }, info) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    const toggle = page.getByRole("button", { name: /navigation menu/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#mobile-navigation-menu")).toBeVisible();
    // Assert the original natural WebKit failure condition before any focus manipulation.
    if (browserName === "webkit") await expect(page.locator("body")).toBeFocused();
    else await leaveFocusOnBody(page);
    await page.screenshot({ animations: "disabled", path: info.outputPath("pointer-open.png") });
    await page.keyboard.press("Escape");
    await expectDismissed(page);
    await page.screenshot({ animations: "disabled", path: info.outputPath("escape-focus.png") });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expectDismissed(page);
  });

  test(`${path}: Enter, Space, Tab and Shift+Tab preserve disclosure navigation`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    const toggle = page.getByRole("button", { name: /navigation menu/ });
    const menu = page.locator("#mobile-navigation-menu");
    // macOS WebKit requires Option-Tab to include links in sequential navigation.
    const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
    const backTab = tab === "Alt+Tab" ? "Alt+Shift+Tab" : "Shift+Tab";
    for (const key of ["Enter", "Space"]) {
      await toggle.focus();
      await page.keyboard.press(key);
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      const links = await menu.getByRole("link").all();
      for (const link of links) {
        await page.keyboard.press(tab);
        if (await menu.evaluate((element) => element === document.activeElement)) await page.keyboard.press(tab);
        await expect(link).toBeFocused();
      }
      await page.keyboard.press(tab);
      expect(await menu.evaluate((element) => element.contains(document.activeElement))).toBe(false);
      await page.keyboard.press(backTab);
      await expect(links.at(-1)!).toBeFocused();
      for (const link of links.slice(0, -1).reverse()) {
        await page.keyboard.press(backTab);
        await expect(link).toBeFocused();
      }
      await page.keyboard.press("Escape");
      await expectDismissed(page);
    }
  });

  test(`${path}: repeated rapid pointer/Escape cycles clean up without closed-menu focus jumps`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(path);
    const toggle = page.getByRole("button", { name: /navigation menu/ });
    for (let cycle = 0; cycle < 5; cycle++) {
      await toggle.click();
      // No delay between the pointer opening and Escape.
      await page.keyboard.press("Escape");
      await expectDismissed(page);
    }
    const brand = page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link").first();
    await brand.focus();
    await page.keyboard.press("Escape");
    await expect(brand).toBeFocused();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator("#mobile-navigation-menu")).toHaveCount(0);
    await toggle.click();
    await toggle.click();
    await brand.focus();
    await page.keyboard.press("Escape");
    await expect(brand).toBeFocused();
  });

  test(`${path}: every pointer-activated menu link closes and reaches its destination`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    // Run the self-link last: its URL already matches before WebKit finishes navigating.
    for (const [label, href] of [
      ["About", "/#about"], ["Services", "/#services"],
      ["Process", "/#process"], ["Pricing", "/#pricing"], ["Contact", "/#contact"],
      ["Start a Project", "/#contact"], ["Work", "/projects"],
    ]) {
      await page.goto(path);
      const toggle = page.getByRole("button", { name: /navigation menu/ });
      await toggle.click();
      await page.locator("#mobile-navigation-menu").getByRole("link", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new URL(href, page.url()).href);
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("#mobile-navigation-menu")).toHaveCount(0);
    }
  });

  test(`${path}: touch-opened BODY-focus menu dismisses and reopens`, async ({ browser, baseURL, browserName }) => {
    const context = await browser.newContext({
      baseURL, viewport: { width: 375, height: 812 }, hasTouch: true,
      isMobile: browserName !== "firefox", serviceWorkers: "block", reducedMotion: "reduce",
    });
    try {
      await guardRequests(context);
      const page = await context.newPage();
      await page.goto(path);
      const toggle = page.getByRole("button", { name: /navigation menu/ });
      for (let cycle = 0; cycle < 2; cycle++) {
        await toggle.tap();
        await expect(toggle).toHaveAttribute("aria-expanded", "true");
        await leaveFocusOnBody(page);
        await page.keyboard.press("Escape");
        await expectDismissed(page);
      }
    } finally {
      await context.close();
    }
  });

  for (const width of [320, 375, 639, 640, 768, 1024, 1440]) {
    test(`${path}: ${width}px navigation layout and Escape`, async ({ page }, info) => {
      await page.setViewportSize({ width, height: 812 });
      await page.goto(path);
      const nav = page.getByRole("navigation", { name: "Primary navigation" });
      const toggle = nav.getByRole("button", { name: /navigation menu/ });
      if (width < 1024) {
        await toggle.click();
        const menu = page.locator("#mobile-navigation-menu");
        const bounds = (await menu.boundingBox())!;
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x + bounds.width).toBeLessThanOrEqual(width);
        expect(bounds.y + bounds.height).toBeLessThanOrEqual(812);
        await expect(menu.getByRole("link", { name: "Contact", exact: true })).toBeInViewport({ ratio: 1 });
        await expect(menu.getByRole("link", { name: "Start a Project" })).toBeInViewport({ ratio: 1 });
        await page.screenshot({ animations: "disabled", path: info.outputPath("expanded.png") });
        await leaveFocusOnBody(page);
        await page.keyboard.press("Escape");
        await expectDismissed(page);
      } else {
        await expect(toggle).toBeHidden();
        await expect(nav.getByRole("link", { name: "Work", exact: true })).toBeVisible();
        await expect(nav.getByRole("link", { name: "Start a Project" })).toBeVisible();
        const brand = nav.getByRole("link").first();
        await brand.focus();
        await page.keyboard.press("Escape");
        await expect(brand).toBeFocused();
        await page.screenshot({ animations: "disabled", path: info.outputPath("desktop.png") });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    });
  }

  test(`${path}: 340x234 internal scrolling retains Contact, CTA and BODY-focus Escape`, async ({ page }, info) => {
    await page.setViewportSize({ width: 340, height: 234 });
    await page.goto(path);
    const toggle = page.getByRole("button", { name: /navigation menu/ });
    await toggle.click();
    const menu = page.locator("#mobile-navigation-menu");
    const bounds = (await menu.boundingBox())!;
    expect(bounds.y + bounds.height).toBeLessThanOrEqual(234);
    expect(await menu.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
    await menu.hover();
    await page.mouse.wheel(0, 600);
    await expect.poll(() => menu.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
    await expect(menu.getByRole("link", { name: "Contact", exact: true })).toBeInViewport({ ratio: 1 });
    await expect(menu.getByRole("link", { name: "Start a Project" })).toBeInViewport({ ratio: 1 });
    await page.screenshot({ animations: "disabled", path: info.outputPath("short-expanded.png") });
    await leaveFocusOnBody(page);
    await page.keyboard.press("Escape");
    await expectDismissed(page);
    await page.screenshot({ animations: "disabled", path: info.outputPath("short-focus.png") });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
