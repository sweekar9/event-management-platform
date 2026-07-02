import { describe, it, expect } from 'vitest';
import { registerSchema } from '../src/validators/auth.validators.js';
import { createEventSchema } from '../src/validators/event.validators.js';
import { createBookingSchema } from '../src/validators/booking.validators.js';

describe('registerSchema', () => {
  it('defaults role to attendee', () => {
    const parsed = registerSchema.parse({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    expect(parsed.role).toBe('attendee');
  });

  it('rejects a short password', () => {
    expect(() =>
      registerSchema.parse({ name: 'X Y', email: 'a@b.com', password: 'short' }),
    ).toThrow();
  });

  it('does not allow self-registering as admin', () => {
    expect(() =>
      registerSchema.parse({
        name: 'Sneaky',
        email: 'a@b.com',
        password: 'password123',
        role: 'admin',
      }),
    ).toThrow();
  });
});

describe('createEventSchema', () => {
  it('rejects an event in the past', () => {
    expect(() =>
      createEventSchema.parse({
        title: 'Old Event',
        venue: 'Somewhere',
        startsAt: '2000-01-01T00:00:00.000Z',
        capacity: 10,
      }),
    ).toThrow();
  });
});

describe('createBookingSchema', () => {
  it('defaults quantity to 1', () => {
    const parsed = createBookingSchema.parse({ eventId: 'a'.repeat(24) });
    expect(parsed.quantity).toBe(1);
  });

  it('rejects a malformed event id', () => {
    expect(() => createBookingSchema.parse({ eventId: 'nope' })).toThrow();
  });
});
