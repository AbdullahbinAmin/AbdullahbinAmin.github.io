import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const faq = z.array(z.object({ q: z.string(), a: z.string() })).default([]);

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
    work: z.array(z.string()).default([]),
    faq,
  }),
});

const work = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/work' }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    kind: z.string(),
    title: z.string().max(62),
    description: z.string().max(165),
    summary: z.string(),
    stack: z.array(z.string()),
    diagram: z.string(),
    diagramCaption: z.string(),
    repo: z.url().optional(),
    services: z.array(z.string()).default([]),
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
  }),
});

export const collections = { services, work, blog };
