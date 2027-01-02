import { existsSync, readFileSync, readdirSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { SITE } from '../src/site.config.mjs';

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
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1366, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: 900 });
      const result = await page.evaluate(() => ({
        doc: document.documentElement.scrollWidth - innerWidth,
        // Content cut off at the edge without creating a scrollbar, such as the menu button.
        off: [...document.querySelectorAll('header *, main *, footer *')].filter((e) => {
          if (e.closest('pre, svg, .trap, .sr, .arch-view, .scene-stage') || !e.checkVisibility()) return false;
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
    // Animations would be caught half faded; the finished state is what people read.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [width, theme] of [[375, 'dark'], [1440, 'light']] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await page.evaluate((v) => localStorage.setItem('theme', v), theme);
      await page.reload();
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
  const booking = page.getByRole('link', { name: 'Book a free 15-minute health check' });
  for (const link of await booking.all()) await expect(link).toHaveAttribute('href', SITE.bookingUrl || '/contact/');
  expect(await booking.count()).toBeGreaterThan(0);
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
  await nav.getByRole('link', { name: 'Projects' }).click();
  await expect(page).toHaveURL('/work/');
});

test('hero scene steps, pauses and explains its parts', async ({ page }) => {
  await page.goto('/');
  const hero = page.locator('[data-hero]');
  await hero.getByRole('button', { name: 'Next step' }).click();
  await expect(hero.getByRole('button', { name: 'Play the animation' })).toBeVisible();
  const before = await hero.locator('[data-step-title]').textContent();
  await page.waitForTimeout(3000);
  expect(await hero.locator('[data-step-title]').textContent()).toBe(before);
  await hero.getByRole('button', { name: 'Database' }).focus();
  await page.keyboard.press('Enter');
  await expect(hero.locator('[data-step-text]')).toContainText('no public address');
});

test('WebGL draws when forced on, and the drawing stays when it is off', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Needs software WebGL, which headless Chromium has');
  const problems: string[] = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  await page.goto('/?webgl=0');
  await expect(page.locator('.solids').first()).toBeVisible();
  await expect(page.locator('[data-hero]')).not.toHaveClass(/has-gl/);
  await page.goto('/?webgl=1');
  await expect(page.locator('[data-hero]')).toHaveClass(/has-gl/, { timeout: 20000 });
  expect(problems).toEqual([]);
});

test('terminal runs its commands, completes and remembers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const out = page.getByRole('log', { name: 'Terminal output' }), input = page.locator('#term-input');
  const run = async (cmd: string) => { await input.fill(cmd); await input.press('Enter'); };
  for (const [cmd, text] of [['whoami', 'Abdullah bin Amin'], ['help', 'list the commands'], ['about', 'Based in Lahore'], ['skills', 'Docker'], ['experience', 'DevOps Engineer'], ['projects', 'Contractor directory'],
    ['services', 'CI/CD pipeline automation'], ['certifications', 'KodeKloud'], ['contact', 'Contact form'], ['resume', 'Download CV'], ['github', 'github.com'], ['linkedin', 'linkedin.com'], ['rm -rf /', 'rm: command not found'], ['constructor', 'command not found']]) {
    await run('clear');
    await expect(out).toBeEmpty();
    await run(cmd);
    await expect(out).toContainText(text);
  }
  await input.press('ArrowUp');
  await expect(input).toHaveValue('constructor');
  await input.fill('who');
  await input.press('Tab');
  await expect(input).toHaveValue('whoami');
  // Nothing typed is ever treated as markup.
  await run('<img src=x onerror=alert(1)>');
  await expect(out.locator('img')).toHaveCount(0);
});

test('pipeline simulation passes, fails and rolls back', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const pipe = page.locator('[data-pipe]'), pick = pipe.getByRole('combobox'), result = pipe.locator('[data-pipe-result]');
  await expect(pipe).toContainText('No real build or server is involved');
  await pipe.getByRole('button').click();
  await expect(result).toContainText('Released.', { timeout: 20000 });
  await expect(pipe.locator('[data-state=passed]')).toHaveCount(11);
  for (const [scenario, stage, text] of [['test', 'test', 'Nothing was built'], ['build', 'build', 'No image reached'], ['health', 'health', 'stayed on the old version'], ['rollback', 'watch', 'Rolled back']]) {
    await pick.selectOption(scenario);
    await expect(result).toContainText(text, { timeout: 20000 });
    await expect(pipe.locator(`[data-stage-id=${stage}]`)).toHaveAttribute('data-state', 'failed');
  }
});

