import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import type { AdoptionStatus, AuthContext } from '@petworld/types';
import { isAdminRole } from '../../middlewares/auth.js';
import { AppError } from '../../utils/appError.js';
import { recordAuditLog } from '../../utils/auditLogger.js';
import { buildPaginationMeta, escapeRegex } from '../../utils/pagination.js';
import { assertNotProhibitedWildlife } from '../animals/animal.compliance.js';
import { Adoption } from './adoption.model.js';
import {
  assertAdoptionTransition,
  resolveApplicationStatusAfterReview,
} from './adoption.stateMachine.js';
import { AdoptionApplication } from './adoptionApplication.model.js';

type AdoptionListQuery = {
  page: number;
  limit: number;
  search?: string;
  species?: string;
  breed?: string;
  gender?: string;
  size?: string;
  city?: string;
  state?: string;
  status?: string;
};

type ApplicationListQuery = {
  page: number;
  limit: number;
  status?: AdoptionStatus;
  adoptionId?: string;
};

type ReviewPayload = {
  action: 'START_REVIEW' | 'APPROVE' | 'REJECT';
  verification?: {
    applicantIdVerified?: boolean;
    addressVerified?: boolean;
    homeCheckCompleted?: boolean;
    vetReferenceChecked?: boolean;
  };
  notes?: string;
};

function resolveShelterObjectId(auth: AuthContext): mongoose.Types.ObjectId {
  return new mongoose.Types.ObjectId(auth.shelterId ?? auth.userId);
}

function buildListingFilter(
  query: AdoptionListQuery,
  base: Record<string, unknown>,
) {
  const filter: Record<string, unknown> = { ...base };
  if (query.species) filter.species = query.species;
  if (query.breed) filter.breed = new RegExp(escapeRegex(query.breed), 'i');
  if (query.gender) filter.gender = query.gender;
  if (query.size) filter.size = query.size;
  if (query.city) filter['location.city'] = new RegExp(`^${escapeRegex(query.city)}$`, 'i');
  if (query.state) filter['location.state'] = new RegExp(`^${escapeRegex(query.state)}$`, 'i');
  if (query.search) filter.$text = { $search: query.search };
  return filter;
}

