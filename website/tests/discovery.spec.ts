import { expect, test } from '@playwright/test';

const origin = 'https://react-lookup-select.vercel.app';
const pages = ['/', '/playground/', '/docs/', '/docs/record-picker/', '/docs/remote-selection/',
  '/docs/quick-start/', '/docs/data-sources/', '/docs/api/', '/docs/changelog/'];

test('canonical metadata and content work without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: 'http://127.0.0.1:4321' });
  try {
    const page = await context.newPage();
    const descriptions = new Set<string>();
    const titles = new Set<string>();
    for (const path of pages) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', origin + path);
      await expect(page.locator('head meta[name="description"]')).toHaveCount(1);
      const description = await page.locator('head meta[name="description"]').getAttribute('content');
      expect(description?.length).toBeGreaterThan(30);
      descriptions.add(description!);
      titles.add(await page.title());
      await expect(page.locator('head meta[property="og:image"]')).toHaveAttribute('content', origin + '/social.png');
      for (const meta of await page.locator('head meta[name="robots"]').all()) {
        expect(await meta.getAttribute('content')).not.toMatch(/noindex|nosnippet/);
      }
      await expect(page.locator('main h1')).toBeVisible();
    }
    expect(descriptions.size).toBe(pages.length);
    expect(titles.size).toBe(pages.length);
    await page.goto('/');
    await expect(page.locator('main')).toContainText('searchable modal data grid');
    const json = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    const source = json['@graph'].find((item: { '@type': string }) => item['@type'] === 'SoftwareSourceCode');
    expect(source.codeRepository).toBe('https://github.com/Onurlulardan/react-lookup-select');
    expect(source.aggregateRating).toBeUndefined();
  } finally { await context.close(); }
});

test('robots, sitemap, generated agent guide and social image resolve', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.ok()).toBeTruthy();
  const rules = await robots.text();
  expect(rules).toContain('User-agent: *');
  expect(rules).toContain('Allow: /');
  expect(rules).toContain('Sitemap: ' + origin + '/sitemap-index.xml');
  const sitemap = await request.get('/sitemap-index.xml');
  expect(sitemap.ok()).toBeTruthy();
  const index = await sitemap.text();
  const sitemapPaths = [...index.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  expect(sitemapPaths.length).toBeGreaterThan(0);
  const allUrls = (await Promise.all(sitemapPaths.map(async path => {
    const response = await request.get(path);
    expect(response.ok()).toBeTruthy();
    return response.text();
  }))).join('');
  for (const path of pages) expect(allUrls).toContain('<loc>' + origin + path + '</loc>');
  const routes = [...allUrls.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => new URL(match[1]).pathname);
  for (const route of routes) {
    expect((await request.get(route)).status(), route).toBe(200);
  }
  const guide = await request.get('/llms.txt');
  expect(guide.ok()).toBeTruthy();
  const links = [...(await guide.text()).matchAll(/\]\((https:\/\/[^)]+)\)/g)]
    .map(match => new URL(match[1])).filter(url => url.origin === origin);
  expect(links.length).toBeGreaterThan(12);
  for (const url of links) {
    const response = await request.get(url.pathname);
    expect(response.status(), url.pathname).toBe(200);
    expect(response.url()).toContain(url.pathname);
  }
  const social = await request.get('/social.png');
  expect(social.ok()).toBeTruthy();
  const png = await social.body();
  expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
});

test('documentation content links resolve', async ({ page, request }) => {
  const links = new Set<string>();
  for (const path of pages.filter(path => path.startsWith('/docs/'))) {
    await page.goto(path);
    const targets = await page.locator('main a[href^="/"]:not([href^="//"])').evaluateAll(
      anchors => anchors.map(anchor => anchor.getAttribute('href')!),
    );
    for (const target of targets) links.add(target);
  }
  expect(links.size).toBeGreaterThan(5);
  for (const target of links) {
    const response = await request.get(target.split('#')[0]);
    expect(response.status(), target).toBe(200);
  }
});
