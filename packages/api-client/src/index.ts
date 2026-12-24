import type { ApiResponse, HealthStatusData } from '@petworld/types';

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => string | null | undefined;
}

export class ApiClientError extends Error {
  public readonly statusCode: number;
  public readonly details?: ApiResponse['errors'];

  constructor(
    message: string,
    statusCode: number,
    details?: ApiResponse['errors'],
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function createApiClient(config: ApiClientConfig) {
  const normalizedBaseUrl = config.baseUrl.replace(/\/+$/, '');

  async function request<T>(
    path: string,
    options: RequestInit = {},
  ): Promise<ApiResponse<T>> {
    const token = config.getAccessToken?.();
    const headers = new Headers(options.headers);

    if (!headers.has('Content-Type') && options.body) {
      headers.set('Content-Type', 'application/json');
    }
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const url = `${normalizedBaseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

    if (!response.ok || !payload) {
      throw new ApiClientError(
        payload?.message ?? `Request failed with status ${response.status}`,
        response.status,
        payload?.errors,
      );
    }

    return payload;
  }

  return {
    getHealth: (signal?: AbortSignal) =>
      request<HealthStatusData>('/health', { method: 'GET', signal }),
    request,
  };
}