test('monitoring demo goes through an incident and recovers', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/services/monitoring-care-plan/');
  const mon = page.locator('[data-mon]');
  await mon.scrollIntoViewIfNeeded();
  await expect(mon).toContainText('not figures from any real system');
  await mon.getByRole('button', { name: '1 hour' }).click();
  await expect(mon.locator('[data-from]').first()).toHaveText('1 h ago');
  await mon.getByRole('button', { name: 'Simulate an incident' }).click();
  await expect(mon).toHaveAttribute('data-health', 'degraded', { timeout: 10000 });
  await expect(mon.getByRole('alert')).toContainText('Simulated alert', { timeout: 10000 });
  await expect(mon.locator('[data-mon-log]')).toContainText('slow query', { timeout: 10000 });
  await expect(mon).toHaveAttribute('data-health', 'healthy', { timeout: 20000 });
});

test('architecture diagram filters, zooms and explains', async ({ page }) => {
  await page.goto('/work/contractor-directory/');
  const arch = page.locator('[data-arch]');
  await arch.getByRole('button', { name: 'Deployment', exact: true }).click();
  await expect(arch.locator('[data-flow=request]').first()).toHaveClass(/dim/);
  await expect(arch.locator('[data-flow=deploy]').first()).not.toHaveClass(/dim/);
  await arch.getByRole('button', { name: /^Bastion host/ }).focus();
  await page.keyboard.press('Enter');
  await expect(arch.locator('.arch-title')).toHaveText('Bastion host, EC2');
  await expect(arch.locator('[data-text]')).toContainText('one entry point for SSH');
  await page.keyboard.press('Escape');
  await expect(arch.locator('.picked')).toHaveCount(0);
  const svg = arch.locator('.arch-view > svg'), width = (await svg.boundingBox())!.width;
  await arch.getByRole('button', { name: 'Zoom in' }).click();
  expect((await svg.boundingBox())!.width).toBeGreaterThan(width * 1.2);
  await arch.getByRole('button', { name: 'Pause the animation' }).click();
  await expect(arch.getByRole('button', { name: 'Play the animation', exact: true })).toBeVisible();
});

test('skills map shows where a tool was used', async ({ page }) => {
  await page.goto('/');
  const map = page.locator('[data-skills]');
  // The map wakes up when it comes near the screen, so the first click may be too early.
  await expect(async () => {
    await map.locator('[data-skill=kubernetes]').click();
    await expect(map.locator('[data-f=level]')).toHaveText('Labs, teaching or in progress', { timeout: 500 });
  }).toPass();
  await map.getByRole('button', { name: 'Used in production' }).click();
  await expect(map.locator('[data-skill=kubernetes]')).toBeHidden();
  await expect(map.locator('[data-skill=docker]')).toBeVisible();
});

test('search dialog finds pages with the keyboard', async ({ page }) => {
  await page.goto('/about/');
  await page.keyboard.press('Control+k');
  const box = page.getByRole('combobox', { name: 'Search pages, projects and actions' });
  await expect(box).toBeFocused();
  await expect(page.getByRole('option', { name: /ERP/ }).first()).toBeVisible();
  await box.fill('contractor');
  await expect(page.getByRole('option').first()).toContainText('Contractor directory');
  await box.press('Enter');
  await expect(page).toHaveURL('/work/contractor-directory/');
  await page.waitForLoadState('load');
  await page.keyboard.press('Control+k');
  await expect(box).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog.palette')).toBeHidden();
});

test('theme choice is remembered', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch between dark and light' }).click();
  await page.goto('/about/');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('projects can be searched and filtered', async ({ page }) => {
  await page.goto('/work/');
  const shown = page.locator('.project:visible');
  const all = await shown.count();
  await page.getByRole('button', { name: 'Cost', exact: true }).click();
  await expect(shown).toHaveCount(1);
  await expect(page).toHaveURL('/work/?topic=cost');
  await page.reload();
  await expect(shown).toHaveCount(1);
  await page.getByRole('searchbox').fill('no such tool');
  await page.getByRole('button', { name: 'Show all projects' }).click();
  await expect(shown).toHaveCount(all);
});

test('resume downloads as a PDF', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download CV' }).first().click()]);
  expect(file.suggestedFilename()).toBe('Abdullah-bin-Amin-Resume.pdf');
  expect(readFileSync(await file.path()).subarray(0, 5).toString()).toBe('%PDF-');
});