export async function listPublicAdoptions(query: AdoptionListQuery) {
  const filter = buildListingFilter(query, { status: 'AVAILABLE' });
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Adoption.find(filter)
      .select('-location.addressLine -rejectionReason')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Adoption.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function listShelterAdoptions(
  auth: AuthContext,
  query: AdoptionListQuery,
) {
  const base: Record<string, unknown> = { shelterId: resolveShelterObjectId(auth) };
  if (query.status) base.status = query.status;

  const filter = buildListingFilter(query, base);
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Adoption.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Adoption.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function listAdminAdoptions(query: AdoptionListQuery) {
  const base: Record<string, unknown> = {};
  if (query.status) base.status = query.status;

  const filter = buildListingFilter(query, base);
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Adoption.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Adoption.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getAdoptionById(id: string, auth?: AuthContext) {
  const listing = await Adoption.findById(id).lean();
  if (!listing) {
    throw new AppError('Adoption listing not found', 404);
  }

  const isOwner =
    auth &&
    auth.role === 'SHELTER' &&
    listing.shelterId.toString() === resolveShelterObjectId(auth).toString();
  const isAdmin = auth && isAdminRole(auth.role);

  if (listing.status === 'AVAILABLE') {
    if (isOwner || isAdmin) return listing;
    const { location: { addressLine: _addr, ...publicLocation }, ...rest } = listing;
    return { ...rest, location: publicLocation };
  }

  if (!isOwner && !isAdmin) {
    throw new AppError('Adoption listing not found', 404);
  }

  return listing;
}

export async function createAdoptionListing(
  auth: AuthContext,
  payload: Record<string, unknown>,
  req: Request,
  res: Response,
) {
  assertNotProhibitedWildlife({
    species: String(payload.species ?? ''),
    breed: String(payload.breed ?? ''),
    title: String(payload.name ?? ''),
  });

  const listing = await Adoption.create({
    ...payload,
    shelterId: resolveShelterObjectId(auth),
    status: 'DRAFT',
  });

  await recordAuditLog({
    auth,
    action: 'ADOPTION_LISTING_CREATED',
    entityType: 'Adoption',
    entityId: listing._id,
    metadata: { name: listing.name, species: listing.species },
    req,
    res,
  });

  return listing;
}

export async function updateAdoptionListing(
  id: string,
  auth: AuthContext,
  payload: Record<string, unknown>,
  req: Request,
  res: Response,
) {
  const listing = await Adoption.findById(id);
  if (!listing) {
    throw new AppError('Adoption listing not found', 404);
  }

  const isOwner =
    auth.role === 'SHELTER' &&
    listing.shelterId.toString() === resolveShelterObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('You do not have permission to edit this adoption listing', 403);
  }

  if (listing.status === 'ADOPTED') {
    throw new AppError('Adopted pet listings cannot be modified', 409);
  }

  assertNotProhibitedWildlife({
    species: String(payload.species ?? listing.species),
    breed: String(payload.breed ?? listing.breed),
    title: String(payload.name ?? listing.name),
  });

  Object.assign(listing, payload);
  await listing.save();

  await recordAuditLog({
    auth,
    action: 'ADOPTION_LISTING_UPDATED',
    entityType: 'Adoption',
    entityId: listing._id,
    metadata: { updatedFields: Object.keys(payload) },
    req,
    res,
  });

  return listing;
}

export async function submitAdoptionForApproval(
  id: string,
  auth: AuthContext,
  req: Request,
  res: Response,
) {
  const listing = await Adoption.findById(id);
  if (!listing) {
    throw new AppError('Adoption listing not found', 404);
  }

  const isOwner =
    listing.shelterId.toString() === resolveShelterObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('You do not have permission to submit this listing', 403);
  }

  if (listing.status !== 'DRAFT') {
    throw new AppError(
      `Only DRAFT adoption listings can be submitted (current status: ${listing.status})`,
      409,
    );
  }

  listing.status = 'PENDING_APPROVAL';
  listing.rejectionReason = undefined;
  await listing.save();

  await recordAuditLog({
    auth,
    action: 'ADOPTION_LISTING_SUBMITTED',
    entityType: 'Adoption',
    entityId: listing._id,
    req,
    res,
  });

  return listing;
}

export async function adminReviewAdoptionListing(
  id: string,
  auth: AuthContext,
  payload: {
    decision: 'AVAILABLE' | 'ON_HOLD' | 'DRAFT' | 'WITHDRAWN';
    rejectionReason?: string;
    notes?: string;
  },
  req: Request,
  res: Response,
) {
  const listing = await Adoption.findById(id);
  if (!listing) {
    throw new AppError('Adoption listing not found', 404);
  }

  if (listing.status === 'ADOPTED') {
    throw new AppError('Adopted pet listings cannot be changed', 409);
  }

  listing.status = payload.decision;
  if (payload.decision === 'AVAILABLE') {
    listing.adminApprovedBy = new mongoose.Types.ObjectId(auth.userId);
    listing.adminApprovedAt = new Date();
    listing.rejectionReason = undefined;
  } else if (payload.rejectionReason) {
    listing.rejectionReason = payload.rejectionReason;
  }

  await listing.save();

  await recordAuditLog({
    auth,
    action: `ADOPTION_LISTING_ADMIN_${payload.decision}`,
    entityType: 'Adoption',
    entityId: listing._id,
    metadata: { rejectionReason: payload.rejectionReason, notes: payload.notes },
    req,
    res,
  });

  return listing;
}

export async function deleteAdoptionListing(
  id: string,
  auth: AuthContext,
  req: Request,
  res: Response,
) {
  const listing = await Adoption.findById(id);
  if (!listing) {
    throw new AppError('Adoption listing not found', 404);
  }

  const isOwner =
    auth.role === 'SHELTER' &&
    listing.shelterId.toString() === resolveShelterObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('You do not have permission to delete this listing', 403);
  }

  if (listing.status === 'ADOPTED') {
    throw new AppError('Completed adoption records cannot be deleted', 409);
  }

  await Adoption.deleteOne({ _id: listing._id });

  await recordAuditLog({
    auth,
    action: 'ADOPTION_LISTING_DELETED',
    entityType: 'Adoption',
    entityId: listing._id,
    metadata: { previousStatus: listing.status },
    req,
    res,
  });
}

