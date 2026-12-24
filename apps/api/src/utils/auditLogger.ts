import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import type { AuthContext } from '@petworld/types';
import { AuditLog } from '../modules/audit/auditLog.model.js';

export async function recordAuditLog(params: {
  auth: AuthContext;
  action: string;
  entityType: string;
  entityId: string | mongoose.Types.ObjectId;
  metadata?: Record<string, unknown>;
  req?: Request;
  res?: Response;
}): Promise<void> {
  try {
    await AuditLog.create({
      actorId: new mongoose.Types.ObjectId(params.auth.userId),
      actorRole: params.auth.role,
      action: params.action,
      entityType: params.entityType,
      entityId:
        typeof params.entityId === 'string'
          ? new mongoose.Types.ObjectId(params.entityId)
          : params.entityId,
      metadata: params.metadata,
      ipAddress: params.req?.ip,
      requestId: params.res?.locals.requestId as string | undefined,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[AuditLog] Failed to record ${params.action}: ${message}`);
  }
}
