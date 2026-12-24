import mongoose, { Schema, type Types } from 'mongoose';
import type {
  AnimalGender,
  AnimalListingStatus,
  AnimalSpecies,
  AnimalTransportMode,
  MediaAsset,
  VeterinaryDocumentType,
} from '@petworld/types';
import {
  ANIMAL_GENDERS,
  ANIMAL_LISTING_STATUSES,
  ANIMAL_SPECIES,
  ANIMAL_TRANSPORT_MODES,
  VET_DOCUMENT_TYPES,
} from '@petworld/validators';
import { hasSellerRegistrationNumber } from './animal.compliance.js';

export interface AnimalVeterinaryDocument {
  _id?: Types.ObjectId;
  docType: VeterinaryDocumentType;
  title: string;
  fileUrl: string;
  publicId?: string;
  issuedBy?: string;
  issuedDate?: Date;
  verified: boolean;
}

export interface AnimalVaccinationRecord {
  vaccineName: string;
  administeredDate: Date;
  nextDueDate?: Date;
  veterinarianName: string;
  certificateUrl?: string;
}

export interface AnimalDocument {
  sellerId: Types.ObjectId;
  title: string;
  species: AnimalSpecies;
  breed: string;
  ageMonths: number;
  gender: AnimalGender;
  color?: string;
  weightKg?: number;
  description: string;
  photos: MediaAsset[];
  videos: MediaAsset[];
  healthInfo: {
    isMicrochipped: boolean;
    microchipId?: string;
    isNeutered: boolean;
    healthSummary: string;
    knownConditions: string[];
    lastVetCheckDate?: Date;
  };
  vaccinationRecords: AnimalVaccinationRecord[];
  veterinaryDocuments: AnimalVeterinaryDocument[];
  compliance: {
    petShopLicenseNumber?: string;
    breederRegistrationNumber?: string;
    stateCode: string;
    complianceCheckStatus: 'NOT_SUBMITTED' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
    wildlifeClearanceConfirmed: boolean;
    breederRegVerified: boolean;
    vetDocsVerified: boolean;
    welfareTransportVerified: boolean;
    reviewedBy?: Types.ObjectId;
    reviewedAt?: Date;
    rejectionReason?: string;
    reviewNotes?: string;
  };
  price: number;
  currency: 'INR';
  location: {
    city: string;
    state: string;
    pincode: string;
    addressLine?: string;
    coordinates?: {
      type: 'Point';
      coordinates: [number, number];
    };
  };
  transportOptions: AnimalTransportMode[];
  status: AnimalListingStatus;
  isPublished: boolean;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const mediaAssetSchema = new Schema<MediaAsset>(
  {
    url: { type: String, required: true, trim: true },
    publicId: { type: String, trim: true },
    caption: { type: String, trim: true },
  },
  { _id: false },
);

const vaccinationSchema = new Schema<AnimalVaccinationRecord>(
  {
    vaccineName: { type: String, required: true, trim: true },
    administeredDate: { type: Date, required: true },
    nextDueDate: { type: Date },
    veterinarianName: { type: String, required: true, trim: true },
    certificateUrl: { type: String, trim: true },
  },
  { _id: false },
);

const vetDocumentSchema = new Schema<AnimalVeterinaryDocument>({
  docType: { type: String, required: true, enum: VET_DOCUMENT_TYPES },
  title: { type: String, required: true, trim: true },
  fileUrl: { type: String, required: true, trim: true },
  publicId: { type: String, trim: true },
  issuedBy: { type: String, trim: true },
  issuedDate: { type: Date },
  verified: { type: Boolean, default: false },
});

const animalSchema = new Schema<AnimalDocument>(
  {
    sellerId: {
      type: Schema.Types.ObjectId,
      ref: 'Seller',
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    species: {
      type: String,
      required: true,
      enum: ANIMAL_SPECIES,
      index: true,
    },
    breed: { type: String, required: true, trim: true, maxlength: 100, index: true },
    ageMonths: { type: Number, required: true, min: 0, max: 360 },
    gender: { type: String, required: true, enum: ANIMAL_GENDERS },
    color: { type: String, trim: true, maxlength: 60 },
    weightKg: { type: Number, min: 0 },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    photos: {
      type: [mediaAssetSchema],
      validate: {
        validator: (arr: MediaAsset[]) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one photo is required',
      },
    },
    videos: { type: [mediaAssetSchema], default: [] },
    healthInfo: {
      isMicrochipped: { type: Boolean, default: false },
      microchipId: { type: String, trim: true },
      isNeutered: { type: Boolean, default: false },
      healthSummary: { type: String, required: true, trim: true },
      knownConditions: { type: [String], default: [] },
      lastVetCheckDate: { type: Date },
    },
    vaccinationRecords: { type: [vaccinationSchema], default: [] },
    veterinaryDocuments: { type: [vetDocumentSchema], default: [] },
    compliance: {
      petShopLicenseNumber: { type: String, trim: true },
      breederRegistrationNumber: { type: String, trim: true },
      stateCode: { type: String, required: true, uppercase: true, trim: true },
      complianceCheckStatus: {
        type: String,
        enum: ['NOT_SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED'],
        default: 'NOT_SUBMITTED',
      },
      wildlifeClearanceConfirmed: { type: Boolean, default: false },
      breederRegVerified: { type: Boolean, default: false },
      vetDocsVerified: { type: Boolean, default: false },
      welfareTransportVerified: { type: Boolean, default: false },
      reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      reviewedAt: { type: Date },
      rejectionReason: { type: String, trim: true },
      reviewNotes: { type: String, trim: true },
    },
    price: { type: Number, required: true, min: 1 },
    currency: { type: String, enum: ['INR'], default: 'INR' },
    location: {
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true, index: true },
      pincode: { type: String, required: true, trim: true },
      addressLine: { type: String, trim: true },
      coordinates: {
        type: {
          type: String,
          enum: ['Point'],
        },
        coordinates: {
          type: [Number],
        },
      },
    },
    transportOptions: {
      type: [String],
      enum: ANIMAL_TRANSPORT_MODES,
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one compliant handover or transport option is required',
      },
    },
    status: {
      type: String,
      enum: ANIMAL_LISTING_STATUSES,
      default: 'DRAFT',
      index: true,
    },
    isPublished: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date },
  },
  { timestamps: true },
);