// =========================================================================
// Adoption Applications (NO checkout / NO cart — formal verification flow)
// =========================================================================

export async function createAdoptionApplication(
  adoptionId: string,
  auth: AuthContext,
  payload: Record<string, unknown>,
  req: Request,
  res: Response,
) {
  const listing = await Adoption.findById(adoptionId).lean();
  if (!listing) {
    throw new AppError('Adoption listing not found', 404);
  }

  if (listing.status !== 'AVAILABLE') {
    throw new AppError(
      'Applications are only accepted for AVAILABLE adoption listings',
      409,
    );
  }

  const applicantObjectId = new mongoose.Types.ObjectId(auth.userId);

  const existing = await AdoptionApplication.findOne({
    adoptionId: listing._id,
    applicantId: applicantObjectId,
    status: { $in: ['SUBMITTED', 'UNDER_REVIEW', 'APPROVED'] },
  }).lean();

  if (existing) {
    throw new AppError(
      'You already have an active adoption application for this pet',
      409,
    );
  }

  try {
    const application = await AdoptionApplication.create({
      ...payload,
      adoptionId: listing._id,
      shelterId: listing.shelterId,
      applicantId: applicantObjectId,
      status: 'SUBMITTED',
      statusHistory: [
        {
          status: 'SUBMITTED',
          changedBy: applicantObjectId,
          role: auth.role,
          notes: 'Application submitted by applicant',
          changedAt: new Date(),
        },
      ],
    });

    await recordAuditLog({
      auth,
      action: 'ADOPTION_APPLICATION_SUBMITTED',
      entityType: 'AdoptionApplication',
      entityId: application._id,
      metadata: { adoptionId: listing._id.toString() },
      req,
      res,
    });

    return application;
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code?: number }).code === 11000
    ) {
      throw new AppError(
        'You already have an active adoption application for this pet',
        409,
      );
    }
    throw error;
  }
}

