import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import type { AuthContext } from '@petworld/types';
import { isAdminRole } from '../../middlewares/auth.js';
import { AppError } from '../../utils/appError.js';
import { recordAuditLog } from '../../utils/auditLogger.js';
import { buildPaginationMeta, escapeRegex } from '../../utils/pagination.js';
import {
  assertNotProhibitedWildlife,
  assertReadyForComplianceSubmission,
  hasSellerRegistrationNumber,
} from './animal.compliance.js';
import { Animal, type AnimalDocument } from './animal.model.js';

type QueryFilters = {
  page: number;
  limit: number;
  search?: string;
  species?: string;
  breed?: string;
  gender?: string;
  city?: string;
  state?: string;
  minPrice?: number;
  maxPrice?: number;
  status?: string;
  sortBy: 'createdAt' | 'price' | 'ageMonths';
  sortOrder: 'asc' | 'desc';
};

function resolveSellerObjectId(auth: AuthContext): mongoose.Types.ObjectId {
  const raw = auth.sellerId ?? auth.userId;
  return new mongoose.Types.ObjectId(raw);
}

function buildListFilter(query: QueryFilters, base: Record<string, unknown>) {
  const filter: Record<string, unknown> = { ...base };

  if (query.species) filter.species = query.species;
  if (query.breed) filter.breed = new RegExp(escapeRegex(query.breed), 'i');
  if (query.gender) filter.gender = query.gender;
  if (query.city) filter['location.city'] = new RegExp(`^${escapeRegex(query.city)}$`, 'i');
  if (query.state) filter['location.state'] = new RegExp(`^${escapeRegex(query.state)}$`, 'i');
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    const priceRange: Record<string, number> = {};
    if (query.minPrice !== undefined) priceRange.$gte = query.minPrice;
    if (query.maxPrice !== undefined) priceRange.$lte = query.maxPrice;
    filter.price = priceRange;
  }
  if (query.search) {
    filter.$text = { $search: query.search };
  }

  return filter;
}

export async function listPublicAnimals(query: QueryFilters) {
  const filter = buildListFilter(query, {
    status: 'APPROVED',
    isPublished: true,
    'compliance.complianceCheckStatus': 'APPROVED',
  });

  const skip = (query.page - 1) * query.limit;
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Animal.find(filter)
      .select(
        '-compliance.petShopLicenseNumber -compliance.breederRegistrationNumber -compliance.reviewNotes -location.addressLine',
      )
      .sort({ [query.sortBy]: sortDirection })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Animal.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function listSellerAnimals(auth: AuthContext, query: QueryFilters) {
  const base: Record<string, unknown> = { sellerId: resolveSellerObjectId(auth) };
  if (query.status) base.status = query.status;

  const filter = buildListFilter(query, base);
  const skip = (query.page - 1) * query.limit;
  const sortDirection = query.sortOrder === 'asc' ? 1 : -1;

  const [items, total] = await Promise.all([
    Animal.find(filter)
      .sort({ [query.sortBy]: sortDirection })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Animal.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function listAdminAnimals(query: QueryFilters) {
  const base: Record<string, unknown> = {};
  if (query.status) {
    base.status = query.status;
  } else {
    base.status = 'PENDING_COMPLIANCE';
  }

  const filter = buildListFilter(query, base);
  const skip = (query.page - 1) * query.limit;

  const [items, total] = await Promise.all([
    Animal.find(filter)
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),
    Animal.countDocuments(filter),
  ]);

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.limit, total),
  };
}

export async function getAnimalById(id: string, auth?: AuthContext) {
  const animal = await Animal.findById(id).lean();
  if (!animal) {
    throw new AppError('Animal listing not found', 404);
  }

  const isPubliclyVisible =
    animal.isPublished &&
    animal.status === 'APPROVED' &&
    animal.compliance.complianceCheckStatus === 'APPROVED';

  if (isPubliclyVisible) {
    const isOwner =
      auth &&
      auth.role === 'SELLER' &&
      animal.sellerId.toString() === resolveSellerObjectId(auth).toString();
    const isAdmin = auth && isAdminRole(auth.role);

    if (isOwner || isAdmin) {
      return animal;
    }

    // Strip private license numbers and exact street address from public view.
    const {
      compliance: {
        petShopLicenseNumber: _license,
        breederRegistrationNumber: _breeder,
        reviewNotes: _notes,
        ...publicCompliance
      },
      location: { addressLine: _addr, ...publicLocation },
      ...rest
    } = animal;

    return {
      ...rest,
      compliance: publicCompliance,
      location: publicLocation,
    };
  }

  if (!auth) {
    throw new AppError('Animal listing not found', 404);
  }

  const isOwner =
    auth.role === 'SELLER' &&
    animal.sellerId.toString() === resolveSellerObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('Animal listing not found', 404);
  }

  return animal;
}

