import dns from 'dns';
import mongoose from 'mongoose';
import { env } from './env.js';

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);

let isConnected = false;

export async function connectMongo(): Promise<void> {
  if (isConnected) return;

  const uri = env.MONGO_URI;

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 30000,
      family: 4, 
    });

    isConnected = true;
    console.log('[MongoDB] Connected successfully');
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[MongoDB] Connection failed: ${message}`);

    setTimeout(() => { void connectMongo(); }, 10_000);
    return;
  }

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
    console.warn('[MongoDB] Disconnected — retrying...');
    setTimeout(() => { void connectMongo(); }, 5_000);
  });

  mongoose.connection.on('error', (err: Error) => {
    console.error('[MongoDB] Connection error:', err.message);
    isConnected = false;
  });
}

export async function isMongoHealthy(): Promise<boolean> {
  return mongoose.connection.readyState === 1;
}

export { mongoose };
