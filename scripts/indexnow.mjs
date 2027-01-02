// Tells Bing and other IndexNow search engines which pages changed. Google does not use IndexNow.
// Usage: node scripts/indexnow.mjs [--dry-run] <changed files...>. The deploy workflow passes the files.
const SITE = 'https://abdullahbinamin.dev';
// Not a secret: the protocol needs this key to be public at /<key>.txt.
const KEY = 'e592197315ffa2c1baad804929c32d54';

const args = process.argv.slice(2);
const dry = args.includes('--dry-run');
const urls = new Set();
for (const file of args) {
  const entry = file.match(/^src\/content\/(blog|services|work)\/(.+)\.md$/);
  if (entry) { urls.add(`${SITE}/${entry[1]}/${entry[2]}/`); urls.add(`${SITE}/${entry[1]}/`); }
  const page = file.match(/^src\/pages\/(index|about|contact|services\/index|work\/index|blog\/index)\.astro$/);
  if (page) urls.add(`${SITE}/${page[1].replace(/index$/, '')}`.replace(/([^/])$/, '$1/'));
}
if (!urls.size) { console.log('No page content changed, nothing to submit.'); process.exit(0); }

// Skip pages that were deleted or are not live yet.
const live = [];
for (const url of urls) if ((await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000) })).status === 200) live.push(url);
console.log(live.join('\n') || 'None of the changed pages is live.');
if (dry || !live.length) process.exit(0);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: live }),
  signal: AbortSignal.timeout(30000),
});
console.log(`IndexNow answered ${res.status}`);
if (!res.ok) process.exit(1);
