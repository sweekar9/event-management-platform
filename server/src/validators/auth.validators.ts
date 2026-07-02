import { z } from 'zod';
import { ROLES } from '../models/User.js';

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  // Only 'organizer' or 'attendee' may self-register. 'admin' is seeded, never public.
  role: z.enum(['organizer', 'attendee']).default('attendee'),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

// Compile-time guard: keep the self-register roles a subset of all roles.
type _AssertRolesExist = Extract<(typeof ROLES)[number], 'organizer' | 'attendee'>;
