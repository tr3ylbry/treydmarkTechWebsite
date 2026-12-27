import { expect, test } from '@playwright/test';

for (const { path, count } of [{ path: '/', count: 2 }, { path: '/projects', count: 6 }]) {
 test.describe(path, () => {
test.beforeEach(async ({ page }, testInfo) => {
  if (testInfo.title.includes('reduced motion')) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
  }
  // Exercise local fixtures only: never interact with third-party sites.
  await page.route(/https:\/\/(?:www\.)?(luxerealtyphotography|sellwithcaseyjames|jorgepenskytennisacademy|thebrassanovas|heartofthematterschoolofmusic|hondoshandyman)\.com\/.*/, route => route.fulfill({
    contentType: 'text/html', body: '<html><body style="height:3000px"><button>Fixture control</button></body></html>',
  }));
  await page.goto(path);
});

test('every live preview requires activation, exits and activates repeatedly', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Static mobile fallback');
  const previews = page.locator('[data-live-preview]');
  await expect(previews).toHaveCount(count);
  for (const preview of await previews.all()) {
    const frame = preview.locator('iframe');
    const activate = preview.getByRole('button', { name: /Explore Live Preview/ });
    await expect(frame).toHaveAttribute('inert', '');
    await expect(frame).toHaveAttribute('tabindex', '-1');
    await expect(frame).not.toHaveAttribute('src');
    const poster = preview.getByRole('img', { name: /desktop website preview/ });
    await poster.scrollIntoViewIfNeeded();
    await expect.poll(() => poster.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await activate.focus();
    await page.keyboard.press('Enter');
    await expect(frame).not.toHaveAttribute('inert', '');
    await expect(preview.frameLocator('iframe').getByText('Fixture control')).toBeAttached();
    await expect(poster).toBeHidden();
    const exit = preview.getByRole('button', { name: /Exit preview:/ });
    await expect(exit).toBeFocused();
    await page.keyboard.press('Tab');
    await expect.poll(() => frame.evaluate(element => element.ownerDocument.activeElement === element)).toBe(true);
    // Browsers may include the frame document itself as a tab stop.
    // Traverse back through those stops without assigning focus directly.
    for (let step = 0; step < 3 && !(await exit.evaluate(element => element === element.ownerDocument.activeElement)); step++) {
      await page.keyboard.press('Shift+Tab');
    }
    await expect(exit).toBeFocused();
    await page.keyboard.press('Space');
    await expect(activate).toBeFocused();
    await page.keyboard.press('Space');
    await expect(exit).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(activate).toBeFocused();
    await expect(frame).toHaveAttribute('inert', '');
    await expect(frame).not.toHaveAttribute('src');
    await expect(poster).toBeVisible();
  }
});

test('inactive preview permits page scrolling and outside interaction resets it', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Static mobile fallback');
  const preview = page.locator('[data-live-preview]').first();
  await preview.scrollIntoViewIfNeeded();
  // The inactive stage displays a first-party poster, never a client frame.
  await expect(preview.locator('iframe')).not.toHaveAttribute('src');
  await preview.getByRole('img', {name:/desktop website preview/}).hover();
  await expect(preview.locator("iframe")).toHaveCSS("pointer-events", "none");
  await expect(preview.locator(".browser-stage")).toBeInViewport();
  const before = await page.evaluate(() => window.scrollY);
  await page.mouse.wheel(0, 150);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before);
  await preview.getByRole('button', { name: /Explore/ }).click();
  await page.locator('main').getByRole('link', { name: 'View Live Site', exact: true }).first().focus();
  await expect(preview).toHaveAttribute('data-active', 'false');
});

test('stalled frames preserve the screenshot, direct link and keyboard retry', async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('https://luxerealtyphotography.com/**', async route => {
    await pending;
    await route.abort();
  }, { times: 1 });
  const preview = page.locator('[data-live-preview]').first();
  const activate = preview.getByRole('button', {name:/Explore/});
  try {
    await activate.click();
    await expect(preview.getByText(/Loading live preview/)).toBeVisible();
    await expect(preview.locator('iframe')).toHaveAttribute('inert', '');
    await expect(preview.getByRole('img')).toBeVisible();
    await expect(preview.getByText(/took too long/)).toBeVisible({timeout: 16000});
    await expect(activate).toBeFocused();
    await expect(page.locator('.browser-preview-shell').first().getByRole('link', {name:'View Live Site'})).toBeVisible();
  } finally {
    release();
  }
  await activate.press('Enter');
  await expect(preview.frameLocator('iframe').getByText('Fixture control')).toBeVisible();
});

test('mobile fallback and external links remain available without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole('button', { name: /Explore Live Preview/ })).toHaveCount(0);
  await expect(page.locator('main').getByRole('img', { name: /mobile website preview/ })).toHaveCount(count);
  await expect(page.locator('main').getByRole('link', { name: 'View Live Site', exact: true }).first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.setViewportSize({ width: 1280, height: 900 });
  const preview = page.locator('[data-live-preview]').first();
  await preview.getByRole('button', { name: /Explore/ }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(preview).toHaveAttribute('data-active', 'false');
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(preview).toHaveAttribute('data-active', 'false');
});

 test('gate remains usable with reduced motion', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile', 'Static mobile fallback');
  const preview = page.locator('[data-live-preview]').first();
  await preview.getByRole('button', { name: /Explore/ }).click();
  await preview.getByRole('button', { name: /Exit preview:/ }).click();
  await expect(preview.getByRole('button', { name: /Explore/ })).toBeFocused();
});

 });
}
