import { createApiClient } from '@petworld/api-client';
import type {
  AdoptionCompatibility,
  AdoptionListingStatus,
  AdoptionLocation,
  AdoptionMedicalInfo,
  AnimalComplianceRules,
  AnimalGender,
  AnimalHealthInfo,
  AnimalListingStatus,
  AnimalLocation,
  AnimalSize,
  AnimalSpecies,
  AnimalTransportMode,
  MediaAsset,
  PaginatedData,
  ProductCategoryItem,
  ProductItem,
  VaccinationRecord,
  VeterinaryDocument,
} from '@petworld/types';

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1';

export const apiClient = createApiClient({ baseUrl: API_BASE_URL });

export interface AnimalListingItem {
  _id: string;
  sellerId: string;
  title: string;
  species: AnimalSpecies;
  breed: string;
  ageMonths: number;
  gender: AnimalGender;
  color?: string;
  weightKg?: number;
  description: string;
  photos: MediaAsset[];
  videos?: MediaAsset[];
  healthInfo: AnimalHealthInfo;
  vaccinationRecords: VaccinationRecord[];
  veterinaryDocuments: VeterinaryDocument[];
  compliance: {
    stateCode: string;
    complianceCheckStatus: string;
    wildlifeClearanceConfirmed: boolean;
    breederRegVerified: boolean;
    vetDocsVerified: boolean;
    welfareTransportVerified: boolean;
  };
  price: number;
  currency: 'INR';
  location: AnimalLocation;
  transportOptions: AnimalTransportMode[];
  status: AnimalListingStatus;
  isPublished: boolean;
  createdAt: string;
}

export interface AdoptionListingItem {
  _id: string;
  shelterId: string;
  name: string;
  species: AnimalSpecies;
  breed: string;
  ageMonths: number;
  gender: AnimalGender;
  size: AnimalSize;
  temperament: string[];
  description: string;
  photos: MediaAsset[];
  medicalInfo: AdoptionMedicalInfo;
  compatibility: AdoptionCompatibility;
  location: AdoptionLocation;
  status: AdoptionListingStatus;
  createdAt: string;
}

function toQueryString(params: Record<string, string | number | undefined>) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') {
      sp.set(key, String(value));
    }
  });
  const str = sp.toString();
  return str ? `?${str}` : '';
}

export const petworldApi = {
  getHealth: (signal?: AbortSignal) => apiClient.getHealth(signal),

  listCategories: (signal?: AbortSignal) =>
    apiClient.request<ProductCategoryItem[]>('/categories', { signal }),

  listProducts: (
    params: {
      page?: number;
      limit?: number;
      category?: string;
      subcategory?: string;
      brand?: string;
      search?: string;
      minPrice?: number;
      maxPrice?: number;
      sortBy?: string;
    },
    signal?: AbortSignal,
  ) =>
    apiClient.request<PaginatedData<ProductItem>>(
      `/products${toQueryString(params)}`,
      { signal },
    ),

  getProductByIdOrSlug: (idOrSlug: string, signal?: AbortSignal) =>
    apiClient.request<ProductItem>(`/products/${encodeURIComponent(idOrSlug)}`, {
      signal,
    }),

  getAnimalComplianceRules: (signal?: AbortSignal) =>
    apiClient.request<AnimalComplianceRules>('/animals/compliance-rules', {
      signal,
    }),

  listAnimals: (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      species?: string;
      gender?: string;
      city?: string;
      maxPrice?: number;
      sortBy?: string;
      sortOrder?: string;
    },
    signal?: AbortSignal,
  ) =>
    apiClient.request<PaginatedData<AnimalListingItem>>(
      `/animals${toQueryString(params)}`,
      { signal },
    ),

  getAnimalById: (id: string, signal?: AbortSignal) =>
    apiClient.request<AnimalListingItem>(`/animals/${id}`, { signal }),

  listAdoptions: (
    params: {
      page?: number;
      limit?: number;
      search?: string;
      species?: string;
      gender?: string;
      size?: string;
      city?: string;
    },
    signal?: AbortSignal,
  ) =>
    apiClient.request<PaginatedData<AdoptionListingItem>>(
      `/adoption${toQueryString(params)}`,
      { signal },
    ),

  getAdoptionById: (id: string, signal?: AbortSignal) =>
    apiClient.request<AdoptionListingItem>(`/adoption/${id}`, { signal }),

  submitAdoptionApplication: (
    adoptionId: string,
    payload: Record<string, unknown>,
  ) =>
    apiClient.request(`/adoption/${adoptionId}/applications`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export function formatAge(months: number): string {
  if (months < 1) return 'Under 1 mo';
  if (months < 12) return `${months} mo${months === 1 ? '' : 's'}`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return rem === 0 ? `${years} yr${years === 1 ? '' : 's'}` : `${years}y ${rem}m`;
}
