import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

/** Index for the search dialog. */
export const GET: APIRoute = async () => {
  const byOrder = (a: { data: { order: number } }, b: { data: { order: number } }) => a.data.order - b.data.order;
  const page = (name: string, href: string, words = '') => ({ name, hint: 'Page', href, words });
  const items = [
    page('Projects', '/work/', 'case studies work'), page('Services', '/services/', 'hire freelance'), page('About', '/about/', 'experience education'),
    page('Contact', '/contact/', 'email form hire'), page('Blog', '/blog/', 'articles'),
    page('Run the deployment simulation', '/#pipeline', 'ci cd pipeline demo'), page('Try the monitoring demo', '/#monitoring', 'incident grafana dashboard'),
    page('Skills map', '/#skills', 'technologies tools'), page('Certifications and education', '/#certifications'), page('Terminal', '/#about', 'shell command line'),
    ...(await getCollection('work')).sort(byOrder).map((w) => ({ name: w.data.name, hint: 'Project', href: `/work/${w.id}/`, words: w.data.stack.join(' ') })),
    ...(await getCollection('services')).sort(byOrder).map((s) => ({ name: s.data.name, hint: 'Service', href: `/services/${s.id}/`, words: s.data.short })),
    ...(await getCollection('blog')).map((b) => ({ name: b.data.heading, hint: 'Article', href: `/blog/${b.id}/`, words: b.data.description })),
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
};
