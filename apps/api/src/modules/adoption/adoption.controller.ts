import type { Request, Response } from 'express';
import { getAuthContext, requireAuthContext } from '../../middlewares/auth.js';
import type { ValidatedData } from '../../middlewares/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import {
  adminReviewAdoptionApplication,
  adminReviewAdoptionListing,
  completeAdoptionApplication,
  createAdoptionApplication,
  createAdoptionListing,
  deleteAdoptionListing,
  getAdoptionApplicationById,
  getAdoptionById,
  listAdminAdoptionApplications,
  listAdminAdoptions,
  listMyAdoptionApplications,
  listPublicAdoptions,
  listShelterAdoptionApplications,
  listShelterAdoptions,
  shelterReviewAdoptionApplication,
  submitAdoptionForApproval,
  updateAdoptionListing,
  withdrawAdoptionApplication,
} from './adoption.service.js';

export async function listPublicAdoptionsHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listPublicAdoptions>[0]
  >;
  const result = await listPublicAdoptions(query);
  sendSuccess(res, {
    message: 'Available adoption listings retrieved',
    data: result,
  });
}

export async function listShelterAdoptionsHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listShelterAdoptions>[1]
  >;
  const result = await listShelterAdoptions(auth, query);
  sendSuccess(res, {
    message: 'Shelter adoption listings retrieved',
    data: result,
  });
}

export async function listAdminAdoptionsHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listAdminAdoptions>[0]
  >;
  const result = await listAdminAdoptions(query);
  sendSuccess(res, {
    message: 'All adoption listings retrieved',
    data: result,
  });
}

export async function getAdoptionByIdHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const listing = await getAdoptionById(params.id, getAuthContext(res));
  sendSuccess(res, {
    message: 'Adoption listing retrieved',
    data: listing,
  });
}

export async function createAdoptionHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const listing = await createAdoptionListing(
    auth,
    req.body as Record<string, unknown>,
    req,
    res,
  );
  sendSuccess(res, {
    statusCode: 201,
    message: 'Adoption listing draft created',
    data: listing,
  });
}

export async function updateAdoptionHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const listing = await updateAdoptionListing(
    params.id,
    auth,
    req.body as Record<string, unknown>,
    req,
    res,
  );
  sendSuccess(res, {
    message: 'Adoption listing updated',
    data: listing,
  });
}

export async function submitAdoptionHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const listing = await submitAdoptionForApproval(params.id, auth, req, res);
  sendSuccess(res, {
    message: 'Adoption listing submitted for admin approval',
    data: listing,
  });
}

export async function adminReviewAdoptionListingHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const listing = await adminReviewAdoptionListing(
    params.id,
    auth,
    req.body as Parameters<typeof adminReviewAdoptionListing>[2],
    req,
    res,
  );
  sendSuccess(res, {
    message: `Adoption listing status updated to ${listing.status}`,
    data: listing,
  });
}

export async function deleteAdoptionHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  await deleteAdoptionListing(params.id, auth, req, res);
  sendSuccess(res, {
    message: 'Adoption listing deleted',
  });
}

// Applications
export async function createAdoptionApplicationHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { id: string }
  >;
  const application = await createAdoptionApplication(
    params.id,
    auth,
    req.body as Record<string, unknown>,
    req,
    res,
  );
  sendSuccess(res, {
    statusCode: 201,
    message: 'Adoption application submitted successfully',
    data: application,
  });
}

export async function listMyAdoptionApplicationsHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listMyAdoptionApplications>[1]
  >;
  const result = await listMyAdoptionApplications(auth, query);
  sendSuccess(res, {
    message: 'Adoption applications retrieved',
    data: result,
  });
}

export async function listShelterAdoptionApplicationsHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listShelterAdoptionApplications>[1]
  >;
  const result = await listShelterAdoptionApplications(auth, query);
  sendSuccess(res, {
    message: 'Shelter adoption applications retrieved',
    data: result,
  });
}

export async function listAdminAdoptionApplicationsHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const { query } = res.locals.validated as ValidatedData<
    unknown,
    Parameters<typeof listAdminAdoptionApplications>[0]
  >;
  const result = await listAdminAdoptionApplications(query);
  sendSuccess(res, {
    message: 'All adoption applications retrieved',
    data: result,
  });
}

export async function getAdoptionApplicationByIdHandler(
  _req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { applicationId: string }
  >;
  const application = await getAdoptionApplicationById(
    params.applicationId,
    auth,
  );
  sendSuccess(res, {
    message: 'Adoption application retrieved',
    data: application,
  });
}

export async function withdrawAdoptionApplicationHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { applicationId: string }
  >;
  const application = await withdrawAdoptionApplication(
    params.applicationId,
    auth,
    req,
    res,
  );
  sendSuccess(res, {
    message: 'Adoption application withdrawn',
    data: application,
  });
}

export async function shelterReviewAdoptionApplicationHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { applicationId: string }
  >;
  const application = await shelterReviewAdoptionApplication(
    params.applicationId,
    auth,
    req.body as Parameters<typeof shelterReviewAdoptionApplication>[2],
    req,
    res,
  );
  sendSuccess(res, {
    message: `Adoption application updated to ${application.status}`,
    data: application,
  });
}

export async function adminReviewAdoptionApplicationHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { applicationId: string }
  >;
  const application = await adminReviewAdoptionApplication(
    params.applicationId,
    auth,
    req.body as Parameters<typeof adminReviewAdoptionApplication>[2],
    req,
    res,
  );
  sendSuccess(res, {
    message: `Adoption application updated to ${application.status}`,
    data: application,
  });
}

export async function completeAdoptionApplicationHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const auth = requireAuthContext(res);
  const { params } = res.locals.validated as ValidatedData<
    unknown,
    unknown,
    { applicationId: string }
  >;
  const result = await completeAdoptionApplication(
    params.applicationId,
    auth,
    req,
    res,
  );
  sendSuccess(res, {
    message: 'Adoption completed successfully',
    data: result,
  });
}
