import { expect, test, type Frame, type Locator, type Response } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

async function observe(iframe: Locator, responses: Map<Frame, Response>, parent: URL) {
  await iframe.scrollIntoViewIfNeeded();
  const src = await iframe.getAttribute('src');
  const title = await iframe.getAttribute('title');
  const frame = await (await iframe.elementHandle())?.contentFrame();
  if (!src || !frame) throw new Error('Missing preview source or frame: ' + title);

  let documentTitle = '';
  let error: string | null = null;
  try {
    documentTitle = (await frame.locator('head > title').first().textContent({ timeout: 8_000 }))?.trim() ?? '';
  } catch (failure) {
    error = String(failure);
  }

  const response = responses.get(frame);
  const observedUrl = frame.url();
  const expected = new URL(src);
  const correctSite = response?.ok() && new URL(response.url()).origin === expected.origin;
  const loaded = !!(correctSite && observedUrl.startsWith(expected.origin + '/') && documentTitle);
  const ancestors = response?.headers()['content-security-policy']?.split(';')
    .map(value => value.trim().replace(/\s+/g, ' '))
    .find(value => value.startsWith('frame-ancestors '));
  // Recognize only the verified public-origin policy, not arbitrary timeouts or HTTP errors.
  const restricted = correctSite && ['localhost', '127.0.0.1', '[::1]'].includes(parent.hostname)
    && ancestors === "frame-ancestors 'self' https://treydmarktech.com https://www.treydmarktech.com";
  const outcome = loaded ? 'document-loaded' : restricted ? 'localhost-excluded-by-policy' : 'unconfirmed';
  return { title, src, observedUrl, status: response?.status(), documentTitle, ancestors, outcome, error };
}

test('observe real external iframe loads on activation without interacting inside', async ({ page }, testInfo) => {
  test.setTimeout(120_000);
  const responses = new Map<Frame, Response>();
  const failures: { url: string; error: string | null }[] = [];
  const observations: Awaited<ReturnType<typeof observe>>[] = [];
  await page.route('**/*', route =>
    ['GET', 'HEAD'].includes(route.request().method()) ? route.continue() : route.abort());
  page.on('requestfailed', request => {
    if (request.isNavigationRequest()) failures.push({ url: request.url(), error: request.failure()?.errorText ?? null });
  });
  page.on('response', response => {
    if (response.request().isNavigationRequest()) responses.set(response.frame(), response);
  });

  try {
    await page.goto('/projects', { waitUntil: 'domcontentloaded' });
    const previews = page.locator('[data-live-preview]');
    await expect(previews).toHaveCount(6);
    for (const preview of await previews.all()) {
      const iframe = preview.locator('iframe');
      await expect(iframe).toHaveAttribute('inert', '');
      await expect(iframe).not.toHaveAttribute('src');
      await preview.getByRole('button', { name: /Explore Live Preview/ }).click();
      await expect(iframe).toHaveAttribute('src', /^https:/);
      const result = await observe(iframe, responses, new URL(page.url()));
      observations.push(result);
      await preview.getByRole('button', { name: /Exit preview/ }).click();
      await expect(iframe).toHaveAttribute('inert', '');
      await expect(iframe).not.toHaveAttribute('src');
      if (result.outcome === 'unconfirmed') {
        console.warn('Unconfirmed external preview:', result.title, result.status, result.observedUrl);
        testInfo.annotations.push({ type: 'preview-warning', description: result.src });
      }
    }
  } finally {
    const evidence = { project: testInfo.project.name, parent: page.url(), observations, failures };
    const path = testInfo.outputPath('external-frame-load-results.json');
    await writeFile(path, JSON.stringify(evidence, null, 2));
    await testInfo.attach('external-frame-load-results', { path, contentType: 'application/json' });
    console.log(JSON.stringify(observations));
  }
});
