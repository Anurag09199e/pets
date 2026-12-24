export type AnimalSpecies =
  | 'dog'
  | 'cat'
  | 'bird'
  | 'fish'
  | 'rabbit'
  | 'hamster'
  | 'guinea_pig'
  | 'turtle';

export type AnimalGender = 'MALE' | 'FEMALE' | 'UNKNOWN';

export type AnimalListingStatus =
  | 'DRAFT'
  | 'PENDING_COMPLIANCE'
  | 'APPROVED'
  | 'REJECTED'
  | 'RESERVED'
  | 'SOLD'
  | 'SUSPENDED';

export type AnimalTransportMode =
  | 'IN_PERSON_HANDOVER'
  | 'CERTIFIED_PET_TRANSPORT'
  | 'SELLER_COMPLIANT_DELIVERY';

export type VeterinaryDocumentType =
  | 'HEALTH_CERTIFICATE'
  | 'VACCINATION_RECORD'
  | 'MICROCHIP_CERTIFICATE'
  | 'BREEDER_REGISTRATION'
  | 'PET_SHOP_LICENSE'
  | 'PEDIGREE_RECORD'
  | 'OTHER';

export interface MediaAsset {
  url: string;
  publicId?: string;
  caption?: string;
}

export interface VaccinationRecord {
  vaccineName: string;
  administeredDate: string;
  nextDueDate?: string;
  veterinarianName: string;
  certificateUrl?: string;
}

export interface VeterinaryDocument {
  docType: VeterinaryDocumentType;
  title: string;
  fileUrl: string;
  publicId?: string;
  issuedBy?: string;
  issuedDate?: string;
  verified: boolean;
}

export interface AnimalHealthInfo {
  isMicrochipped: boolean;
  microchipId?: string;
  isNeutered: boolean;
  healthSummary: string;
  knownConditions: string[];
  lastVetCheckDate?: string;
}

export interface AnimalLocation {
  city: string;
  state: string;
  pincode: string;
  addressLine?: string;
  coordinates?: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export interface AnimalComplianceInfo {
  petShopLicenseNumber?: string;
  breederRegistrationNumber?: string;
  stateCode: string;
  complianceCheckStatus: 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
  wildlifeClearanceConfirmed: boolean;
  breederRegVerified: boolean;
  vetDocsVerified: boolean;
  welfareTransportVerified: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
  reviewNotes?: string;
}

export interface AnimalComplianceRules {
  permittedSpecies: readonly AnimalSpecies[];
  allowedTransportModes: readonly AnimalTransportMode[];
  requiredForSubmission: readonly string[];
  requiredForPublication: readonly string[];
  prohibitedNotice: string;
}
