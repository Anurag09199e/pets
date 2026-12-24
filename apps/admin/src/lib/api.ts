import { createApiClient } from '@petworld/api-client';
import type {
  AnimalComplianceRules,
  PaginatedData,
  ProductCategoryItem,
  ProductItem,
} from '@petworld/types';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1';

export const apiClient = createApiClient({ baseUrl: API_BASE_URL });

export interface AdminAnimalRow {
  _id: string;
  title: string;
  species: string;
  breed: string;
  price: number;
  status: string;
  location: { city: string; state: string };
  compliance: { complianceCheckStatus: string };
  createdAt: string;
}

export interface AdminAdoptionRow {
  _id: string;
  name: string;
  species: string;
  breed: string;
  size: string;
  status: string;
  location: { city: string; state: string };
  createdAt: string;
}

export const adminApi = {
  getHealth: (signal?: AbortSignal) => apiClient.getHealth(signal),
  getComplianceRules: (signal?: AbortSignal) =>
    apiClient.request<AnimalComplianceRules>('/animals/compliance-rules', {
      signal,
    }),
  listPublicAnimals: (signal?: AbortSignal) =>
    apiClient.request<PaginatedData<AdminAnimalRow>>('/animals?limit=20', {
      signal,
    }),
  listPublicAdoptions: (signal?: AbortSignal) =>
    apiClient.request<PaginatedData<AdminAdoptionRow>>('/adoption?limit=20', {
      signal,
    }),
  listCategories: (signal?: AbortSignal) =>
    apiClient.request<ProductCategoryItem[]>('/categories', { signal }),
  listProducts: (params?: { page?: number; limit?: number; search?: string; category?: string }, signal?: AbortSignal) => {
    const sp = new URLSearchParams();
    if (params?.page) sp.set('page', String(params.page));
    if (params?.limit) sp.set('limit', String(params.limit));
    if (params?.search) sp.set('search', params.search);
    if (params?.category) sp.set('category', params.category);
    const qs = sp.toString();
    return apiClient.request<PaginatedData<ProductItem>>(
      `/products${qs ? `?${qs}` : ''}`,
      { signal },
    );
  },
};
