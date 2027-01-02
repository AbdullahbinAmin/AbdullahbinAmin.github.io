// Daily check of the live site: every sitemap page, its basic metadata, and every internal link.
// Writes a Markdown report to stdout and exits with 1 when something is wrong.
const SITE = process.env.SITE_URL ?? 'https://abdullahbinamin.dev';
const problems = [];

async function get(url, redirect = 'manual') {
  // One retry, so a short network fault does not raise an alarm.
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { redirect, signal: AbortSignal.timeout(20000) });
      if (res.status < 500 || attempt) return { status: res.status, location: res.headers.get('location'), body: await res.text() };
    } catch (e) {
      if (attempt) return { status: 0, body: '', error: String(e.cause?.code ?? e.name) };
    }
    await new Promise((r) => setTimeout(r, 5000));
  }
}
/** Runs at most four requests at a time. */
async function pool(items, work) {
  const queue = [...items];
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await work(queue.shift()); }));
}

const robots = await get(`${SITE}/robots.txt`);
if (robots.status !== 200) problems.push(`robots.txt answered ${robots.status}`);
if (!robots.body.includes(`Sitemap: ${SITE}/sitemap.xml`)) problems.push('robots.txt does not name the sitemap');
if (/^Disallow:\s*\/\s*$/m.test(robots.body)) problems.push('robots.txt blocks the whole site');

const sitemap = await get(`${SITE}/sitemap.xml`);
const pages = [...sitemap.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
if (sitemap.status !== 200 || pages.length < 10) problems.push(`sitemap.xml answered ${sitemap.status} with ${pages.length} pages`);

const known = new Set(pages), links = new Map();
await pool(pages, async (url) => {
  const { status, body, error } = await get(url);
  if (status !== 200) { problems.push(`${url} answered ${error ?? status}`); return; }
  if (!/<title>[^<]{10,}<\/title>/.test(body)) problems.push(`${url} has no proper title`);
  if (!body.includes(`<link rel="canonical" href="${url}"`)) problems.push(`${url} has a missing or wrong canonical`);
  if (/<meta name="robots"[^>]*noindex/i.test(body)) problems.push(`${url} is set to noindex`);
  if ((body.match(/<h1[ >]/g) ?? []).length !== 1) problems.push(`${url} does not have exactly one h1`);
  for (const [, href] of body.matchAll(/<(?:a|link|img|script)\b[^>]*?\s(?:href|src)="(\/[^"#?]*)/g)) {
    const target = new URL(href, url).href;
    if (!known.has(target)) links.set(target, url);
  }
});
await pool(links.keys(), async (url) => {
  const { status, error } = await get(url);
  if (status !== 200) problems.push(`${url} answered ${error ?? status}, linked from ${links.get(url)}`);
});

const plain = SITE.replace('https://', 'http://');
if (SITE.startsWith('https://')) {
  const res = await get(`${plain}/`);
  if (res.status !== 301 || res.location !== `${SITE}/`) problems.push(`HTTP does not redirect to HTTPS (${res.status})`);
}
const missing = await get(`${SITE}/this-page-does-not-exist/`);
if (missing.status !== 404) problems.push(`A missing page answered ${missing.status} instead of 404`);

console.log(`Checked ${pages.length} pages and ${links.size} other files on ${SITE}.\n`);
console.log(problems.length ? problems.map((p) => `- ${p}`).join('\n') : 'No problems found.');
process.exitCode = problems.length ? 1 : 0;
