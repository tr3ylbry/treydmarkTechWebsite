import { expect, test, type Page } from "@playwright/test";
import { studioOrigin, measurementId } from "../../src/lib/analytics";

test.skip(!process.env.STUDIO_COMPILED_TEST, "Needs the isolated, opted-in production build");

test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: "wait" });
});

async function offline(page: Page, baseURL: string) {
  expect(new URL(baseURL).hostname).toBe("localhost");
  const scripts: string[] = [];
  // The browser sees the canonical hostname. Only loopback GETs may leave the test.
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.hostname === "www.googletagmanager.com") {
      scripts.push(url.href);
      return route.fulfill({ contentType: "application/javascript", body: "// Offline tag" });
    }
    if (url.origin !== studioOrigin || request.method() !== "GET") {
      return route.fulfill({ status: 403, body: "" });
    }
    const response = await route.fetch({ url: baseURL + url.pathname + url.search, maxRedirects: 0 });
    return route.fulfill({ response });
  });
  return scripts;
}

async function commands(page: Page) {
  return page.evaluate(() => JSON.stringify((window as Window & {dataLayer?: unknown[]}).dataLayer ?? []));
}

test("production loader waits for permission; withdrawal deletes only GA cookies and stops clicks", async ({ page, baseURL }) => {
  const scripts = await offline(page, baseURL!);
  await page.goto(studioOrigin + "/?email=private@example.test#private");
  const decline = page.getByRole("button", { name: "Decline" });
  const change = page.getByRole("button", { name: /Change preference/ });
  await expect(decline).toBeVisible();
  expect(scripts).toEqual([]);
  await decline.press("Enter");
  await expect(change).toBeFocused();
  await page.reload();
  await expect(change).toContainText("off");
  expect(scripts).toEqual([]);
  await change.press("Enter");
  await expect(decline).toBeFocused();
  await page.getByRole("button", { name: "Allow", exact: true }).press("Enter");
  await expect.poll(() => scripts).toEqual(["https://www.googletagmanager.com/gtag/js?id=" + measurementId]);
  const queue = await page.evaluate(() =>
    (window as Window & {dataLayer?: IArguments[]}).dataLayer?.map(item => Array.from(item))
  );
  expect(queue?.slice(0, 3).map(item => item[0])).toEqual(["consent", "set", "js"]);
  expect(queue?.[1][1]).toMatchObject({
    page_location: studioOrigin + "/", page_referrer: "", send_page_view: false,
    cookie_domain: "none", allow_google_signals: false, allow_ad_personalization_signals: false,
  });
  await page.context().addCookies([
    { name: "_ga", value: "old", domain: ".treydmarktech.com", path: "/" },
    { name: "_ga_" + measurementId.slice(2), value: "old", domain: ".treydmarktech.com", path: "/" },
  ]);
  await page.evaluate(() => {
    document.cookie = "_ga=synthetic; Path=/";
    document.cookie = "unrelated=test; Path=/";
    for (const href of ["mailto:test@example.test", "tel:+12025550100", "/documents/treydmark-tech-service-pricing-guide.pdf"]) {
      const link = document.createElement("a");
      link.href = href;
      link.onclick = event => event.preventDefault();
      document.body.append(link);
      link.click();
      link.remove();
    }
  });
  const events = await commands(page);
  for (const name of ["page_view", "pricing_guide_click", "email_click", "phone_click"]) {
    expect(events.split(JSON.stringify(name))).toHaveLength(2);
  }
  expect(events).not.toMatch(/private|example\.test|2025550100|generate_lead/);
  await change.click();
  await decline.click();
  await expect(change).toContainText("off");
  const stopped = await commands(page);
  await page.locator('main a[href="#intro-call"]').click();
  expect(await commands(page)).toEqual(stopped);
  expect(await page.evaluate(() => document.cookie)).toBe("unrelated=test");
});

for (const path of ["/services/website-redesign", "/services/inquiry-and-booking"]) {
  test(path + " counts only consented service interest, never a lead", async ({ page, baseURL }) => {
    const scripts = await offline(page, baseURL!);
    await page.setViewportSize({ width: 390, height: 750 });
    await page.goto(studioOrigin + path + "?private=test#sensitive");
    const decline = page.getByRole("button", { name: "Decline" });
    await expect(decline).toBeVisible();
    const actions = page.locator("[data-service-actions]");
    await expect.poll(() => actions.evaluate(el => el.getBoundingClientRect().bottom <=
      document.querySelector(".studio-notice")!.getBoundingClientRect().top)).toBe(true);
    await decline.click();
    await page.getByRole("button", { name: /Change preference/ }).click();
    expect(scripts).toEqual([]);
    expect(await commands(page)).toBe("[]");
    await page.getByRole("button", { name: "Allow", exact: true }).click();
    await expect.poll(() => scripts.length).toBe(1);
    const destination = path.endsWith("redesign") ? "#contact" : "#intro-call";
    await actions.locator('a[href="/' + destination + '"]').click();
    await expect(page).toHaveURL(studioOrigin + "/" + destination);
    const events = () => page.evaluate(() =>
      (window as Window & { dataLayer?: IArguments[] }).dataLayer?.filter(c => c[0] === "event")
        .map(c => [c[1], c[2].page_location]));
    const expected = [
      ["page_view", studioOrigin + path],
      ["inquiry_cta_click", studioOrigin + path],
      ["page_view", studioOrigin + "/"],
    ];
    await expect.poll(events).toEqual(expected);
    expect(await commands(page)).not.toMatch(/private|sensitive|generate_lead/);
    await page.getByRole("button", { name: /Change preference/ }).click();
    await decline.click();
    await page.goBack();
    await expect(page.getByRole("button", { name: /Change preference/ })).toContainText("off");
    expect(await events()).toEqual(expected);
  });
}

