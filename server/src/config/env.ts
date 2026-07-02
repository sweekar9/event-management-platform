import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  clientOrigin: (process.env.CLIENT_ORIGIN ?? 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  mongoUri: required('MONGODB_URI', 'mongodb://127.0.0.1:27017/event_platform'),
  jwtSecret: required('JWT_SECRET', 'change-me-to-a-long-random-secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  email: {
    transport: (process.env.EMAIL_TRANSPORT ?? 'console') as 'console' | 'smtp',
    from: process.env.EMAIL_FROM ?? 'Event Platform <no-reply@events.test>',
    smtp: {
      host: process.env.SMTP_HOST ?? '',
      port: Number(process.env.SMTP_PORT ?? 587),
      user: process.env.SMTP_USER ?? '',
      pass: process.env.SMTP_PASS ?? '',
    },
  },
  isProd: (process.env.NODE_ENV ?? 'development') === 'production',
};
