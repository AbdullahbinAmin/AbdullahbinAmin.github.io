// What kind of work a case study is. Shown on every card, so nobody mistakes a lab for client work.
export const CATEGORIES = {
  production: 'Production',
  'open-source': 'Open-source tool',
  assessment: 'Technical assessment',
  testing: 'Testing environment',
  lab: 'Training lab',
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_IDS = Object.keys(CATEGORIES) as [Category, ...Category[]];

/** Filters on the projects page. */
export const TOPICS = { aws: 'AWS', delivery: 'CI/CD', containers: 'Containers', monitoring: 'Monitoring', security: 'Security', linux: 'Linux', data: 'Databases', cost: 'Cost' } as const;
export type Topic = keyof typeof TOPICS;
export const TOPIC_IDS = Object.keys(TOPICS) as [Topic, ...Topic[]];
