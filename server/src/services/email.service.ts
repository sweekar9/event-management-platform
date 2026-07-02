import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env.js';

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  if (env.email.transport === 'smtp' && env.email.smtp.host) {
    transporter = nodemailer.createTransport({
      host: env.email.smtp.host,
      port: env.email.smtp.port,
      secure: env.email.smtp.port === 465,
      auth: env.email.smtp.user
        ? { user: env.email.smtp.user, pass: env.email.smtp.pass }
        : undefined,
    });
  } else {
    // Default: a JSON transport that never sends. Emails are printed to the log,
    // so the app runs with zero external configuration.
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

interface Mail {
  to: string;
  subject: string;
  text: string;
}

export async function sendMail(mail: Mail): Promise<void> {
  const info = await getTransporter().sendMail({ from: env.email.from, ...mail });
  if (env.email.transport !== 'smtp') {
    console.log(`[email] (not sent, console transport) -> ${mail.to}: ${mail.subject}`);
  }
  void info;
}

export async function sendBookingConfirmation(params: {
  to: string;
  attendeeName: string;
  eventTitle: string;
  eventWhen: string;
  ticketCode: string;
  quantity: number;
}): Promise<void> {
  await sendMail({
    to: params.to,
    subject: `Your ticket for ${params.eventTitle}`,
    text: [
      `Hi ${params.attendeeName},`,
      ``,
      `You're booked for ${params.eventTitle} on ${params.eventWhen}.`,
      `Tickets: ${params.quantity}`,
      `Ticket code: ${params.ticketCode}`,
      ``,
      `Show the QR code in your account at the door to check in.`,
    ].join('\n'),
  });
}
