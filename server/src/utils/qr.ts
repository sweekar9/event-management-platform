import QRCode from 'qrcode';

// Renders a ticket code as a QR data URL (PNG) suitable for <img src>.
export async function ticketQrDataUrl(ticketCode: string): Promise<string> {
  return QRCode.toDataURL(ticketCode, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 240,
    color: { dark: '#0f1b2d', light: '#ffffff' },
  });
}
