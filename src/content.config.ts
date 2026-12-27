import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// The env overrides let tests build against fixture content (tests/fixtures/blog-live).
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: process.env.PORTFOLIO_PROJECTS_DIR || './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number(),
    status: z.enum(['coming soon', 'staged', 'public']).default('coming soon'),
    repo: z.string().url().optional(),
  }),
});

const posts = defineCollection({
  loader: glob({ pattern: '*.md', base: process.env.PORTFOLIO_POSTS_DIR || './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    state: z.enum(['mock', 'interviewed', 'approved', 'live']),
  }),
});

export const collections = { projects, posts };
