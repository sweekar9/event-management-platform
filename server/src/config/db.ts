import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  console.log(`[db] connected to ${redact(env.mongoUri)}`);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}

// Never log credentials that may be embedded in the connection string.
function redact(uri: string): string {
  return uri.replace(/\/\/([^@]+)@/, '//***@');
}
