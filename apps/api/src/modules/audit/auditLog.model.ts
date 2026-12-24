import mongoose, { Schema, type Types } from 'mongoose';
import type { UserRole } from '@petworld/types';

export interface AuditLogDocument {
  actorId: Types.ObjectId;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId: Types.ObjectId;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
  requestId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const auditLogSchema = new Schema<AuditLogDocument>(
  {
    actorId: { type: Schema.Types.ObjectId, required: true, index: true },
    actorRole: {
      type: String,
      required: true,
      enum: [
        'CUSTOMER',
        'SELLER',
        'SHELTER',
        'SERVICE_PROVIDER',
        'DELIVERY_PARTNER',
        'ADMIN',
        'SUPER_ADMIN',
      ],
    },
    action: { type: String, required: true, trim: true, index: true },
    entityType: { type: String, required: true, trim: true, index: true },
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    metadata: { type: Schema.Types.Mixed },
    ipAddress: { type: String, trim: true },
    requestId: { type: String, trim: true },
  },
  { timestamps: true },
);

auditLogSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

export const AuditLog =
  (mongoose.models.AuditLog as mongoose.Model<AuditLogDocument> | undefined) ??
  mongoose.model<AuditLogDocument>('AuditLog', auditLogSchema);
