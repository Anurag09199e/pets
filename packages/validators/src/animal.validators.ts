import { z } from 'zod';

export const ANIMAL_SPECIES = [
  'dog',
  'cat',
  'bird',
  'fish',
  'rabbit',
  'hamster',
  'guinea_pig',
  'turtle',
] as const;

export const ANIMAL_GENDERS = ['MALE', 'FEMALE', 'UNKNOWN'] as const;

export const ANIMAL_LISTING_STATUSES = [
  'DRAFT',
  'PENDING_COMPLIANCE',
  'APPROVED',
  'REJECTED',
  'RESERVED',
  'SOLD',
  'SUSPENDED',
] as const;

export const ANIMAL_TRANSPORT_MODES = [
  'IN_PERSON_HANDOVER',
  'CERTIFIED_PET_TRANSPORT',
  'SELLER_COMPLIANT_DELIVERY',
] as const;

export const VET_DOCUMENT_TYPES = [
  'HEALTH_CERTIFICATE',
  'VACCINATION_RECORD',
  'MICROCHIP_CERTIFICATE',
  'BREEDER_REGISTRATION',
  'PET_SHOP_LICENSE',
  'PEDIGREE_RECORD',
  'OTHER',
] as const;

export const httpsOrHttpUrlSchema = z
  .string()
  .trim()
  .url('Must be a valid URL')
  .refine(
    (url) => url.startsWith('https://') || url.startsWith('http://'),
    'URL must use http or https protocol',
  );

export const mediaAssetSchema = z.object({
  url: httpsOrHttpUrlSchema,
  publicId: z.string().trim().max(200).optional(),
  caption: z.string().trim().max(200).optional(),
});

export const vaccinationRecordSchema = z.object({
  vaccineName: z.string().trim().min(2).max(120),
  administeredDate: z.coerce.date(),
  nextDueDate: z.coerce.date().optional(),
  veterinarianName: z.string().trim().min(2).max(120),
  certificateUrl: httpsOrHttpUrlSchema.optional(),
});

export const veterinaryDocumentSchema = z.object({
  docType: z.enum(VET_DOCUMENT_TYPES),
  title: z.string().trim().min(2).max(150),
  fileUrl: httpsOrHttpUrlSchema,
  publicId: z.string().trim().max(200).optional(),
  issuedBy: z.string().trim().max(150).optional(),
  issuedDate: z.coerce.date().optional(),
});

export const animalHealthInfoSchema = z.object({
  isMicrochipped: z.boolean().default(false),
  microchipId: z.string().trim().max(64).optional(),
  isNeutered: z.boolean().default(false),
  healthSummary: z.string().trim().min(10).max(2000),
  knownConditions: z.array(z.string().trim().min(1).max(120)).max(20).default([]),
  lastVetCheckDate: z.coerce.date().optional(),
});

export const animalLocationSchema = z.object({
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Pincode must be a 6-digit Indian postal code'),
  addressLine: z.string().trim().max(300).optional(),
  coordinates: z
    .object({
      type: z.literal('Point').default('Point'),
      coordinates: z.tuple([
        z.number().min(-180).max(180),
        z.number().min(-90).max(90),
      ]),
    })
    .optional(),
});

export const complianceRegistrationSchema = z.object({
  petShopLicenseNumber: z.string().trim().min(3).max(80).optional(),
  breederRegistrationNumber: z.string().trim().min(3).max(80).optional(),
  stateCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, 'stateCode must be a 2-letter state code (e.g. KA, MH, DL)'),
});

export const createAnimalListingSchema = z.object({
  title: z.string().trim().min(5).max(140),
  species: z.enum(ANIMAL_SPECIES),
  breed: z.string().trim().min(2).max(100),
  ageMonths: z.coerce.number().int().min(0).max(360),
  gender: z.enum(ANIMAL_GENDERS),
  color: z.string().trim().max(60).optional(),
  weightKg: z.coerce.number().positive().max(200).optional(),
  description: z.string().trim().min(20).max(4000),
  photos: z.array(mediaAssetSchema).min(1, 'At least one photo is required').max(12),
  videos: z.array(mediaAssetSchema).max(4).default([]),
  healthInfo: animalHealthInfoSchema,
  vaccinationRecords: z.array(vaccinationRecordSchema).max(30).default([]),
  veterinaryDocuments: z.array(veterinaryDocumentSchema).max(20).default([]),
  complianceRegistration: complianceRegistrationSchema,
  price: z.coerce.number().positive('Price must be greater than 0').max(5_000_000),
  location: animalLocationSchema,
  transportOptions: z
    .array(z.enum(ANIMAL_TRANSPORT_MODES))
    .min(1, 'At least one compliant handover or transport mode is required'),
});

export const updateAnimalListingSchema = createAnimalListingSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const reviewAnimalComplianceSchema = z
  .object({
    decision: z.enum(['APPROVED', 'REJECTED', 'SUSPENDED']),
    wildlifeClearanceConfirmed: z.boolean().optional(),
    breederRegVerified: z.boolean().optional(),
    vetDocsVerified: z.boolean().optional(),
    welfareTransportVerified: z.boolean().optional(),
    verifiedDocumentIds: z.array(z.string().trim()).optional(),
    rejectionReason: z.string().trim().min(5).max(1000).optional(),
    reviewNotes: z.string().trim().max(2000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.decision === 'APPROVED') {
      if (!data.wildlifeClearanceConfirmed) {
        ctx.addIssue({
          code: 'custom',
          path: ['wildlifeClearanceConfirmed'],
          message: 'Wildlife clearance must be confirmed before approval',
        });
      }
      if (!data.breederRegVerified) {
        ctx.addIssue({
          code: 'custom',
          path: ['breederRegVerified'],
          message:
            'Pet shop or breeder registration must be verified before approval',
        });
      }
      if (!data.vetDocsVerified) {
        ctx.addIssue({
          code: 'custom',
          path: ['vetDocsVerified'],
          message: 'Veterinary documents must be verified before approval',
        });
      }
      if (!data.welfareTransportVerified) {
        ctx.addIssue({
          code: 'custom',
          path: ['welfareTransportVerified'],
          message:
            'Compliant handover or live animal transport arrangement must be verified before approval',
        });
      }
    }
    if (
      (data.decision === 'REJECTED' || data.decision === 'SUSPENDED') &&
      !data.rejectionReason
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['rejectionReason'],
        message: 'rejectionReason is required when rejecting or suspending a listing',
      });
    }
  });

export const animalQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  search: z.string().trim().max(150).optional(),
  species: z.enum(ANIMAL_SPECIES).optional(),
  breed: z.string().trim().max(100).optional(),
  gender: z.enum(ANIMAL_GENDERS).optional(),
  city: z.string().trim().max(100).optional(),
  state: z.string().trim().max(100).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  status: z.enum(ANIMAL_LISTING_STATUSES).optional(),
  sortBy: z
    .enum(['createdAt', 'price', 'ageMonths'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
