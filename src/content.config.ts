import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_IDS, TOPIC_IDS } from './lib/categories';

const faq = z.array(z.object({ q: z.string(), a: z.string() })).default([]);
// The contact band at the end of a page, worded for that page.
const cta = z.object({ heading: z.string(), text: z.string() });

const services = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/services' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    title: z.string().max(62),
    description: z.string().max(165),
    heading: z.string(),
    summary: z.string(),
    short: z.string(),
    includes: z.array(z.string()),
    icon: z.string(),
    problem: z.string(),
    solution: z.string(),
    steps: z.array(z.object({ name: z.string(), text: z.string() })).min(3),
    stack: z.array(z.string()),
    // Said plainly on the page when the experience is not from production.
    experience: z.string().optional(),
    work: z.array(z.string()).default([]),
    // Typical situations, shown as examples. Never a description of a real client.
    useCases: z.array(z.object({
      title: z.string(),
      situation: z.string(),
      risk: z.string(),
      approach: z.string(),
      outcome: z.string(),
    })).default([]),
    cta,
    faq,
  }),
});

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    category: z.enum(CATEGORY_IDS),
    kind: z.string(),
    title: z.string().max(62),
    description: z.string().max(165),
    summary: z.string(),
    // Short facts for the "At a glance" box: client type, role, environment, when.
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    stack: z.array(z.string()),
    // `architecture` is an interactive diagram (src/data/architectures.ts),
    // `diagram` a simple one (src/lib/diagrams.ts). Each project has one or the other.
    architecture: z.string().optional(),
    diagram: z.string().optional(),
    diagramCaption: z.string(),
    featured: z.boolean().default(false),
    topics: z.array(z.enum(TOPIC_IDS)).min(1),
    outcome: z.string(),
    // Before and after, only where it can be checked. No invented numbers.
    // `choices` compares my design with the usual shortcut, when there was no earlier system.
    resultsAs: z.enum(['before-after', 'choices']).default('before-after'),
    results: z.array(z.object({ area: z.string(), before: z.string(), after: z.string() })).default([]),
    handover: z.array(z.string()).default([]),
    repo: z.url().optional(),
    services: z.array(z.string()).default([]),
    cta: cta.optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string().max(62),
    heading: z.string(),
    description: z.string().max(165),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    service: z.string(),
    // Case studies the article draws on. The links go both ways.
    work: z.array(z.string()).default([]),
  }),
});

export const collections = { services, work, blog };