// Hard invariant: never allow publishing an unverified commercial animal listing.
animalSchema.pre('validate', function enforcePublicationCompliance() {
  if (this.isPublished) {
    const c = this.compliance;
    const isVerified =
      this.status === 'APPROVED' &&
      c.complianceCheckStatus === 'APPROVED' &&
      c.wildlifeClearanceConfirmed &&
      c.breederRegVerified &&
      c.vetDocsVerified &&
      c.welfareTransportVerified &&
      hasSellerRegistrationNumber(c) &&
      this.veterinaryDocuments.length >= 1;

    if (!isVerified) {
      this.invalidate(
        'isPublished',
        'Commercial animal listings cannot be published without full admin compliance verification',
      );
    }
  }
});

animalSchema.index({ status: 1, isPublished: 1, species: 1, createdAt: -1 });
animalSchema.index({ sellerId: 1, status: 1, createdAt: -1 });
animalSchema.index({ 'location.city': 1, 'location.state': 1, isPublished: 1 });
animalSchema.index(
  { title: 'text', breed: 'text', description: 'text', 'location.city': 'text' },
  { name: 'animal_text_search' },
);
animalSchema.index(
  { 'location.coordinates': '2dsphere' },
  { sparse: true, name: 'animal_location_geo' },
);

export const Animal =
  (mongoose.models.Animal as mongoose.Model<AnimalDocument> | undefined) ??
  mongoose.model<AnimalDocument>('Animal', animalSchema);
