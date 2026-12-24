import { z } from 'zod';
import {
  ANIMAL_GENDERS,
  ANIMAL_SPECIES,
  httpsOrHttpUrlSchema,
  mediaAssetSchema,
} from './animal.validators.js';

export const ADOPTION_LISTING_STATUSES = [
  'DRAFT',
  'PENDING_APPROVAL',
  'AVAILABLE',
  'ON_HOLD',
  'ADOPTED',
  'WITHDRAWN',
] as const;

export const ADOPTION_APPLICATION_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'APPROVED',
  'REJECTED',
  'WITHDRAWN',
  'COMPLETED',
] as const;

export const ANIMAL_SIZES = ['SMALL', 'MEDIUM', 'LARGE', 'EXTRA_LARGE'] as const;

export const adoptionMedicalInfoSchema = z.object({
  isVaccinated: z.boolean().default(false),
  vaccinationDetails: z.string().trim().max(1000).optional(),
  isNeutered: z.boolean().default(false),
  isMicrochipped: z.boolean().default(false),
  healthStatus: z.string().trim().min(5).max(1500),
  specialNeeds: z.string().trim().max(1000).optional(),
  medicalHistory: z.string().trim().max(3000).optional(),
  medicalDocumentUrls: z.array(httpsOrHttpUrlSchema).max(15).default([]),
});

export const adoptionCompatibilitySchema = z
  .object({
    goodWithKids: z.boolean().optional(),
    goodWithDogs: z.boolean().optional(),
    goodWithCats: z.boolean().optional(),
    apartmentFriendly: z.boolean().optional(),
  })
  .default({});

export const adoptionLocationSchema = z.object({
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Pincode must be a 6-digit Indian postal code'),
  addressLine: z.string().trim().max(300).optional(),
});

// Intentionally contains NO price, discount, or checkout fields —
// Pet adoption is strictly separate from commercial animal sales.
export const createAdoptionListingSchema = z.object({
  name: z.string().trim().min(2).max(80),
  species: z.enum(ANIMAL_SPECIES),
  breed: z.string().trim().min(2).max(100),
  ageMonths: z.coerce.number().int().min(0).max(360),
  gender: z.enum(ANIMAL_GENDERS),
  size: z.enum(ANIMAL_SIZES),
  temperament: z.array(z.string().trim().min(2).max(40)).max(12).default([]),
  description: z.string().trim().min(20).max(4000),
  photos: z.array(mediaAssetSchema).min(1, 'At least one photo is required').max(12),
  medicalInfo: adoptionMedicalInfoSchema,
  compatibility: adoptionCompatibilitySchema,
  location: adoptionLocationSchema,
});

export const updateAdoptionListingSchema = createAdoptionListingSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const reviewAdoptionListingSchema = z
  .object({
    decision: z.enum(['AVAILABLE', 'ON_HOLD', 'DRAFT', 'WITHDRAWN']),
    rejectionReason: z.string().trim().min(5).max(1000).optional(),
    notes: z.string().trim().max(1500).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.decision === 'DRAFT' && !data.rejectionReason) {
      ctx.addIssue({
        code: 'custom',
        path: ['rejectionReason'],
        message: 'rejectionReason is required when returning a listing to DRAFT',
      });
    }
  });

export const createAdoptionApplicationSchema = z.object({
  applicantInfo: z.object({
    fullName: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(200),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, 'Phone number must be 10 to 15 digits'),
    address: z.string().trim().min(5).max(300),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    pincode: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Pincode must be a 6-digit Indian postal code'),
  }),
  housingInfo: z.object({
    homeType: z.enum(['APARTMENT', 'INDEPENDENT_HOUSE', 'VILLA', 'FARMHOUSE', 'OTHER']),
    ownership: z.enum(['OWNED', 'RENTED', 'FAMILY_OWNED']),
    hasFencedYard: z.boolean().default(false),
    landlordAllowsPets: z.boolean().default(true),
    householdAdults: z.coerce.number().int().min(1).max(20),
    householdChildren: z.coerce.number().int().min(0).max(20).default(0),
  }),
  petExperience: z.object({
    hasOwnedPetsBefore: z.boolean(),
    currentPetsDescription: z.string().trim().max(1000).optional(),
    hoursAlonePerDay: z.coerce.number().min(0).max(24),
    veterinaryReferenceName: z.string().trim().max(120).optional(),
    veterinaryReferencePhone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{10,15}$/, 'Phone number must be 10 to 15 digits')
      .optional(),
  }),
  motivation: z.string().trim().min(20).max(2000),
  agreements: z.object({
    homeVisitConsent: z.literal(true, {
      error: 'Consent to a home visit/verification check is required',
    }),
    welfareCommitment: z.literal(true, {
      error: 'Commitment to lifelong animal welfare is required',
    }),
    accurateInfoDeclaration: z.literal(true, {
      error: 'Declaration of accurate information is required',
    }),
  }),
});

export const reviewAdoptionApplicationSchema = z.object({
  action: z.enum(['START_REVIEW', 'APPROVE', 'REJECT']),
  verification: z
    .object({
      applicantIdVerified: z.boolean().optional(),
      addressVerified: z.boolean().optional(),
      homeCheckCompleted: z.boolean().optional(),
      vetReferenceChecked: z.boolean().optional(),
    })
    .optional(),
  notes: z.string().trim().max(1500).optional(),
});

export const adoptionQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().trim().max(150).optional(),
  species: z.enum(ANIMAL_SPECIES).optional(),
  breed: z.string().trim().max(100).optional(),
  gender: z.enum(ANIMAL_GENDERS).optional(),
  size: z.enum(ANIMAL_SIZES).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  status: z.enum(ADOPTION_LISTING_STATUSES).optional(),
});

export const adoptionApplicationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(ADOPTION_APPLICATION_STATUSES).optional(),
  adoptionId: z
    .string()
    .regex(/^[a-fA-F0-9]{24}$/, 'Invalid identifier format')
    .optional(),
});
