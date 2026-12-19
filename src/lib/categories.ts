// What kind of work a case study is. Shown on every card, so nobody mistakes a lab for client work.
export const CATEGORIES = {
  production: 'Production work',
  'open-source': 'Open-source tool',
  assessment: 'Technical assessment',
  lab: 'Training lab',
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_IDS = Object.keys(CATEGORIES) as [Category, ...Category[]];
