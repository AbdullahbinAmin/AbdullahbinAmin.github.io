import { SITE } from '../site.config.mjs';

export const abs = (path: string) => new URL(path, SITE.url).href;
const PERSON = { '@id': `${SITE.url}/#person` };
const WEBSITE = { '@id': `${SITE.url}/#website` };

export const person = {
  '@type': 'Person',
  ...PERSON,
  name: SITE.name,
  jobTitle: ['DevOps Engineer', 'Cloud Engineer', 'Linux System Administrator'],
  description: 'DevOps and cloud engineer in Lahore, Pakistan. Runs production AWS infrastructure and teaches DevOps.',
  url: `${SITE.url}/`,
  image: abs('/images/abdullah.jpg'),
  email: `mailto:${SITE.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'University of Engineering and Technology, Lahore' },
    { '@type': 'EducationalOrganization', name: 'Al-Nafi International College' },
  ],
  knowsAbout: ['AWS', 'Docker', 'GitHub Actions', 'CI/CD', 'Linux administration', 'Nginx', 'Prometheus', 'Grafana', 'Kubernetes', 'Bash'],
  sameAs: [SITE.github, SITE.linkedin, SITE.youtube],
};

export const website = {
  '@type': 'WebSite',
  ...WEBSITE,
  url: `${SITE.url}/`,
  name: SITE.name,
  inLanguage: 'en',
  publisher: PERSON,
};

export const webPage = (path: string, name: string, description: string, type = 'WebPage') => ({
  '@type': type,
  '@id': abs(path),
  url: abs(path),
  name,
  description,
  isPartOf: WEBSITE,
  ...(type === 'ProfilePage' ? { mainEntity: PERSON } : { author: PERSON }),
});

export const service = (path: string, name: string, description: string) => ({
  '@type': 'Service',
  name,
  serviceType: name,
  description,
  url: abs(path),
  provider: PERSON,
});

export const article = (path: string, a: { heading: string; description: string; published: Date; updated?: Date }, image: string) => ({
  '@type': 'BlogPosting',
  headline: a.heading,
  description: a.description,
  datePublished: a.published.toISOString().slice(0, 10),
  dateModified: (a.updated ?? a.published).toISOString().slice(0, 10),
  image: abs(image),
  mainEntityOfPage: abs(path),
  author: PERSON,
  publisher: PERSON,
});

export const breadcrumbs = (items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});

export const creativeWork = (path: string, name: string, description: string, keywords: string[]) => ({
  '@type': 'TechArticle',
  headline: name,
  description,
  keywords: keywords.join(', '),
  url: abs(path),
  mainEntityOfPage: abs(path),
  author: PERSON,
});

export const faqPage = (path: string, items: { q: string; a: string }[]) => ({
  '@type': 'FAQPage',
  '@id': `${abs(path)}#faq`,
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
