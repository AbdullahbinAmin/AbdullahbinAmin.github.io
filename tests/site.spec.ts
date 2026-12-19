import { existsSync, readFileSync, readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const dist = new URL('../dist/', import.meta.url);
const files = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('index.html'));
const paths = files.map((f) => `/${f.replaceAll('\\', '/').replace(/index\.html$/, '')}`);
const html = (p: string) => readFileSync(new URL(`.${p}index.html`, dist), 'utf8');
const once = (name: string) => test.skip(name !== 'chromium', 'Reads files only, so one browser is enough');

// Cloudflare Web Analytics refuses beacons from localhost, and test runs are not visits:
// serve an empty script and accept the beacon locally. CSP still decides whether either may load.
test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/(static\.)?cloudflareinsights\.com\//, (route) =>
    route.request().url().endsWith('/beacon.min.js')
      ? route.fulfill({ contentType: 'text/javascript', body: '' })
      : route.fulfill({ status: 204 }));
});

for (const path of paths) {
  test(`${path} loads cleanly at every width`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(String(e)));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()} ${r.url()}`); });
    await page.goto(path);
    for (const width of [320, 375, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      const result = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth - innerWidth,
        // Content cut off at the edge without creating a scrollbar, such as the menu button.
        off: [...document.querySelectorAll('header *, main *, footer *')].filter((e) => {
          if (e.closest('pre, svg, .trap') || !e.checkVisibility()) return false;
          const r = e.getBoundingClientRect();
          return r.width > 0 && (r.right > innerWidth + 1 || r.left < -1);
        }).map((e) => `${e.tagName}.${e.className}`),
      }));
      expect(result, `overflow at ${width}px`).toEqual({ doc: 0, off: [] });
    }
    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(0);
    }
    expect(problems).toEqual([]);
  });

  test(`${path} passes axe`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    }
  });
}

test('metadata is complete and unique', ({}, info) => {
  once(info.project.name);
  const titles = new Set<string>(), descriptions = new Set<string>();
  for (const path of paths) {
    const h = html(path);
    const title = h.match(/<title>(.*?)<\/title>/)?.[1] ?? '';
    const description = h.match(/<meta name="description" content="(.*?)"/)?.[1] ?? '';
    expect(title.length, path).toBeGreaterThan(10);
    expect(description.length, path).toBeGreaterThan(50);
    expect(titles.has(title), `duplicate title ${path}`).toBe(false);
    expect(descriptions.has(description), `duplicate description ${path}`).toBe(false);
    titles.add(title); descriptions.add(description);
    expect(h.match(/<h1[ >]/g), path).toHaveLength(1);
    expect(h).toContain(`<link rel="canonical" href="https://abdullahbinamin.dev${path}"`);
    const og = h.match(/property="og:image" content="https:\/\/abdullahbinamin\.dev(.*?)"/)![1];
    expect(existsSync(new URL(`.${og}`, dist)), og).toBe(true);
    const graph = JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    expect(graph['@graph'].map((n: { '@type': string }) => n['@type'])).toEqual(expect.arrayContaining(['Person', 'WebSite']));
    expect(h).toContain('http-equiv="content-security-policy"');
  }
});

test('internal links and anchors exist', ({}, info) => {
  once(info.project.name);
  for (const path of paths) {
    for (const [, href] of html(path).matchAll(/<a[^>]+href="(\/[^"]*|#[^"]*)"/g)) {
      const url = new URL(href, `https://x${path}`);
      if (/\.[a-z0-9]+$/i.test(url.pathname)) { expect(existsSync(new URL(`.${url.pathname}`, dist)), `${path} links to ${href}`).toBe(true); continue; }
      expect(paths, `${path} links to ${href}`).toContain(url.pathname);
      if (url.hash) expect(html(url.pathname), `${path} links to ${href}`).toContain(`id="${url.hash.slice(1)}"`);
    }
  }
});

test('old homepage anchors still work', ({}, info) => {
  once(info.project.name);
  for (const id of ['services', 'work', 'process', 'about', 'contact']) expect(html('/')).toContain(`id="${id}"`);
});

test('sitemap, robots and domain file', async ({ request }, info) => {
  once(info.project.name);
  const xml = await (await request.get('/sitemap.xml')).text();
  const listed = [...xml.matchAll(/<loc>https:\/\/abdullahbinamin\.dev(.*?)<\/loc>/g)].map((m) => m[1]);
  expect(listed.sort()).toEqual([...paths].sort());
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://abdullahbinamin.dev/sitemap.xml');
  expect(readFileSync(new URL('./CNAME', dist), 'utf8').trim()).toBe('abdullahbinamin.dev');
  expect((await request.get('/missing-page/')).status()).toBe(404);
});

test('contact routes are correct', async ({ page }) => {
  await page.goto('/contact/');
  await expect(page.getByRole('link', { name: 'Write a health check email' })).toHaveAttribute('href', /^mailto:[^?]+@[^?]+\?subject=Free%2015-minute/);
  await expect(page.locator('main').getByRole('link', { name: /WhatsApp/ })).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+\?text=/);
  await page.goto('/');
  await page.getByRole('link', { name: 'Book a free 15-minute health check' }).first().click();
  await expect(page).toHaveURL('/contact/');
});

test('mobile menu works with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.goto('/');
  const summary = page.locator('.nav-small summary');
  await summary.focus();
  await page.keyboard.press('Enter');
  const nav = page.getByRole('navigation', { name: 'Mobile' });
  await expect(nav).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(nav).toBeHidden();
  await expect(summary).toBeFocused();
  await page.keyboard.press('Enter');
  await nav.getByRole('link', { name: 'Work' }).click();
  await expect(page).toHaveURL('/work/');
});

test('diagram shows the failure path', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Something breaks' }).click();
  await expect(page.locator('[data-node="app"]')).toHaveClass(/fail/);
  await expect(page.locator('[data-edge="monitor-alert"]')).toHaveClass(/on/);
  await expect(page.locator('.hero-diagram figcaption')).toContainText('emails an alert');
});

test('reduced motion stops the diagram animation', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  expect(await page.locator('.edge.on').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await context.close();
});

test('content works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.hero-diagram svg')).toBeVisible();
  await expect(page.locator('.scenarios')).toBeHidden();
  await page.getByText('What does it cost?').click();
  await expect(page.getByText('you get a written plan with a scope')).toBeVisible();
  await context.close();
});

test('skip link is the first stop', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'Safari skips links with Tab by default');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator('.skip')).toBeFocused();
  await expect(page.locator('.skip')).toBeInViewport();
});
