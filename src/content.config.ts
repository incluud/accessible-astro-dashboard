import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    lead: z.string(),
    status: z.enum(['In progress', 'In review']),
    milestone: z.string(),
    nextStep: z.string(),
    order: z.number().int().positive(),
  }),
})

export const collections = { projects }
