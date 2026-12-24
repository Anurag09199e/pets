import mongoose, { Schema, type Types } from 'mongoose';
import type {
  AdoptionCompatibility,
  AdoptionListingStatus,
  AdoptionLocation,
  AdoptionMedicalInfo,
  AnimalGender,
  AnimalSize,
  AnimalSpecies,
  MediaAsset,
} from '@petworld/types';
import {
  ADOPTION_LISTING_STATUSES,
  ANIMAL_GENDERS,
  ANIMAL_SIZES,
  ANIMAL_SPECIES,
} from '@petworld/validators';

// Separate Mongoose collection from commercial Animal sales —
// intentionally contains NO pricing, payment, or checkout fields.
export interface AdoptionDocument {
  shelterId: Types.ObjectId;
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
  adminApprovedBy?: Types.ObjectId;
  adminApprovedAt?: Date;
  rejectionReason?: string;
  adoptedByApplicationId?: Types.ObjectId;
  adoptedAt?: Date;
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

const adoptionSchema = new Schema<AdoptionDocument>(
  {
    shelterId: {
      type: Schema.Types.ObjectId,
      ref: 'Shelter',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    species: {
      type: String,
      required: true,
      enum: ANIMAL_SPECIES,
      index: true,
    },
    breed: { type: String, required: true, trim: true, maxlength: 100 },
    ageMonths: { type: Number, required: true, min: 0, max: 360 },
    gender: { type: String, required: true, enum: ANIMAL_GENDERS },
    size: { type: String, required: true, enum: ANIMAL_SIZES, index: true },
    temperament: { type: [String], default: [] },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    photos: {
      type: [mediaAssetSchema],
      validate: {
        validator: (arr: MediaAsset[]) => Array.isArray(arr) && arr.length >= 1,
        message: 'At least one photo is required',
      },
    },
    medicalInfo: {
      isVaccinated: { type: Boolean, default: false },
      vaccinationDetails: { type: String, trim: true },
      isNeutered: { type: Boolean, default: false },
      isMicrochipped: { type: Boolean, default: false },
      healthStatus: { type: String, required: true, trim: true },
      specialNeeds: { type: String, trim: true },
      medicalHistory: { type: String, trim: true },
      medicalDocumentUrls: { type: [String], default: [] },
    },
    compatibility: {
      goodWithKids: { type: Boolean },
      goodWithDogs: { type: Boolean },
      goodWithCats: { type: Boolean },
      apartmentFriendly: { type: Boolean },
    },
    location: {
      city: { type: String, required: true, trim: true, index: true },
      state: { type: String, required: true, trim: true, index: true },
      pincode: { type: String, required: true, trim: true },
      addressLine: { type: String, trim: true },
    },
    status: {
      type: String,
      enum: ADOPTION_LISTING_STATUSES,
      default: 'DRAFT',
      index: true,
    },
    adminApprovedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    adminApprovedAt: { type: Date },
    rejectionReason: { type: String, trim: true },
    adoptedByApplicationId: {
      type: Schema.Types.ObjectId,
      ref: 'AdoptionApplication',
    },
    adoptedAt: { type: Date },
  },
  { timestamps: true },
);

adoptionSchema.index({ status: 1, species: 1, createdAt: -1 });
adoptionSchema.index({ shelterId: 1, status: 1, createdAt: -1 });
adoptionSchema.index(
  { name: 'text', breed: 'text', description: 'text', 'location.city': 'text' },
  { name: 'adoption_text_search' },
);

export const Adoption =
  (mongoose.models.Adoption as mongoose.Model<AdoptionDocument> | undefined) ??
  mongoose.model<AdoptionDocument>('Adoption', adoptionSchema);
