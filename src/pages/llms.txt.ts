import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE } from '../site.config.mjs';
import { abs } from '../lib/schema';

// Experimental: a plain summary for AI tools. Not a known ranking factor.
export const GET: APIRoute = async () => {
  const line = (path: string, name: string, text: string) => `- [${name}](${abs(path)}): ${text}`;
  const services = (await getCollection('services')).sort((a, b) => a.data.order - b.data.order);
  const work = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
  const blog = await getCollection('blog');
  const body = [
    `# ${SITE.name}`, '',
    `> ${SITE.role} in Lahore, Pakistan (UTC+5). Runs production AWS infrastructure, pipelines, databases and monitoring for a US-based software company. Open to remote roles and freelance projects.`, '',
    '## Services', ...services.map((s) => line(`/services/${s.id}/`, s.data.name, s.data.short)), '',
    '## Case studies', ...work.map((w) => line(`/work/${w.id}/`, w.data.name, `${w.data.kind}. ${w.data.summary}`)), '',
    '## Articles', ...blog.map((b) => line(`/blog/${b.id}/`, b.data.heading, b.data.description)), '',
    '## Contact', line('/contact/', 'Contact', `Free 15-minute health check. Email ${SITE.email}.`), '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