export async function createAnimalListing(
  auth: AuthContext,
  payload: Record<string, unknown>,
  req: Request,
  res: Response,
) {
  const species = String(payload.species ?? '');
  const breed = String(payload.breed ?? '');
  const title = String(payload.title ?? '');

  assertNotProhibitedWildlife({ species, breed, title });

  const reg = payload.complianceRegistration as {
    petShopLicenseNumber?: string;
    breederRegistrationNumber?: string;
    stateCode: string;
  };

  const docs = (payload.veterinaryDocuments as Array<Record<string, unknown>> | undefined) ?? [];

  const { complianceRegistration: _reg, ...listingFields } = payload;

  const animal = await Animal.create({
    ...listingFields,
    sellerId: resolveSellerObjectId(auth),
    veterinaryDocuments: docs.map((doc) => ({ ...doc, verified: false })),
    compliance: {
      petShopLicenseNumber: reg.petShopLicenseNumber,
      breederRegistrationNumber: reg.breederRegistrationNumber,
      stateCode: reg.stateCode,
      complianceCheckStatus: 'NOT_SUBMITTED',
      wildlifeClearanceConfirmed: false,
      breederRegVerified: false,
      vetDocsVerified: false,
      welfareTransportVerified: false,
    },
    status: 'DRAFT',
    isPublished: false,
  });

  await recordAuditLog({
    auth,
    action: 'ANIMAL_LISTING_CREATED',
    entityType: 'Animal',
    entityId: animal._id,
    metadata: { species: animal.species, breed: animal.breed, status: animal.status },
    req,
    res,
  });

  return animal;
}

const COMPLIANCE_SENSITIVE_FIELDS = [
  'species',
  'breed',
  'healthInfo',
  'vaccinationRecords',
  'veterinaryDocuments',
  'complianceRegistration',
  'transportOptions',
];

export async function updateAnimalListing(
  id: string,
  auth: AuthContext,
  payload: Record<string, unknown>,
  req: Request,
  res: Response,
) {
  const animal = await Animal.findById(id);
  if (!animal) {
    throw new AppError('Animal listing not found', 404);
  }

  const isOwner =
    auth.role === 'SELLER' &&
    animal.sellerId.toString() === resolveSellerObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('You do not have permission to edit this listing', 403);
  }

  if (animal.status === 'SOLD') {
    throw new AppError('Sold animal listings cannot be modified', 409);
  }

  const nextSpecies = (payload.species as string | undefined) ?? animal.species;
  const nextBreed = (payload.breed as string | undefined) ?? animal.breed;
  const nextTitle = (payload.title as string | undefined) ?? animal.title;

  assertNotProhibitedWildlife({
    species: nextSpecies,
    breed: nextBreed,
    title: nextTitle,
  });

  const reg = payload.complianceRegistration as
    | {
        petShopLicenseNumber?: string;
        breederRegistrationNumber?: string;
        stateCode?: string;
      }
    | undefined;

  const { complianceRegistration: _reg, veterinaryDocuments, ...rest } = payload;

  Object.assign(animal, rest);

  if (reg) {
    if (reg.petShopLicenseNumber !== undefined) {
      animal.compliance.petShopLicenseNumber = reg.petShopLicenseNumber;
    }
    if (reg.breederRegistrationNumber !== undefined) {
      animal.compliance.breederRegistrationNumber = reg.breederRegistrationNumber;
    }
    if (reg.stateCode !== undefined) {
      animal.compliance.stateCode = reg.stateCode;
    }
  }

  if (Array.isArray(veterinaryDocuments)) {
    animal.veterinaryDocuments = veterinaryDocuments.map((doc) => ({
      ...(doc as Record<string, unknown>),
      verified: false,
    })) as AnimalDocument['veterinaryDocuments'];
  }

  const touchedSensitiveField = COMPLIANCE_SENSITIVE_FIELDS.some(
    (field) => field in payload,
  );

  // Never keep previously-approved listings live if compliance-critical details changed.
  if (touchedSensitiveField && animal.status === 'APPROVED') {
    animal.status = 'PENDING_COMPLIANCE';
    animal.isPublished = false;
    animal.publishedAt = undefined;
    animal.compliance.complianceCheckStatus = 'PENDING';
    animal.compliance.wildlifeClearanceConfirmed = false;
    animal.compliance.breederRegVerified = false;
    animal.compliance.vetDocsVerified = false;
    animal.compliance.welfareTransportVerified = false;
  }

  await animal.save();

  await recordAuditLog({
    auth,
    action: 'ANIMAL_LISTING_UPDATED',
    entityType: 'Animal',
    entityId: animal._id,
    metadata: {
      updatedFields: Object.keys(payload),
      reverificationTriggered: touchedSensitiveField,
      status: animal.status,
    },
    req,
    res,
  });

  return animal;
}

