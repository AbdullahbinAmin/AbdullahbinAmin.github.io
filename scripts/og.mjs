// Renders the social share images in public/og/ from each page's own heading.
// Run after changing a heading: npm run build && npm run og && npm run build
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const dist = new URL('../dist/', import.meta.url);
const out = new URL('../public/og/', import.meta.url);
const b64 = async (path) => (await readFile(new URL(path, import.meta.url))).toString('base64');
const font = await b64('../src/assets/fonts/archivo-latin.woff2');
const photo = await b64('../src/assets/abdullah.jpg');

await mkdir(out, { recursive: true });
const pages = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('index.html') && !f.startsWith('privacy'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of pages) {
  const html = await readFile(new URL(file, dist), 'utf8');
  const name = html.match(/property="og:image" content="[^"]*\/og\/([^"]+)\.jpg"/)[1];
  const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
  await page.setContent(`<style>
    @font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:400 700;font-stretch:100% 116%}
    body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:76px 80px;background:#1a1210;color:#f5ebe0;font-family:A;display:flex;flex-direction:column;justify-content:space-between;border-bottom:14px solid #f3a63c}
    h1{margin:0;font-size:${heading.length > 44 ? 72 : 84}px;line-height:1.06;font-weight:650;font-stretch:112%;letter-spacing:-.02em;text-wrap:balance}
    div{display:flex;align-items:center;gap:28px;font-size:32px;line-height:1.35;color:#c9b6a8}
    img{width:112px;height:112px;border-radius:50%} b{color:#f5ebe0;font-weight:650;display:block}
  </style><h1>${heading}</h1><div><img src="data:image/jpeg;base64,${photo}"><p style="margin:0"><b>Abdullah bin Amin</b>Freelance DevOps engineer, abdullahbinamin.dev</p></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: new URL(`${name}.jpg`, out).pathname, type: 'jpeg', quality: 84 });
  console.log(name);
}
await browser.close();
