import { describe, it, expect } from 'vitest';
import { ticketQrDataUrl } from '../src/utils/qr.js';

describe('ticketQrDataUrl', () => {
  it('returns a PNG data URL', async () => {
    const url = await ticketQrDataUrl('TKT-1234-5678-9ABC');
    expect(url.startsWith('data:image/png;base64,')).toBe(true);
  });
});
