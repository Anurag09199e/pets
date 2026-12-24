import type { AnimalGender, AnimalSpecies, MediaAsset } from './animal.js';

export type AdoptionListingStatus =
  | 'DRAFT'
  | 'PENDING_APPROVAL'
  | 'AVAILABLE'
  | 'ON_HOLD'
  | 'ADOPTED'
  | 'WITHDRAWN';

export type AnimalSize = 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE';

export type ReviewDecision = 'APPROVED' | 'REJECTED';

export interface AdoptionMedicalInfo {
  isVaccinated: boolean;
  vaccinationDetails?: string;
  isNeutered: boolean;
  isMicrochipped: boolean;
  healthStatus: string;
  specialNeeds?: string;
  medicalHistory?: string;
  medicalDocumentUrls: string[];
}

export interface AdoptionCompatibility {
  goodWithKids?: boolean;
  goodWithDogs?: boolean;
  goodWithCats?: boolean;
  apartmentFriendly?: boolean;
}

export interface AdoptionLocation {
  city: string;
  state: string;
  pincode: string;
  addressLine?: string;
}

export interface ApplicantVerification {
  applicantIdVerified: boolean;
  addressVerified: boolean;
  homeCheckCompleted: boolean;
  vetReferenceChecked: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface AdoptionReviewRecord {
  decision?: ReviewDecision;
  reviewedBy?: string;
  reviewedAt?: string;
  notes?: string;
}

export interface AdoptionListingSummary {
  _id: string;
  shelterId: string;
  name: string;
  species: AnimalSpecies;
  breed: string;
  ageMonths: number;
  gender: AnimalGender;
  size: AnimalSize;
  photos: MediaAsset[];
  location: AdoptionLocation;
  status: AdoptionListingStatus;
}