export async function listMyAdoptionApplications(
  auth: AuthContext,
  query: ApplicationListQuery,
) {
  const filter: Record<string, unknown> = {
    applicantId: new mongoose.Types.ObjectId(auth.userId),
  };
  if (query.status) filter.status = query.status;

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    AdoptionApplication.find(filter)
      .populate('adoptionId', 'name species breed ageMonths gender photos location status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    AdoptionApplication.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function listShelterAdoptionApplications(
  auth: AuthContext,
  query: ApplicationListQuery,
) {
  const filter: Record<string, unknown> = {};
  if (!isAdminRole(auth.role)) {
    filter.shelterId = resolveShelterObjectId(auth);
  }
  if (query.status) filter.status = query.status;
  if (query.adoptionId) {
    filter.adoptionId = new mongoose.Types.ObjectId(query.adoptionId);
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    AdoptionApplication.find(filter)
      .populate('adoptionId', 'name species breed status location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    AdoptionApplication.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function listAdminAdoptionApplications(query: ApplicationListQuery) {
  const filter: Record<string, unknown> = {};
  if (query.status) filter.status = query.status;
  if (query.adoptionId) {
    filter.adoptionId = new mongoose.Types.ObjectId(query.adoptionId);
  }

  const skip = (query.page - 1) * query.limit;
  const [items, total] = await Promise.all([
    AdoptionApplication.find(filter)
      .populate('adoptionId', 'name species breed status shelterId location')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    AdoptionApplication.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getAdoptionApplicationById(
  applicationId: string,
  auth: AuthContext,
) {
  const application = await AdoptionApplication.findById(applicationId)
    .populate('adoptionId', 'name species breed ageMonths gender size photos location status')
    .lean();

  if (!application) {
    throw new AppError('Adoption application not found', 404);
  }

  const isApplicant = application.applicantId.toString() === auth.userId;
  const isShelterOwner =
    auth.role === 'SHELTER' &&
    application.shelterId.toString() === resolveShelterObjectId(auth).toString();
  const isAdmin = isAdminRole(auth.role);

  if (!isApplicant && !isShelterOwner && !isAdmin) {
    throw new AppError('You do not have permission to view this application', 403);
  }

  return application;
}

export async function withdrawAdoptionApplication(
  applicationId: string,
  auth: AuthContext,
  req: Request,
  res: Response,
) {
  const application = await AdoptionApplication.findById(applicationId);
  if (!application) {
    throw new AppError('Adoption application not found', 404);
  }

  if (application.applicantId.toString() !== auth.userId) {
    throw new AppError('Only the applicant can withdraw this application', 403);
  }

  assertAdoptionTransition(application.status, 'WITHDRAWN');

  application.status = 'WITHDRAWN';
  application.statusHistory.push({
    status: 'WITHDRAWN',
    changedBy: new mongoose.Types.ObjectId(auth.userId),
    role: auth.role,
    notes: 'Withdrawn by applicant',
    changedAt: new Date(),
  });
  await application.save();

  await recordAuditLog({
    auth,
    action: 'ADOPTION_APPLICATION_WITHDRAWN',
    entityType: 'AdoptionApplication',
    entityId: application._id,
    req,
    res,
  });

  return application;
}

function applyVerificationUpdates(
  application: mongoose.Document & {
    verification: {
      applicantIdVerified: boolean;
      addressVerified: boolean;
      homeCheckCompleted: boolean;
      vetReferenceChecked: boolean;
      verifiedBy?: mongoose.Types.ObjectId;
      verifiedAt?: Date;
    };
  },
  verification: ReviewPayload['verification'],
  reviewerId: mongoose.Types.ObjectId,
) {
  if (!verification) return;
  if (verification.applicantIdVerified !== undefined) {
    application.verification.applicantIdVerified = verification.applicantIdVerified;
  }
  if (verification.addressVerified !== undefined) {
    application.verification.addressVerified = verification.addressVerified;
  }
  if (verification.homeCheckCompleted !== undefined) {
    application.verification.homeCheckCompleted = verification.homeCheckCompleted;
  }
  if (verification.vetReferenceChecked !== undefined) {
    application.verification.vetReferenceChecked = verification.vetReferenceChecked;
  }
  application.verification.verifiedBy = reviewerId;
  application.verification.verifiedAt = new Date();
}

export async function shelterReviewAdoptionApplication(
  applicationId: string,
  auth: AuthContext,
  payload: ReviewPayload,
  req: Request,
  res: Response,
) {
  const application = await AdoptionApplication.findById(applicationId);
  if (!application) {
    throw new AppError('Adoption application not found', 404);
  }

  const isShelterOwner =
    application.shelterId.toString() === resolveShelterObjectId(auth).toString();
  if (!isShelterOwner && !isAdminRole(auth.role)) {
    throw new AppError(
      'You do not have permission to review applications for this shelter',
      403,
    );
  }

  const reviewerId = new mongoose.Types.ObjectId(auth.userId);
  const now = new Date();

  applyVerificationUpdates(application, payload.verification, reviewerId);

  if (payload.action === 'APPROVE') {
    application.shelterReview = {
      decision: 'APPROVED',
      reviewedBy: reviewerId,
      reviewedAt: now,
      notes: payload.notes,
    };
  } else if (payload.action === 'REJECT') {
    application.shelterReview = {
      decision: 'REJECTED',
      reviewedBy: reviewerId,
      reviewedAt: now,
      notes: payload.notes,
    };
  }

  const nextStatus = resolveApplicationStatusAfterReview({
    currentStatus: application.status,
    action: payload.action,
    shelterDecision: application.shelterReview.decision,
    adminDecision: application.adminReview.decision,
  });

  application.status = nextStatus;
  application.statusHistory.push({
    status: nextStatus,
    changedBy: reviewerId,
    role: auth.role,
    notes: payload.notes ?? `Shelter review action: ${payload.action}`,
    changedAt: now,
  });
  await application.save();

  await recordAuditLog({
    auth,
    action: `ADOPTION_APPLICATION_SHELTER_${payload.action}`,
    entityType: 'AdoptionApplication',
    entityId: application._id,
    metadata: { nextStatus, notes: payload.notes },
    req,
    res,
  });

  return application;
}

export async function adminReviewAdoptionApplication(
  applicationId: string,
  auth: AuthContext,
  payload: ReviewPayload,
  req: Request,
  res: Response,
) {
  const application = await AdoptionApplication.findById(applicationId);
  if (!application) {
    throw new AppError('Adoption application not found', 404);
  }

  const reviewerId = new mongoose.Types.ObjectId(auth.userId);
  const now = new Date();

  applyVerificationUpdates(application, payload.verification, reviewerId);

  if (payload.action === 'APPROVE') {
    application.adminReview = {
      decision: 'APPROVED',
      reviewedBy: reviewerId,
      reviewedAt: now,
      notes: payload.notes,
    };
  } else if (payload.action === 'REJECT') {
    application.adminReview = {
      decision: 'REJECTED',
      reviewedBy: reviewerId,
      reviewedAt: now,
      notes: payload.notes,
    };
  }

  const nextStatus = resolveApplicationStatusAfterReview({
    currentStatus: application.status,
    action: payload.action,
    shelterDecision: application.shelterReview.decision,
    adminDecision: application.adminReview.decision,
  });

  application.status = nextStatus;
  application.statusHistory.push({
    status: nextStatus,
    changedBy: reviewerId,
    role: auth.role,
    notes: payload.notes ?? `Admin review action: ${payload.action}`,
    changedAt: now,
  });
  await application.save();

  await recordAuditLog({
    auth,
    action: `ADOPTION_APPLICATION_ADMIN_${payload.action}`,
    entityType: 'AdoptionApplication',
    entityId: application._id,
    metadata: { nextStatus, notes: payload.notes },
    req,
    res,
  });

  return application;
}

export async function completeAdoptionApplication(
  applicationId: string,
  auth: AuthContext,
  req: Request,
  res: Response,
) {
  const application = await AdoptionApplication.findById(applicationId);
  if (!application) {
    throw new AppError('Adoption application not found', 404);
  }

  const isShelterOwner =
    auth.role === 'SHELTER' &&
    application.shelterId.toString() === resolveShelterObjectId(auth).toString();
  if (!isShelterOwner && !isAdminRole(auth.role)) {
    throw new AppError(
      'Only the owning shelter or an admin can complete an adoption',
      403,
    );
  }

  assertAdoptionTransition(application.status, 'COMPLETED');

  if (
    application.shelterReview.decision !== 'APPROVED' ||
    application.adminReview.decision !== 'APPROVED'
  ) {
    throw new AppError(
      'Both shelter and admin approval are required before completing an adoption',
      409,
    );
  }

  const now = new Date();
  const updatedListing = await Adoption.findOneAndUpdate(
    { _id: application.adoptionId, status: { $in: ['AVAILABLE', 'ON_HOLD'] } },
    {
      $set: {
        status: 'ADOPTED',
        adoptedByApplicationId: application._id,
        adoptedAt: now,
      },
    },
    { new: true },
  );

  if (!updatedListing) {
    throw new AppError(
      'This pet is no longer available for adoption completion',
      409,
    );
  }

  application.status = 'COMPLETED';
  application.completedAt = now;
  application.statusHistory.push({
    status: 'COMPLETED',
    changedBy: new mongoose.Types.ObjectId(auth.userId),
    role: auth.role,
    notes: 'Adoption completed and pet marked as ADOPTED',
    changedAt: now,
  });
  await application.save();

  await recordAuditLog({
    auth,
    action: 'ADOPTION_COMPLETED',
    entityType: 'AdoptionApplication',
    entityId: application._id,
    metadata: { adoptionId: application.adoptionId.toString() },
    req,
    res,
  });

  return { application, adoption: updatedListing };
}
