import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { abs } from '../lib/schema';

// Kept at /sitemap.xml, the address search engines already know.
export const GET: APIRoute = async () => {
  const pages = ['/', '/services/', '/work/', '/blog/', '/about/', '/contact/', '/privacy/'].map((p) => ({ p, d: '' }));
  for (const s of await getCollection('services')) pages.push({ p: `/services/${s.id}/`, d: '' });
  for (const w of await getCollection('work')) pages.push({ p: `/work/${w.id}/`, d: '' });
  for (const b of await getCollection('blog')) pages.push({ p: `/blog/${b.id}/`, d: (b.data.updated ?? b.data.published).toISOString().slice(0, 10) });
  const urls = pages.map(({ p, d }) => `  <url><loc>${abs(p)}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml' } });
};