test("service pages respect Global Privacy Control even after a saved grant", async ({ page, baseURL }) => {
  const scripts = await offline(page, baseURL!);
  await page.addInitScript(() => {
    localStorage.setItem("studio.analytics.v1", "yes");
    Object.defineProperty(navigator, "globalPrivacyControl", { value: true });
  });
  for (const slug of ["website-redesign", "inquiry-and-booking"]) {
    await page.goto(studioOrigin + "/services/" + slug);
    await page.locator('[data-service-actions] a[href="/#contact"]').click();
    await expect(page).toHaveURL(studioOrigin + "/#contact");
    expect(await commands(page)).toBe("[]");
    expect(scripts).toEqual([]);
  }
});

test("the policy stays outside measurement even after opt-in", async ({ page, baseURL }) => {
  const scripts = await offline(page, baseURL!);
  await page.goto(studioOrigin);
  const inquiryLink = page.locator('form a[href="/privacy"]');
  await expect(inquiryLink).toHaveAttribute("target", "_blank");
  await page.getByRole("button", { name: "Allow", exact: true }).click();
  await expect.poll(() => scripts.length).toBe(1);
  await page.locator('footer a[href="/privacy"]').click();
  await expect(page).toHaveURL(studioOrigin + "/privacy");
  await expect(page.getByRole("heading", { name: "Website Privacy Policy" })).toBeVisible();
  await expect(page.locator(".studio-notice")).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Change preference/ })).toHaveCount(0);
  expect(await commands(page)).toBe("[]");
  expect(scripts).toHaveLength(1);
});

test("a failed withdrawal write cannot leave a readable opt-in", async ({ page, baseURL }) => {
  await offline(page, baseURL!);
  await page.goto(studioOrigin);
  await page.getByRole("button", { name: "Allow", exact: true }).click();
  await page.getByRole("button", { name: /Change preference/ }).click();
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("Quota"); }; });
  await page.getByRole("button", { name: "Decline" }).click();
  await expect(page.getByText(/couldn’t save/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "Decline" })).toBeVisible();
  expect(await commands(page)).toBe("[]");
});

test("narrow screens preserve both hero actions, keyboard access and disclosure dismissal", async ({page, baseURL}) => {
  await offline(page, baseURL!);
  await page.goto(studioOrigin);
  const bar = page.getByRole("complementary", { name: "Analytics cookies" });
  await expect(bar).toBeVisible();
  await expect(bar.locator("p").first()).toHaveText("Allow analytics cookies? Privacy details");
  for (const [width,height] of [[320,568],[390,844],[768,1024],[1366,768],[1440,960]]) {
    await page.setViewportSize({width,height});
    await expect.poll(() => page.evaluate(() => {
      const actions = document.querySelectorAll('main a[href="#work"], main a[href="#intro-call"]');
      const bar = document.querySelector('.studio-notice')!;
      return actions.length === 2 && [...actions].every(link =>
        link.getBoundingClientRect().bottom <= bar.getBoundingClientRect().top) &&
        bar.scrollWidth <= bar.clientWidth;
    })).toBe(true);
  }
  await expect(bar).toBeInViewport();
  for (const width of [1440, 390]) {
    await page.setViewportSize({width, height: 844});
    const details = page.getByRole("button", {name:"Privacy details"});
    await details.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(page.getByRole("dialog").getByRole("link", { name: /Privacy Policy/ })).toHaveAttribute("href", "/privacy");
    await page.keyboard.press("Escape");
    await expect(details).toBeFocused();
    await page.keyboard.press("Tab");
    const decline = page.getByRole("button", { name: "Decline" });
    await expect(decline).toBeFocused();
    await expect(decline).toBeInViewport();
    await page.keyboard.press("Tab");
    const allow = page.getByRole("button", { name: "Allow", exact: true });
    await expect(allow).toBeFocused();
    await expect(allow).toBeInViewport();
    await page.keyboard.press("Shift+Tab");
    await expect(decline).toBeFocused();
  }
  await page.setViewportSize({width: 375, height: 600});
  await page.goto(studioOrigin + "/projects/luxe-realty-photography");
  await expect(bar).toBeVisible();
  await expect(bar.locator("p").first()).toHaveText("Allow analytics cookies? Privacy details");
  await expect.poll(() => page.evaluate(() =>
    document.querySelector('main article a[target="_blank"]')!.getBoundingClientRect().bottom <=
    document.querySelector('.studio-notice')!.getBoundingClientRect().top)).toBe(true);
});
