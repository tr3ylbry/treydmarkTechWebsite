import { expect, test, type Page } from '@playwright/test';
import { createInquiryHandler } from '../../src/lib/inquiry/handler.ts';
import { createPilot } from '../pilot/ga4.ts';
import { analyticsHeader } from '../../src/lib/analytics.ts';

test('only consenting inquiries attach a valid tag session, without changing form data', async ({ page }) => {
  test.skip(!process.env.STUDIO_ANALYTICS_TEST, 'Uses the isolated tag fixture');
  await page.evaluate(() => {
    // Answer the browser tag's two identity callbacks without loading any Google code.
    const queue: IArguments[] = [];
    queue.push = (...commands) => {
      for (const cmd of commands) {
        if (cmd[0] === 'get') cmd[3](cmd[2] === 'client_id' ? '123.456' : 789);
      }
      return Array.prototype.push.apply(queue, commands);
    };
    Object.assign(window, { dataLayer: queue });
  });
  const observed: (string | null)[] = [];
  const bodies: unknown[] = [];
  await page.route('**/api/inquiry', async route => {
    observed.push(await route.request().headerValue(analyticsHeader));
    bodies.push(route.request().postDataJSON());
    await route.fulfill({ json: { success: true, code: 'accepted' } });
  });
  await page.getByRole('button', { name: 'Allow', exact: true }).click();
  for (let i = 0; i < 2; i++) {
    if (i) {
      await page.getByRole('button', { name: /Change preference/ }).click();
      await page.getByRole('button', { name: 'Decline', exact: true }).click();
    }
    await fillInquiry(page);
    await page.locator('#contact #email').press('Enter');
    await expect(page.locator('#contact [role="status"]')).toContainText('Inquiry accepted');
  }
  expect(observed).toEqual(['123.456:789', null]);
  expect(bodies[0]).toEqual(bodies[1]);
  expect(JSON.stringify(bodies)).not.toContain('123.456');
});

test('local GA4 pilot: interest, flagged mail and accepted inquiries stay distinct', async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const pilot = createPilot(() => true);
  let sends = 0;
  const handle = createInquiryHandler({
    origins: [origin],
    configuration: () => ({ configured: true, from: 'forms@example.test', to: 'owner@example.test' }),
    send: async () => ({ data: { id: 'mock-' + ++sends } }),
    onAcceptedInquiry: pilot.onAcceptedInquiry,
  });
  await page.route('**/api/inquiry', async route => {
    const request = route.request();
    const result = await handle(new Request(request.url(), {
      method: request.method(), headers: request.headers(), body: request.postData(),
    }));
    await route.fulfill({ status: result.status, json: await result.json() });
  });

  const menu = page.getByRole('button', { name: 'Open navigation menu' });
  if (await menu.isVisible()) await menu.click();
  const cta = page.getByRole('navigation', { name: 'Primary navigation' })
    .getByRole('link', { name: 'Start a Project', exact: true });
  const href = await cta.getAttribute('href');
  await cta.click();
  await expect(page.locator('#contact')).toBeInViewport();
  if (process.env.STUDIO_ANALYTICS_TEST) {
    await expect(page.getByRole('complementary', { name: 'Analytics cookies' })).toHaveCSS('position', 'static');
  }
  pilot.onLink(href!);
  const status = page.locator('#contact [role="status"]');
  await fillInquiry(page);
  await page.getByLabel('Project Details').fill('We offer SEO services to improve your rankings.');
  await page.locator('#contact #email').press('Enter');
  await expect(status).toContainText('Inquiry accepted for sending.');
  expect(pilot.events.map(event => event.name)).toEqual(['inquiry_cta_click']);

  await fillInquiry(page);
  await expect(status).toBeEmpty();
  await page.locator('#contact #email').press('Enter');
  await expect(status).toContainText('Inquiry accepted for sending.');
  await page.reload();
  expect(sends).toBe(2);
  expect(pilot.events.map(event => event.name)).toEqual(['inquiry_cta_click', 'generate_lead']);
});

