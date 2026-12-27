import { test, expect } from "@playwright/test";
import { createInquiryHandler } from "../../src/lib/inquiry/handler";

test.beforeEach(async ({ page, baseURL }) => {
  await page.route("**/*", route => new URL(route.request().url()).origin === new URL(baseURL!).origin
    ? route.continue() : route.fulfill({contentType:"text/html",body:"Offline preview"}));
});

test("switching preserves the full draft; an intro is a request, not a booking", async ({ page, baseURL }) => {
  let attempts = 0, leads = 0;
  const handle = createInquiryHandler({
    origins: [new URL(baseURL!).origin],
    configuration: () => ({configured:true, from:"studio@example.test", to:"owner@example.test"}),
    send: async () => ++attempts === 1 ? { error: {} } : { data: { id: "mock" } },
    onAcceptedInquiry() { leads++; },
  });
  await page.route("**/api/inquiry", async route => {
    const req = route.request();
    const payload = req.postDataJSON();
    expect(Object.keys(payload).sort()).toEqual(["companyWebsite","email","kind","message","name"]);
    const result = await handle(new Request(req.url(), {method:"POST",headers:req.headers(),body:req.postData()}));
    await route.fulfill({status:result.status,json:await result.json()});
  });
  await page.goto("/#contact");
  await page.getByLabel("Project Details").fill("A draft for the longer form");
  const toggle = page.getByRole("button",{name:"15-Minute Intro Call",exact:true});
  await toggle.press("Space");
  await expect(toggle).toHaveAttribute("aria-pressed","true");
  const form = page.locator("#contact form");
  await expect(form.locator("[aria-invalid=true]")).toHaveCount(0);
  const submit = form.getByRole("button",{name:"Request a 15-Minute Call",exact:true});
  await submit.click();
  await expect(form.locator("#name")).toBeFocused();
  await form.locator("#name").fill("Test Visitor");
  await form.locator("#email").fill("invalid");
  await form.locator("#email").press("Tab");
  await expect(form.locator("#email")).toHaveAttribute("aria-invalid","true");
  await form.locator("#email").fill("visitor@example.test");
  await expect(form.locator("[aria-invalid=true]")).toHaveCount(0);
  await submit.click();
  await expect(form.getByRole("alert")).toBeFocused();
  await expect(form.getByRole("link", {name:"info@treydmarktech.com"})).toHaveAttribute("href","mailto:info@treydmarktech.com");
  await expect(form.locator("#email")).toHaveValue("visitor@example.test");
  await submit.click();
  await expect(form.getByRole("status")).toContainText("No appointment has been booked");
  await expect(form.locator('a[href^="mailto:"]')).toHaveCount(0);
  expect(leads).toBe(1);
  expect(attempts).toBe(2);
  await expect(form.locator("#email")).toHaveValue("");
  await page.getByRole("button", {name:"Project Inquiry",exact:true}).click();
  await expect(page.locator("#message")).toHaveValue("A draft for the longer form");
});

test("the hero opens the short form; header and footer restore a saved project", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.getByRole("link", { name: "Request a 15-Minute Call", exact: true });
  const project = page.locator("header").getByRole("link", { name: "Start a Project" });
  const topic = page.locator("#topic");
  const details = page.locator("#message");
  await details.fill("Draft for the full form");
  await hero.press("Enter");
  await expect(page).toHaveURL(/\/#intro-call$/);
  await expect(topic).toBeInViewport();
  await topic.fill("Which platform?");
  await project.click();
  await expect(details).toHaveValue("Draft for the full form");
  await expect(details).toBeVisible();
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(page.locator("#contact")).not.toBeInViewport();
  await project.click();
  await expect(page.locator("#contact form")).toBeInViewport();
  await hero.click();
  await expect(topic).toBeVisible();
  await expect(topic).toHaveValue("Which platform?");
  await page.getByRole("navigation", { name: "Footer navigation" }).getByRole("link", { name: "Contact" }).click();
  await expect(details).toBeVisible();
  await expect(details).toHaveValue("Draft for the full form");
  await page.goBack();
  await expect(topic).toBeVisible();
  await expect(topic).toHaveValue("Which platform?");
});

