// Builds public/Abdullah-bin-Amin-Resume.pdf from src/data and the case studies.
// This is the public edition: no employer name and no phone number. Run it after changing either.
import { readFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { SITE } from '../src/site.config.mjs';
import { CERTIFICATIONS, EDUCATION, HEADLINE, IN_PROGRESS, ROLES } from '../src/data/profile.ts';
import { SKILL_GROUPS } from '../src/data/skills.ts';

const at = (p) => new URL(p, import.meta.url);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const font = (await readFile(at('../src/assets/fonts/geist-latin-wght-normal.woff2'))).toString('base64');
const projects = await Promise.all(['contractor-directory', 'ecommerce-uae', 'erp-platform', 'central-monitoring', 'aws-cost-cleanup'].map(async (id) => {
  const t = await readFile(at(`../src/content/work/${id}.md`), 'utf8');
  const get = (k) => t.match(new RegExp(`^${k}: "?(.*?)"?$`, 'm'))[1];
  return { id, name: get('name'), summary: get('summary') };
}));
const names = (level) => SKILL_GROUPS.map((g) => [g.name, g.skills.filter((s) => s.level === level).map((s) => s.name)]).filter(([, l]) => l.length);
const link = (href, text) => `<a href="${href}">${text}</a>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${SITE.name}, ${esc(HEADLINE)}</title><style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${font});font-weight:100 900}
@page{size:A4;margin:14mm 16mm} *{box-sizing:border-box} body{margin:0;font:400 9.6pt/1.45 G,sans-serif;color:#111827}
h1{font-size:23pt;letter-spacing:-.035em;line-height:1;margin:0;font-weight:650} .role{font-size:12pt;color:#0e7490;font-weight:550;margin:5pt 0 4pt}
h2{font-size:11.5pt;margin:12pt 0 5pt;padding-bottom:2.500pt;border-bottom:.8pt solid #94a3b8;font-weight:650;break-after:avoid} h3{font-size:10pt;margin:0;font-weight:650}
p{margin:0 0 3pt} ul{margin:2pt 0 0;padding-left:12pt} li{margin-bottom:1.500pt} a{color:#0e7490;text-decoration:none} article{margin-bottom:7pt;break-inside:avoid} .row{display:flex;justify-content:space-between;gap:12pt} .m{color:#4b5563}
</style></head><body>
<h1>${SITE.name}</h1><p class="role">${esc(HEADLINE)}</p>
<p>Lahore, Pakistan (UTC+5), open to remote roles. ${link(`mailto:${SITE.email}`, SITE.email)} | ${link('https://abdullahbinamin.dev', 'abdullahbinamin.dev')} | ${link(SITE.linkedin, SITE.linkedin.replace('https://www.', ''))} | ${link(SITE.github, SITE.github.replace('https://', ''))}</p>
<h2>Summary</h2><p>DevOps engineer who runs production AWS and Linux infrastructure for a US-based software company as its only DevOps engineer: networks, CI/CD, Docker, databases, backups, monitoring and cost. Also teaches DevOps part-time.</p>
<h2>Skills used in production</h2>${names('production').map(([g, l]) => `<p><b>${esc(g)}:</b> ${esc(l.join(', '))}</p>`).join('')}
<p><b>Labs, teaching or in progress:</b> ${esc(names('practice').flatMap(([, l]) => l).join(', '))}</p>
<h2>Experience</h2>${ROLES.map((r) => `<article><div class="row"><h3>${esc(r.title)}, ${esc(r.org)}</h3><span class="m">${r.from} to ${r.to.replace('Present', 'present')}</span></div><p class="m">${r.place}</p><ul>${r.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></article>`).join('')}
<h2>Selected projects</h2>${projects.map((p) => `<article><h3>${link(`https://abdullahbinamin.dev/work/${p.id}/`, esc(p.name))}</h3><p>${esc(p.summary)}</p></article>`).join('')}
<h2>Education</h2>${EDUCATION.map((e) => `<article><div class="row"><h3>${esc(e.title)}</h3><span class="m">${e.when}</span></div><p>${esc(e.org)}. ${esc(e.note)}</p></article>`).join('')}
<h2>Certifications</h2>${CERTIFICATIONS.map((c) => `<p><b>${esc(c.title)}</b>. ${esc(c.note)}</p>`).join('')}
<p class="m">Studying for, not yet earned: ${esc(IN_PROGRESS.join('; '))}.</p>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.pdf({ path: at(`../public${SITE.resume}`).pathname, preferCSSPageSize: true, tagged: true, outline: true });
await browser.close();
console.log(`public${SITE.resume}`);
