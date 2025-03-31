import { z } from 'zod';

// We're keeping a simple non-relational schema here.
// IRL, you will have a schema for your data models.
export const docSchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
  create_at: z.number(),
});

export type Doc = z.infer<typeof docSchema>;
