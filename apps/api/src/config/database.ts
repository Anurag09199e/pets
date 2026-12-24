import mongoose from 'mongoose';
import type { DatabaseConnectionState } from '@petworld/types';
import { env } from './env.js';

const readyStateMap: Record<number, DatabaseConnectionState> = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

function registerConnectionListeners(): void {
  if (listenersRegistered) return;
  listenersRegistered = true;

  mongoose.connection.on('connected', () => {
    console.info('[MongoDB] Connected successfully');
  });

  mongoose.connection.on('error', (error: unknown) => {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[MongoDB] Connection error: ${message}`);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected');
  });
}

export async function connectDatabase(): Promise<boolean> {
  registerConnectionListeners();

  if (!env.MONGODB_URI) {
    console.warn(
      '[MongoDB] MONGODB_URI is not set. Starting API without a database connection.',
    );
    return false;
  }

  try {
    await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[MongoDB] Initial connection failed: ${message}`);
    if (env.isProduction) {
      throw error;
    }
    console.warn(
      '[MongoDB] Continuing in development mode with degraded health status.',
    );
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseStatus(): {
  status: DatabaseConnectionState;
  configured: boolean;
} {
  return {
    status: readyStateMap[mongoose.connection.readyState] ?? 'disconnected',
    configured: Boolean(env.MONGODB_URI),
  };
}
