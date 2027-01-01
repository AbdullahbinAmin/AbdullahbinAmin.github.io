// Runs Lighthouse against the built site and fails when a score drops below its budget.
import { mkdir, writeFile } from 'node:fs/promises';
import { preview } from 'astro';
import { chromium } from '@playwright/test';
import { launch } from 'chrome-launcher';
import lighthouse, { desktopConfig } from 'lighthouse';

const budget = { performance: 0.95, accessibility: 1, 'best-practices': 0.95, seo: 1 };
const paths = ['/', '/services/ci-cd-docker/', '/work/contractor-directory/', '/work/private-database/', '/work/mail-dashboard/', '/blog/open-edx-eks-troubleshooting/', '/contact/'];
// Name pages to test only those: npm run lighthouse -- / /contact/
if (process.argv.length > 2) paths.splice(0, paths.length, ...process.argv.slice(2));
const outDir = new URL('../.lighthouse/', import.meta.url);
await mkdir(outDir, { recursive: true });

const server = await preview({ logLevel: 'error', server: { port: 4399 } });
const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
const rows = [];
let failed = false;
for (const path of paths) {
  for (const form of ['mobile', 'desktop']) {
    const { lhr } = await lighthouse(`http://localhost:${server.port}${path}`,
      { port: chrome.port, onlyCategories: Object.keys(budget) }, form === 'desktop' ? desktopConfig : undefined);
    const scores = Object.fromEntries(Object.keys(budget).map((k) => [k, lhr.categories[k].score]));
    const errors = Object.values(lhr.audits).filter((a) => a.id === 'errors-in-console').flatMap((a) => a.details?.items ?? []);
    for (const e of errors) console.log(`  ${path} ${form}: ${e.description}`);
    const low = Object.keys(budget).filter((k) => scores[k] < budget[k]);
    if (low.length) {
      failed = true;
      for (const a of Object.values(lhr.audits)) if (a.score !== null && a.score < 0.9) console.log(`  ${path} ${form}: ${a.id} ${a.displayValue ?? ''}`);
    }
    rows.push({ path, form, ...Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, Math.round(v * 100)])),
      LCP: lhr.audits['largest-contentful-paint'].displayValue, TBT: lhr.audits['total-blocking-time'].displayValue,
      CLS: lhr.audits['cumulative-layout-shift'].displayValue, KiB: Math.round(lhr.audits['total-byte-weight'].numericValue / 1024) });
  }
}
console.table(rows);
await writeFile(new URL('summary.json', outDir), JSON.stringify(rows, null, 2));
await chrome.kill();
await server.stop();
process.exit(failed ? 1 : 0);
