import { expect, test } from "@playwright/test";

test("keeps approved care names, rates, and public terms consistent", async ({ page }) => {
  const billing = "Your first month of website care is complimentary. After that, your selected care plan begins with a three-month paid commitment, with the option to pay monthly or upfront. Your plan then continues month-to-month.";
  const seo = "All website builds include foundational SEO. Growth Care and Development Partnership include ongoing SEO improvements tailored to your website's needs and business goals. Search engine rankings are not guaranteed.";

  await page.goto("/#pricing");
  const pricing = page.locator("#pricing");
  await expect(pricing.getByText(billing, { exact: true })).toBeVisible();
  for (const [name, price] of [
    ["Essential Care", "$99/mo"],
    ["Growth Care", "$299/mo"],
    ["Development Partnership", "$750/mo"],
  ]) {
    const plan = pricing.locator("article").filter({
      has: page.getByRole("heading", { name, exact: true }),
    });
    await expect(plan.getByText(`Starting at ${price}`, { exact: true })).toBeVisible();
  }
  await expect(pricing).not.toContainText(/uptime monitoring|site backups/i);

  await page.goto("/faq");
  const care = page.locator("#care-billing");
  await care.locator("summary").click();
  await expect(care.getByText(billing, { exact: true })).toBeVisible();
  await expect(care).toContainText("The complimentary month covers your full selected plan.");
  await expect(care).not.toContainText(/first of|mid-month|prorat/i);

  const search = page.locator("#search-foundations");
  await search.locator("summary").click();
  await expect(search.getByText(seo, { exact: true })).toBeVisible();
  await expect(page.locator("#post-launch-defects")).toContainText("For 30 days after launch");
  await expect(page.locator("#cancel-care")).toContainText("30 days’ written notice");
});

test("renders discoverable FAQ metadata and readable content without JavaScript", async ({
  browser,
  baseURL,
  request,
}) => {
  const response = await request.get("/faq");
  expect(response.ok()).toBe(true);
  const html = await response.text();
  expect(html).toMatch(/<link rel="canonical" href="https:\/\/www\.treydmarktech\.com\/faq"/);
  expect(html).toContain("Your website is yours.");

  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/faq");
    await expect(page).toHaveTitle("Frequently Asked Questions | Treydmark Tech");
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", "https://www.treydmarktech.com/faq");
    await expect(page.locator('meta[name="description"]')).not.toHaveAttribute("content", "");
    await expect(page.getByRole("navigation", { name: "FAQ topics" }).getByRole("link")).toHaveCount(5);
    await expect(page.locator("main details")).toHaveCount(18);
    await page.locator("#website-ownership summary").click();
    await expect(page.locator("#website-ownership p")).toBeVisible();
  } finally {
    await context.close();
  }
});

test("opens and closes disclosures from the keyboard while retaining focus", async ({ page }) => {
  await page.goto("/faq");
  const first = page.locator("#who-we-work-with");
  const second = page.locator("#process-and-timeline");
  const label = first.locator("summary");
  await expect(first.locator("p")).toBeHidden();

  await label.focus();
  await page.keyboard.press("Enter");
  await expect(first.locator("p")).toBeVisible();
  await expect(label).toBeFocused();

  await page.keyboard.press("Space");
  await expect(first.locator("p")).toBeHidden();
  await expect(label).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(second.locator("summary")).toBeFocused();
  await page.keyboard.press("Space");
  await expect(second.locator("p").first()).toBeVisible();

  await label.click();
  await expect(first.locator("p")).toBeVisible();
  await expect(second.locator("p").first()).toBeVisible();
});

test("topic links clear the fixed header and expanded answers fit across widths", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/faq");
  await page.getByRole("navigation", { name: "FAQ topics" })
    .getByRole("link", { name: "Ongoing Website Care" }).click();
  await expect(page).toHaveURL(/#ongoing-website-care$/);
  await expect.poll(() => page.locator("#ongoing-website-care").evaluate((section) =>
    section.getBoundingClientRect().top - (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0),
  )).toBeGreaterThanOrEqual(0);

  await page.locator("main details").evaluateAll((items) => {
    for (const item of items) (item as HTMLDetailsElement).open = true;
  });
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 850 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(1);
  }
});

test("connects pricing and footer visitors to the FAQ and the project inquiry", async ({ page, request }) => {
  await page.goto("/#pricing");
  const pricing = page.locator("#pricing");
  const guide = pricing.getByRole("link", { name: "Download the Service & Pricing Guide (PDF)" });
  await expect(guide).toHaveAttribute("download", "");
  const pdf = await request.get((await guide.getAttribute("href"))!);
  expect(pdf.ok()).toBe(true);
  expect(pdf.headers()["content-type"]).toMatch(/^application\/pdf/);
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");

  await pricing.getByRole("link", { name: "Read the FAQ" }).click();
  await expect(page).toHaveURL(/\/faq$/);
  await expect(page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "FAQ", exact: true })).toHaveCount(0);
  await page.getByRole("main").getByRole("link", { name: "Start a Project" }).click();
  await expect(page).toHaveURL(/\/#contact$/);
  await expect(page.locator("#contact form").getByRole("button", { name: "Send Inquiry" })).toBeVisible();

  await page.goto("/projects");
  await page.getByRole("navigation", { name: "Footer navigation" }).getByRole("link", { name: "FAQ", exact: true }).click();
  await expect(page).toHaveURL(/\/faq$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Frequently Asked Questions");
});
