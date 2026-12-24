import type { Request, Response } from 'express';
import { getAuthContext, requireAuthContext } from '../../middlewares/auth.js';
import type { ValidatedData } from '../../middlewares/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { getComplianceRules } from './animal.compliance.js';
import {
  createAnimalListing,
  deleteAnimalListing,
  getAnimalById,
  listAdminAnimals,
  listPublicAnimals,
  listSellerAnimals,
  reviewAnimalCompliance,
  submitAnimalForCompliance,
  updateAnimalListing,
} from './animal.service.js';

export function getAnimalComplianceRulesHandler(_req: Request, res: Response): void {
  sendSuccess(res, {
    message: 'Animal marketplace compliance rules retrieved',
    data: getComplianceRules(),
  });
}

export async function listPublicAnimalsHandler(_req: Request, res: Response): Promise<void> {
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listPublicAnimals>[0]
  >;
  const result = await listPublicAnimals(query);
  sendSuccess(res, {
    message: 'Verified animal listings retrieved',
    data: result,
  });
}

export async function listMyAnimalsHandler(_req: Request, res: Response): Promise<void> {
  const auth = requireAuthContext(res);
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listSellerAnimals>[1]
  >;
  const result = await listSellerAnimals(auth, query);
  sendSuccess(res, {
    message: 'Seller animal listings retrieved',
    data: result,
  });
}

export async function listAdminAnimalsHandler(_req: Request, res: Response): Promise<void> {
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listAdminAnimals>[0]
  >;
  const result = await listAdminAnimals(query);
  sendSuccess(res, {
    message: 'Admin compliance queue retrieved',
    data: result,
  });
}

export async function getAnimalByIdHandler(_req: Request, res: Response): Promise<void> {
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const auth = getAuthContext(res);
  const animal = await getAnimalById(params.id, auth);
  sendSuccess(res, {
    message: 'Animal listing retrieved',
    data: animal,
  });
}

export async function createAnimalHandler(req: Request, res: Response): Promise<void> {
  const auth = requireAuthContext(res);
  const animal = await createAnimalListing(
    auth,
    req.body as Record<string, unknown>,
    req,
    res,
  );
  sendSuccess(res, {
    statusCode: 201,
    message: 'Animal listing draft created. Complete documents and submit for admin compliance verification.',
    data: animal,
  });
}

export async function updateAnimalHandler(req: Request, res: Response): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const animal = await updateAnimalListing(
    params.id,
    auth,
    req.body as Record<string, unknown>,
    req,
    res,
  );
  sendSuccess(res, {
    message: 'Animal listing updated',
    data: animal,
  });
}

export async function submitAnimalHandler(req: Request, res: Response): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const animal = await submitAnimalForCompliance(params.id, auth, req, res);
  sendSuccess(res, {
    message: 'Animal listing submitted for admin compliance verification',
    data: animal,
  });
}

export async function reviewAnimalComplianceHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const animal = await reviewAnimalCompliance(
    params.id,
    auth,
    req.body as Parameters<typeof reviewAnimalCompliance>[2],
    req,
    res,
  );
  sendSuccess(res, {
    message: `Animal listing compliance status updated to ${animal.status}`,
    data: animal,
  });
}

export async function deleteAnimalHandler(req: Request, res: Response): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  await deleteAnimalListing(params.id, auth, req, res);
  sendSuccess(res, {
    message: 'Animal listing deleted',
  });
}