test('blur, correction and Enter reset keep announcements consistent', async ({ page }) => {
  await page.route('**/api/inquiry', route => route.fulfill({ json: { success: true, code: 'accepted' } }));
  const form = page.locator('#contact form');
  const email = form.locator('#email');
  await email.fill('bad');
  await email.press('Tab');
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('stillbad');
  await expect(email).toHaveAttribute('aria-invalid', 'true');
  await email.fill('visitor@example.test');
  await expect(email).toHaveAttribute('aria-invalid', 'false');
  await fillInquiry(page);
  await email.press('Enter');
  await expect(form.getByRole('status')).toBeFocused();
  await expect(form.getByRole('status')).toContainText('accepted');
  await expect(email).toHaveValue('');
  await expect(form.locator('[aria-invalid=true], [role=alert]')).toHaveCount(0);
  // WebKit can focus the status before scrolling it into view.
  await expect(form.getByRole('status')).toBeInViewport({ ratio: 1 });
  await form.getByRole('combobox', { name: 'Service Interested In' }).click();
  await form.getByRole('option', { name: 'Starter Site', exact: true }).click();
  await expect(form.getByText(/Inquiry accepted/)).toHaveCount(0);
});

test('no script cannot submit personal details', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  try {
    await page.goto(baseURL!);
    await expect(page.locator('#contact form #name')).toBeDisabled();
    await expect(page.locator('#contact form button[type=submit]')).toBeDisabled();
  } finally {
    await page.close();
  }
});

async function fillInquiry(page: Page) {
  await page.getByLabel('Name', { exact: true }).fill('Synthetic Visitor');
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.test');
  await page.getByLabel('Project Details').fill('Please help us improve our business website.');
  for (const [label, value] of [['Service Interested In', 'Starter Site'], ['Budget Range', 'Not sure yet'], ['Timeline', 'Flexible']]) {
    await page.getByRole('combobox', { name: label }).click();
    await page.getByRole('option', { name: value, exact: true }).click();
  }
}

test.beforeEach(async ({ page }) => {
  // Keep this suite local and synthetic; never use the real provider.
  await page.route('**/*', route => {
    const request = route.request();
    if (request.isNavigationRequest() && request.frame().parentFrame()) {
      return route.fulfill({ contentType: 'text/html', body: '<html><body>Preview fixture</body></html>' });
    }
    return route.fallback();
  });
  await page.goto('/');
});

test('validation stays quiet initially, focuses invalid field, and hides honeypot accessibly', async ({ page }) => {
  await page.setViewportSize({ width: 402, height: 770 });
  const form = page.locator('#contact form');
  await expect(form.getByText('This field is required.', { exact: true })).toHaveCount(0);
  await expect(form.locator('[name="companyWebsite"]')).toBeHidden();
  for (const [field, token] of Object.entries({
    name: 'name', email: 'email', phone: 'tel', business: 'organization', companyWebsite: 'off',
  })) {
    await expect(form.locator(`[name="${field}"]`)).toHaveAttribute('autocomplete', token);
  }
  await expect(form.locator('[name="companyWebsite"]')).toHaveAttribute('tabindex', '-1');
  await form.getByRole('button', { name: 'Send Inquiry' }).click();
  await expect(page.getByLabel('Name', { exact: true })).toBeFocused();
  await expect(form.locator('#name')).toBeInViewport({ ratio: 1 });
  await expect(form.locator('#name-error')).toBeInViewport({ ratio: 1 });
  for (const id of ['name', 'email', 'phone', 'business', 'website-display', 'message']) {
    await expect(form.locator('#' + id)).toHaveCSS('font-size', '16px');
  }
  await expect(page.getByLabel('Name', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('aria-describedby', 'email-error');
});

test('accepted mock sends empty honeypot, prevents duplicates, and resets only after acceptance', async ({ page }) => {
  let calls = 0;
  let release!: () => void;
  const pending = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/api/inquiry', async route => {
    calls++;
    expect(route.request().postDataJSON()).toMatchObject({ companyWebsite: '', name: 'Synthetic Visitor', phone: '' });
    await pending;
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, code: 'accepted' }) });
  });
  await fillInquiry(page);
  await page.getByRole('button', { name: 'Send Inquiry' }).click();
  await expect(page.locator('#contact form')).toHaveAttribute('aria-busy', 'true');
  await expect(page.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  await expect.poll(() => calls).toBe(1);
  await expect(page.locator('#contact #email')).toBeDisabled();
  await expect(page.locator('#contact #message')).toBeDisabled();
  await expect(page.locator('#contact #service-trigger')).toBeDisabled();
  for (const field of ['service', 'budget', 'timeline']) {
    await expect(page.locator('#' + field + '-trigger')).toHaveAttribute('aria-required', 'true');
  }
  release();
  await expect(page.locator('#contact #email')).toBeEditable();
  const status = page.locator('#contact [role="status"]');
  await expect(status).toContainText('Inquiry accepted for sending.');
  await expect(status).toBeFocused();
  await expect(page.getByLabel('Name', { exact: true })).toHaveValue('');
  await expect(page.getByRole('combobox', { name: 'Budget Range' })).toContainText('Select an option');
});

