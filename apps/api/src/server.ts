import type { Server } from 'node:http';
import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { env } from './config/env.js';

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = createApp();
  const server: Server = app.listen(env.PORT, () => {
    console.info(
      `[PetWorld API] Listening on http://localhost:${env.PORT} (${env.NODE_ENV})`,
    );
    console.info(
      `[PetWorld API] Health check: http://localhost:${env.PORT}/api/v1/health`,
    );
  });

  const shutdown = (signal: string) => {
    console.info(`[PetWorld API] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      console.info('[PetWorld API] Shutdown complete');
      process.exit(0);
    });

    setTimeout(() => {
      console.error('[PetWorld API] Forced shutdown after timeout');
      process.exit(1);
    }, 10_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((error: unknown) => {
  console.error('[PetWorld API] Fatal startup error:', error);
  process.exit(1);
});
