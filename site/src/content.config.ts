import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    date: z.coerce.date(),
    // What kind of post it is (see src/lib/kinds.ts).
    kind: z.enum(['work', 'compete', 'build', 'learn', 'teach', 'organise', 'life']).default('life'),
    // Topic pages this post shows up on (see src/lib/topics.ts).
    topics: z.array(z.string()).default([]),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