export async function submitAnimalForCompliance(
  id: string,
  auth: AuthContext,
  req: Request,
  res: Response,
) {
  const animal = await Animal.findById(id);
  if (!animal) {
    throw new AppError('Animal listing not found', 404);
  }

  const isOwner =
    animal.sellerId.toString() === resolveSellerObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('You do not have permission to submit this listing', 403);
  }

  if (!['DRAFT', 'REJECTED'].includes(animal.status)) {
    throw new AppError(
      `Only DRAFT or REJECTED listings can be submitted for compliance review (current status: ${animal.status})`,
      409,
    );
  }

  assertReadyForComplianceSubmission(animal);

  animal.status = 'PENDING_COMPLIANCE';
  animal.isPublished = false;
  animal.compliance.complianceCheckStatus = 'PENDING';
  animal.compliance.rejectionReason = undefined;
  await animal.save();

  await recordAuditLog({
    auth,
    action: 'ANIMAL_SUBMITTED_FOR_COMPLIANCE',
    entityType: 'Animal',
    entityId: animal._id,
    metadata: { species: animal.species, breed: animal.breed },
    req,
    res,
  });

  return animal;
}

export async function reviewAnimalCompliance(
  id: string,
  auth: AuthContext,
  payload: {
    decision: 'APPROVED' | 'REJECTED' | 'SUSPENDED';
    wildlifeClearanceConfirmed?: boolean;
    breederRegVerified?: boolean;
    vetDocsVerified?: boolean;
    welfareTransportVerified?: boolean;
    verifiedDocumentIds?: string[];
    rejectionReason?: string;
    reviewNotes?: string;
  },
  req: Request,
  res: Response,
) {
  const animal = await Animal.findById(id);
  if (!animal) {
    throw new AppError('Animal listing not found', 404);
  }

  const now = new Date();
  const reviewerObjectId = new mongoose.Types.ObjectId(auth.userId);

  if (payload.decision === 'APPROVED') {
    assertNotProhibitedWildlife({
      species: animal.species,
      breed: animal.breed,
      title: animal.title,
    });

    if (!hasSellerRegistrationNumber(animal.compliance)) {
      throw new AppError(
        'Cannot approve listing without a pet shop license or breeder registration number',
        400,
      );
    }

    if (animal.veterinaryDocuments.length === 0) {
      throw new AppError(
        'Cannot approve listing without at least one veterinary document',
        400,
      );
    }

    const verifiedSet = new Set(payload.verifiedDocumentIds ?? []);
    animal.veterinaryDocuments.forEach((doc) => {
      if (verifiedSet.size === 0 || (doc._id && verifiedSet.has(doc._id.toString()))) {
        doc.verified = true;
      }
    });

    animal.compliance.complianceCheckStatus = 'APPROVED';
    animal.compliance.wildlifeClearanceConfirmed = Boolean(
      payload.wildlifeClearanceConfirmed,
    );
    animal.compliance.breederRegVerified = Boolean(payload.breederRegVerified);
    animal.compliance.vetDocsVerified = Boolean(payload.vetDocsVerified);
    animal.compliance.welfareTransportVerified = Boolean(
      payload.welfareTransportVerified,
    );
    animal.compliance.reviewedBy = reviewerObjectId;
    animal.compliance.reviewedAt = now;
    animal.compliance.rejectionReason = undefined;
    animal.compliance.reviewNotes = payload.reviewNotes;

    animal.status = 'APPROVED';
    animal.isPublished = true;
    animal.publishedAt = animal.publishedAt ?? now;
  } else {
    animal.compliance.complianceCheckStatus = payload.decision;
    animal.compliance.reviewedBy = reviewerObjectId;
    animal.compliance.reviewedAt = now;
    animal.compliance.rejectionReason = payload.rejectionReason;
    animal.compliance.reviewNotes = payload.reviewNotes;
    animal.status = payload.decision;
    animal.isPublished = false;
  }

  await animal.save();

  await recordAuditLog({
    auth,
    action: `ANIMAL_COMPLIANCE_${payload.decision}`,
    entityType: 'Animal',
    entityId: animal._id,
    metadata: {
      decision: payload.decision,
      rejectionReason: payload.rejectionReason,
    },
    req,
    res,
  });

  return animal;
}

export async function deleteAnimalListing(
  id: string,
  auth: AuthContext,
  req: Request,
  res: Response,
) {
  const animal = await Animal.findById(id);
  if (!animal) {
    throw new AppError('Animal listing not found', 404);
  }

  const isOwner =
    auth.role === 'SELLER' &&
    animal.sellerId.toString() === resolveSellerObjectId(auth).toString();
  if (!isOwner && !isAdminRole(auth.role)) {
    throw new AppError('You do not have permission to delete this listing', 403);
  }

  if (animal.status === 'SOLD' && !isAdminRole(auth.role)) {
    throw new AppError('Sold animal listings cannot be deleted by sellers', 409);
  }

  await Animal.deleteOne({ _id: animal._id });

  await recordAuditLog({
    auth,
    action: 'ANIMAL_LISTING_DELETED',
    entityType: 'Animal',
    entityId: animal._id,
    metadata: { previousStatus: animal.status, species: animal.species },
    req,
    res,
  });
}
