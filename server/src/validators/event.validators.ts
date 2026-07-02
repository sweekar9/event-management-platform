import { z } from 'zod';

export const createEventSchema = z.object({
  title: z.string().min(3).max(140),
  description: z.string().max(5000).default(''),
  venue: z.string().min(2).max(200),
  startsAt: z.coerce.date().refine((d) => d.getTime() > Date.now(), {
    message: 'startsAt must be in the future',
  }),
  capacity: z.number().int().min(1).max(1_000_000),
  price: z.number().min(0).default(0),
  status: z.enum(['draft', 'published']).default('draft'),
});

export const updateEventSchema = createEventSchema.partial().extend({
  status: z.enum(['draft', 'published', 'cancelled']).optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
