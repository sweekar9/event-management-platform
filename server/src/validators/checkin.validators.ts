import { z } from 'zod';

export const checkInSchema = z.object({
  ticketCode: z.string().min(6).max(40),
});

export type CheckInInput = z.infer<typeof checkInSchema>;
