import mongoose, { Schema, type Types } from 'mongoose';
import type { AdoptionStatus, ReviewDecision, UserRole } from '@petworld/types';
import { ADOPTION_APPLICATION_STATUSES } from '@petworld/validators';

export interface AdoptionApplicationStatusHistoryEntry {
  status: AdoptionStatus;
  changedBy: Types.ObjectId;
  role: UserRole;
  notes?: string;
  changedAt: Date;
}

export interface AdoptionApplicationDocument {
  adoptionId: Types.ObjectId;
  shelterId: Types.ObjectId;
  applicantId: Types.ObjectId;
  applicantInfo: {
    fullName: string;
    email: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
  };
  housingInfo: {
    homeType: 'APARTMENT' | 'INDEPENDENT_HOUSE' | 'VILLA' | 'FARMHOUSE' | 'OTHER';
    ownership: 'OWNED' | 'RENTED' | 'FAMILY_OWNED';
    hasFencedYard: boolean;
    landlordAllowsPets: boolean;
    householdAdults: number;
    householdChildren: number;
  };
  petExperience: {
    hasOwnedPetsBefore: boolean;
    currentPetsDescription?: string;
    hoursAlonePerDay: number;
    veterinaryReferenceName?: string;
    veterinaryReferencePhone?: string;
  };
  motivation: string;
  agreements: {
    homeVisitConsent: boolean;
    welfareCommitment: boolean;
    accurateInfoDeclaration: boolean;
  };
  status: AdoptionStatus;
  verification: {
    applicantIdVerified: boolean;
    addressVerified: boolean;
    homeCheckCompleted: boolean;
    vetReferenceChecked: boolean;
    verifiedBy?: Types.ObjectId;
    verifiedAt?: Date;
  };
  shelterReview: {
    decision?: ReviewDecision;
    reviewedBy?: Types.ObjectId;
    reviewedAt?: Date;
    notes?: string;
  };
  adminReview: {
    decision?: ReviewDecision;
    reviewedBy?: Types.ObjectId;
    reviewedAt?: Date;
    notes?: string;
  };
  statusHistory: AdoptionApplicationStatusHistoryEntry[];
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const statusHistorySchema = new Schema<AdoptionApplicationStatusHistoryEntry>(
  {
    status: { type: String, required: true, enum: ADOPTION_APPLICATION_STATUSES },
    changedBy: { type: Schema.Types.ObjectId, required: true },
    role: { type: String, required: true },
    notes: { type: String, trim: true },
    changedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const adoptionApplicationSchema = new Schema<AdoptionApplicationDocument>(
  {
    adoptionId: {
      type: Schema.Types.ObjectId,
      ref: 'Adoption',
      required: true,
      index: true,
    },
    shelterId: {
      type: Schema.Types.ObjectId,
      ref: 'Shelter',
      required: true,
      index: true,
    },
    applicantId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    applicantInfo: {
      fullName: { type: String, required: true, trim: true },
      email: { type: String, required: true, trim: true, lowercase: true },
      phone: { type: String, required: true, trim: true },
      address: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, trim: true },
      pincode: { type: String, required: true, trim: true },
    },
    housingInfo: {
      homeType: {
        type: String,
        required: true,
        enum: ['APARTMENT', 'INDEPENDENT_HOUSE', 'VILLA', 'FARMHOUSE', 'OTHER'],
      },
      ownership: {
        type: String,
        required: true,
        enum: ['OWNED', 'RENTED', 'FAMILY_OWNED'],
      },
      hasFencedYard: { type: Boolean, default: false },
      landlordAllowsPets: { type: Boolean, default: true },
      householdAdults: { type: Number, required: true, min: 1 },
      householdChildren: { type: Number, default: 0, min: 0 },
    },
    petExperience: {
      hasOwnedPetsBefore: { type: Boolean, required: true },
      currentPetsDescription: { type: String, trim: true },
      hoursAlonePerDay: { type: Number, required: true, min: 0, max: 24 },
      veterinaryReferenceName: { type: String, trim: true },
      veterinaryReferencePhone: { type: String, trim: true },
    },
    motivation: { type: String, required: true, trim: true, maxlength: 2000 },
    agreements: {
      homeVisitConsent: { type: Boolean, required: true },
      welfareCommitment: { type: Boolean, required: true },
      accurateInfoDeclaration: { type: Boolean, required: true },
    },
    status: {
      type: String,
      enum: ADOPTION_APPLICATION_STATUSES,
      default: 'SUBMITTED',
      index: true,
    },
    verification: {
      applicantIdVerified: { type: Boolean, default: false },
      addressVerified: { type: Boolean, default: false },
      homeCheckCompleted: { type: Boolean, default: false },
      vetReferenceChecked: { type: Boolean, default: false },
      verifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      verifiedAt: { type: Date },
    },
    shelterReview: {
      decision: { type: String, enum: ['APPROVED', 'REJECTED'] },
      reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      reviewedAt: { type: Date },
      notes: { type: String, trim: true },
    },
    adminReview: {
      decision: { type: String, enum: ['APPROVED', 'REJECTED'] },
      reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' },
      reviewedAt: { type: Date },
      notes: { type: String, trim: true },
    },
    statusHistory: { type: [statusHistorySchema], default: [] },
    completedAt: { type: Date },
  },
  { timestamps: true },
);

// Prevent duplicate active applications by the same user for the same pet.
adoptionApplicationSchema.index(
  { adoptionId: 1, applicantId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'] },
    },
    name: 'unique_active_adoption_application',
  },
);

adoptionApplicationSchema.index({ shelterId: 1, status: 1, createdAt: -1 });
adoptionApplicationSchema.index({ applicantId: 1, createdAt: -1 });

export const AdoptionApplication =
  (mongoose.models.AdoptionApplication as
    | mongoose.Model<AdoptionApplicationDocument>
    | undefined) ??
  mongoose.model<AdoptionApplicationDocument>(
    'AdoptionApplication',
    adoptionApplicationSchema,
  );
