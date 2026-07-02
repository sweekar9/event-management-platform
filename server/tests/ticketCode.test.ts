import { describe, it, expect } from 'vitest';
import { generateTicketCode } from '../src/utils/ticketCode.js';

describe('generateTicketCode', () => {
  it('matches the TKT-XXXX-XXXX-XX format', () => {
    expect(generateTicketCode()).toMatch(/^TKT-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  });

  it('produces distinct codes', () => {
    const codes = new Set(Array.from({ length: 200 }, () => generateTicketCode()));
    expect(codes.size).toBe(200);
  });
});
