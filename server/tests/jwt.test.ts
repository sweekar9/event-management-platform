import { describe, it, expect } from 'vitest';
import { signToken, verifyToken } from '../src/utils/jwt.js';

describe('jwt utils', () => {
  it('round-trips a payload', () => {
    const token = signToken({ sub: 'user123', role: 'organizer' });
    const decoded = verifyToken(token);
    expect(decoded.sub).toBe('user123');
    expect(decoded.role).toBe('organizer');
  });

  it('rejects a tampered token', () => {
    const token = signToken({ sub: 'user123', role: 'attendee' });
    expect(() => verifyToken(token + 'x')).toThrow();
  });
});
