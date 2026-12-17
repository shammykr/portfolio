import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { categories } from './data/catalog';

const categoryKeys = Object.keys(categories) as [keyof typeof categories, ...(keyof typeof categories)[]];

// Featured case studies. One Markdown file per project in src/content/projects/.
// The schema is checked at build time, so a typo in front matter fails the build
// instead of shipping a broken card.
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().max(220),
    order: z.number().int(),
    /** GitHub repo name under the profile user, or omitted for private work. */
    repo: z.string().optional(),
    demo: z.url().optional(),
    stack: z.array(z.string()).min(1),
    categories: z.array(z.enum(categoryKeys)).min(1),
    /** Two to four headline numbers or facts shown on the card. */
    highlights: z.array(z.object({ value: z.string(), label: z.string() })).min(2).max(4),
    status: z.enum(['shipped', 'in-progress', 'in-production']).default('shipped'),
    role: z.string().optional(),
    period: z.string().optional(),
  }),
});

export const collections = { projects };