for (const slug of ["website-redesign", "inquiry-and-booking"]) {
  test(slug + " shows real work and distinguishes a call from a full brief", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const main = page.getByRole("main");
    const calls = main.locator('a[href="/#intro-call"]');
    await page.goto("/services/" + slug);
    const card = "/portfolio/" + slug + "-share.jpg";
    for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
      await expect(page.locator(selector)).toHaveAttribute("content", "https://www.treydmarktech.com" + card);
    }
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /desktop and mobile/);
    const size = await page.evaluate(async path => {
      const image = new Image();
      image.src = path;
      await image.decode();
      return [image.naturalWidth, image.naturalHeight];
    }, card);
    expect(size).toEqual([1200, 630]);
    await expect(calls).toHaveCount(2);
    const study = main.locator('a[href^="/projects/"]');
    const redesign = slug === "website-redesign";
    await expect(study).toHaveAttribute("href", redesign ? "/projects/luxe-realty-photography" : "/projects/jorge-pensky-tennis-academy");
    await expect(study.locator("img")).toHaveCount(redesign ? 2 : 3);
    await study.scrollIntoViewIfNeeded();
    await expect.poll(() => study.locator("img").evaluateAll(images =>
      images.every(image => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0),
    )).toBe(true);
    if (redesign) {
      await expect(main.getByText("Starting at $1,000", { exact: true })).toBeVisible();
      await expect(main.getByText("Starting at $3,000", { exact: true })).toBeVisible();
    }
    await calls.last().click();
    await expect(page.locator("#topic")).toBeInViewport();
    await expect(page.getByRole("button", { name: "15-Minute Intro Call" })).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.locator("#topic")).toBeVisible();
    await page.goto("/services/" + slug);
    await main.getByRole("link", { name: "Send Project Details" }).click();
    await expect(page.locator("#message")).toBeVisible();
    await expect(page.locator("#topic")).toBeHidden();
  });
}

for (const width of [320,390,768,1024,1440]) {
  test("service discovery, metadata and reflow at " + width, async ({page},info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page).toHaveTitle(/Tucson Web Design/);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("#services a[href^='/services/']")).toHaveCount(2);
    await expect(page.getByAltText("Luxe Realty Photography’s redesigned homepage")).toBeVisible();
    await expect(page.getByRole("link", { name: "Request a 15-Minute Call" })).toHaveAttribute("href", "#intro-call");
    if (width === 390) {
      await expect(page.getByAltText("Luxe Realty Photography’s redesigned homepage")).toBeInViewport({ ratio: 0.75 });
    }
    if (process.env.GROWTH_PREVIEW && info.project.name === "chromium") {
      await page.screenshot({path:"../output/playwright/home-" + width + ".png",animations:"disabled", fullPage:false});
    }
    await page.locator("#contact #message").fill("A private draft");
    await page.getByRole("button",{name:"15-Minute Intro Call",exact:true}).click();
    await expect(page.locator("#topic")).toBeVisible();
    expect(await page.locator("#contact form").evaluate(form => form.scrollWidth <= form.clientWidth)).toBe(true);
    if (process.env.GROWTH_PREVIEW && info.project.name === "chromium" && [390,1440].includes(width)) {
      await page.locator("#contact form").screenshot({path:"../output/playwright/request-" + width + ".png",animations:"disabled"});
    }
    await page.getByRole("button",{name:"Project Inquiry",exact:true}).click();
    await expect(page.locator("#message")).toHaveValue("A private draft");
    for (const path of ["/","/services/website-redesign","/services/inquiry-and-booking"]) {
      if (path !== "/") {
        await page.goto(path);
        await expect(page.locator("h1")).toHaveCount(1);
        if (process.env.GROWTH_PREVIEW && info.project.name === "chromium" && width === 1440)
          await page.screenshot({path:"../output/playwright/" + path.split("/").pop() + ".png",fullPage:true});
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href","https://www.treydmarktech.com"+path);
        await expect(page.locator('main a[href="/#contact"]')).toBeVisible();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  });
}

test("service links remain visible on short screens and unknown services return 404", async ({page,request}) => {
  await page.setViewportSize({width:320,height:300});
  await page.goto("/#services");
  const link = page.getByRole("link",{name:"Explore Redesigns and Migrations",exact:true});
  await link.focus();
  await expect.poll(()=>link.evaluate(element=>{
    for(let node: Element | null = element; node; node=node.parentElement) {
      if (getComputedStyle(node).opacity === "0") return false;
    }
    return true;
  })).toBe(true);
  await link.press("Enter");
  await expect(page).toHaveURL(/services\/website-redesign$/);
  expect((await request.get("/services/not-a-service")).status()).toBe(404);
});
