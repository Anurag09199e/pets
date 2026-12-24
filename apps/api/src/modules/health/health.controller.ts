import type { Request, Response } from 'express';
import type { HealthStatusData } from '@petworld/types';
import { getDatabaseStatus } from '../../config/database.js';
import { env } from '../../config/env.js';
import { sendSuccess } from '../../utils/apiResponse.js';

export function getHealth(_req: Request, res: Response): void {
  const database = getDatabaseStatus();
  const isHealthy = database.status === 'connected';

  const payload: HealthStatusData = {
    service: 'petworld-api',
    status: isHealthy ? 'ok' : 'degraded',
    environment: env.NODE_ENV,
    version: env.APP_VERSION,
    uptimeSeconds: Math.floor(process.uptime()),
    database,
  };

  sendSuccess(res, {
    statusCode: 200,
    message: isHealthy
      ? 'PetWorld API is healthy'
      : 'PetWorld API is running with degraded database connectivity',
    data: payload,
  });
}
