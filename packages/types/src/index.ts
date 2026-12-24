export * from './animal.js';
export * from './adoption.js';
export * from './product.js';

export type UserRole =
  | 'CUSTOMER'
  | 'SELLER'
  | 'SHELTER'
  | 'SERVICE_PROVIDER'
  | 'DELIVERY_PARTNER'
  | 'ADMIN'
  | 'SUPER_ADMIN';

export type AdoptionStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'COMPLETED';

export type DeliveryMode = 'SELLER_MANAGED' | 'PETWORLD_MANAGED';

export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export type DatabaseConnectionState =
  | 'disconnected'
  | 'connected'
  | 'connecting'
  | 'disconnecting';

export interface AuthContext {
  userId: string;
  role: UserRole;
  email?: string;
  sellerId?: string;
  shelterId?: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface PaginatedData<T> {
  items: T[];
  pagination: PaginationMeta;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ApiErrorDetail[];
  requestId?: string;
  timestamp: string;
}

export interface HealthStatusData {
  service: string;
  status: 'ok' | 'degraded';
  environment: string;
  version: string;
  uptimeSeconds: number;
  database: {
    status: DatabaseConnectionState;
    configured: boolean;
  };
}
