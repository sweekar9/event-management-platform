import { z } from 'zod';

export const createBookingSchema = z.object({
  eventId: z.string().length(24, 'Invalid event id'),
  quantity: z.number().int().min(1).max(10).default(1),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
