import { randomBytes } from 'node:crypto';

// Human-readable, collision-resistant ticket code, e.g. TKT-9F3A-2201-B7C4.
export function generateTicketCode(): string {
  const raw = randomBytes(5).toString('hex').toUpperCase(); // 10 hex chars
  return `TKT-${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 10)}${raw.slice(0, 2)}`;
}