for (const failure of [{ status: 429, body: { error: 'Too many attempts. Please wait a few minutes before trying again.' } }, { status: 502, body: { error: 'private RESEND_API_KEY detail' } }, { status: 200, body: { success: true } }]) {
  test(`failure ${failure.status}/${JSON.stringify(failure.body)} preserves inquiry and announces safely`, async ({ page }) => {
    await page.route('**/api/inquiry', route => route.fulfill({ status: failure.status, contentType: 'application/json', body: JSON.stringify(failure.body) }));
    await fillInquiry(page);
    await page.getByRole('button', { name: 'Send Inquiry' }).click();
    const alert = page.locator('#contact [role="alert"]');
    await expect(alert).not.toBeEmpty();
    await expect(alert).toBeFocused();
    await expect(alert).not.toContainText('private');
    const fallback = page.locator('#contact form a[href^="mailto:"]');
    await expect(fallback).toHaveAttribute('href', 'mailto:info@treydmarktech.com');
    await expect(fallback).toHaveText('info@treydmarktech.com');
    await fallback.focus();
    await expect(fallback).toBeFocused();
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Synthetic Visitor');
    await expect(page.getByRole('combobox', { name: 'Budget Range' })).toContainText('Not sure yet');
    await expect(page.getByRole('button', { name: 'Send Inquiry' })).toBeEnabled();
    await expect(page.locator('#contact form')).toHaveAttribute('aria-busy', 'false');
  });
}

test('network loss retains the draft and exposes a usable email link without form data', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.route('**/api/inquiry', route => route.abort());
  await fillInquiry(page);
  const form = page.locator('#contact form');
  await form.getByRole('button', { name: 'Send Inquiry' }).click();
  await expect(form.getByRole('alert')).toContainText('could not confirm');
  await expect(form.locator('#message')).toHaveValue('Please help us improve our business website.');
  const link = form.getByRole('link', { name: 'info@treydmarktech.com' });
  await expect(link).toHaveAttribute('href', 'mailto:info@treydmarktech.com');
  await expect(link).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('actual Next route rejects foreign origins and invalid shapes before delivery', async ({ request, baseURL }) => {
  const foreign = await request.post('/api/inquiry', { headers: { origin: 'https://foreign.test' }, data: {} });
  expect(foreign.status()).toBe(403);
  const invalid = await request.post('/api/inquiry', { headers: { origin: new URL(baseURL!).origin }, data: { name: [] } });
  expect(invalid.status()).toBe(400);
  expect(invalid.headers()['cache-control']).toBe('no-store');
});