test('contact form explains mistakes and only reports real success', async ({ page }) => {
  await page.goto('/contact/');
  const send = page.getByRole('button', { name: 'Send message' }), status = page.locator('#contact-form .status');
  let answer = { status: 200, body: '{"success":false}' }, calls = 0;
  await page.route('https://api.web3forms.com/**', (r) => { calls++; return r.fulfill({ ...answer, contentType: 'application/json' }); });
  await send.click();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await expect(page.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.locator('#e-name')).toHaveText('Enter your name.');
  await page.getByLabel('Your name').fill('Test Person');
  await expect(page.locator('#e-name')).toBeEmpty();
  await page.getByLabel('Email', { exact: true }).fill('wrong');
  await page.getByLabel('Your message').fill('A test message, long enough.');
  await send.click();
  await expect(page.locator('#e-email')).toContainText('name@example.com');
  expect(calls).toBe(0);
  await page.getByLabel('Email', { exact: true }).fill('test@example.com');
  await send.click();
  await expect(status).toContainText('was not sent');
  await expect(page.getByLabel('Your message')).toHaveValue('A test message, long enough.');
  answer = { status: 200, body: '{"success":true}' };
  await send.click();
  await expect(status).toContainText('Message sent');
  await expect(page.getByLabel('Your message')).toHaveValue('');
});

test('missing pages lead home', async ({ page }) => {
  await page.goto('/missing-page/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Service unavailable: route not found');
  await page.getByRole('link', { name: 'Return home' }).click();
  await expect(page).toHaveURL('/');
});

test('reduced motion starts everything still', async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.locator('[data-hero]')).toHaveClass(/paused/);
  await expect(page.locator('[data-hero]')).not.toHaveClass(/has-gl/);
  expect(await page.locator('.wire.on').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  await expect(page.locator('[data-arch]')).not.toHaveClass(/playing/);
  await page.locator('[data-mon]').scrollIntoViewIfNeeded();
  await expect(page.locator('[data-mon]')).toHaveClass(/paused/);
  await context.close();
});

test('content works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('[data-hero] svg').first()).toBeVisible();
  for (const s of ['.scene-controls', '.term-in', '.pipe-bar', '.mon-bar', '.arch-bar']) await expect(page.locator(s).first()).toBeHidden();
  await expect(page.locator('.term-out')).toContainText('DevOps & Cloud Engineer');
  await expect(page.locator('.stages li')).toHaveCount(11);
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

test('Google Analytics waits for a yes and can be switched off again', async ({ page, context }) => {
  test.skip(!html('/').includes('data-ga4='), 'No Google Analytics ID is set');
  const asked: string[] = [];
  await page.route(/googletagmanager\.com|google-analytics\.com/, (route) => { asked.push(route.request().url()); return route.fulfill({ contentType: 'text/javascript', body: '' }); });
  const sent = () => page.evaluate(() => ((window as unknown as { dataLayer: IArguments[] }).dataLayer ?? []).filter((a) => a[0] === 'event').map((a) => a[1]));
  const box = page.getByRole('region', { name: 'Analytics choice' });
  await page.route('https://api.web3forms.com/submit', (route) => route.fulfill({ json: { success: true } }));
  const contact = async () => {
    await page.getByLabel('Your name').fill('Test');
    await page.getByLabel('Email', { exact: true }).fill('test@example.com');
    await page.getByLabel('Your message').fill('A test message, long enough.');
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByText('Message sent.')).toBeVisible();
  };

  await page.goto('/contact/');
  await box.getByRole('button', { name: 'No thanks' }).click();
  await expect(box).toBeHidden();
  await contact();
  expect(await sent()).toEqual([]);
  await page.reload();
  await expect(box).toBeHidden();
  expect(asked).toEqual([]);

  await page.goto('/privacy/');
  await page.getByRole('button', { name: 'Change my analytics choice' }).click();
  await box.getByRole('button', { name: 'Allow' }).click();
  await expect.poll(() => asked.length).toBe(1);
  await page.goto('/contact/');
  await contact();
  expect(await sent()).toEqual(['generate_lead']);

  await page.goto('/privacy/');
  await context.addCookies([{ name: '_ga', value: 'x', domain: 'localhost', path: '/' }]);
  await page.getByRole('button', { name: 'Change my analytics choice' }).click();
  await box.getByRole('button', { name: 'No thanks' }).click();
  expect((await context.cookies()).filter((c) => c.name.startsWith('_ga'))).toEqual([]);
});
