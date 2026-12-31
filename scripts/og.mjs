// Renders the social share images in public/og/ from each page's own heading.
// Run after changing a heading: npm run build && npm run og && npm run build
import { mkdir, readFile, readdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const dist = new URL('../dist/', import.meta.url);
const out = new URL('../public/og/', import.meta.url);
const b64 = async (path) => (await readFile(new URL(path, import.meta.url))).toString('base64');
const font = await b64('../src/assets/fonts/geist-latin-wght-normal.woff2');
const photo = await b64('../src/assets/abdullah.jpg');

// The release line: blue while it ships, green once it is live.
const line = `<svg width="1200" height="60" viewBox="0 0 1200 60"><path d="M0 30H900" stroke="#3b82f6" stroke-width="5"/><path d="M900 30H1200" stroke="#22c55e" stroke-width="5"/>${[90, 360, 630].map((x) => `<circle cx="${x}" cy="30" r="14" fill="#050810" stroke="#3b82f6" stroke-width="6"/>`).join('')}<circle cx="900" cy="30" r="17" fill="#22c55e"/></svg>`;
await mkdir(out, { recursive: true });
const pages = (await readdir(dist, { recursive: true })).filter((f) => f.endsWith('index.html') && !f.startsWith('privacy'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of pages) {
  const html = await readFile(new URL(file, dist), 'utf8');
  const name = html.match(/property="og:image" content="[^"]*\/og\/([^"]+)\.jpg"/)[1];
  const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1];
  await page.setContent(`<style>
    @font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900}
    body{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:76px 80px;background:#050810;color:#f8fafc;font-family:A;display:flex;flex-direction:column;justify-content:space-between}
    h1{margin:0;font-size:${heading.length > 44 ? 72 : 84}px;line-height:1.06;font-weight:600;letter-spacing:-.04em;text-wrap:balance}
    div{display:flex;align-items:center;gap:28px;font-size:32px;line-height:1.35;color:#94a3b8}
    img{width:112px;height:112px;border-radius:18px} b{color:#f8fafc;font-weight:600;display:block} svg{margin:0 -80px;flex:none}
  </style><h1>${heading}</h1>${line}<div><img src="data:image/jpeg;base64,${photo}"><p style="margin:0"><b>Abdullah bin Amin</b>DevOps &amp; Cloud Engineer, abdullahbinamin.dev</p></div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: new URL(`${name}.jpg`, out).pathname, type: 'jpeg', quality: 84 });
  console.log(name);
}
await page.setViewportSize({ width: 180, height: 180 });
await page.setContent(`<style>body{margin:0}svg{width:180px;height:180px;display:block}</style>${await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')}`);
await page.screenshot({ path: new URL('../public/images/apple-touch-icon.png', import.meta.url).pathname });
await browser.close();
