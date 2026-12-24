import { Router, type Router as ExpressRouter } from 'express';
import {
  adoptionApplicationQuerySchema,
  adoptionQuerySchema,
  createAdoptionApplicationSchema,
  createAdoptionListingSchema,
  reviewAdoptionApplicationSchema,
  reviewAdoptionListingSchema,
  updateAdoptionListingSchema,
} from '@petworld/validators';
import { optionalAuth, requireAuth, requireRole } from '../../middlewares/auth.js';
import {
  applicationIdParamSchema,
  idParamSchema,
  validate,
} from '../../middlewares/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  adminReviewAdoptionApplicationHandler,
  adminReviewAdoptionListingHandler,
  completeAdoptionApplicationHandler,
  createAdoptionApplicationHandler,
  createAdoptionHandler,
  deleteAdoptionHandler,
  getAdoptionApplicationByIdHandler,
  getAdoptionByIdHandler,
  listAdminAdoptionApplicationsHandler,
  listAdminAdoptionsHandler,
  listMyAdoptionApplicationsHandler,
  listPublicAdoptionsHandler,
  listShelterAdoptionApplicationsHandler,
  listShelterAdoptionsHandler,
  shelterReviewAdoptionApplicationHandler,
  submitAdoptionHandler,
  updateAdoptionHandler,
  withdrawAdoptionApplicationHandler,
} from './adoption.controller.js';

export const adoptionRouter: ExpressRouter = Router();

// Public available adoption listings
adoptionRouter.get(
  '/',
  validate({ query: adoptionQuerySchema }),
  asyncHandler(listPublicAdoptionsHandler),
);

// Shelter & admin listing queues (declared before /:id)
adoptionRouter.get(
  '/shelter/listings',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ query: adoptionQuerySchema }),
  asyncHandler(listShelterAdoptionsHandler),
);

adoptionRouter.get(
  '/admin/listings',
  requireAuth,
  requireRole('ADMIN', 'SUPER_ADMIN'),
  validate({ query: adoptionQuerySchema }),
  asyncHandler(listAdminAdoptionsHandler),
);

// Adoption applications routes (declared before /:id)
adoptionRouter.get(
  '/applications/mine',
  requireAuth,
  validate({ query: adoptionApplicationQuerySchema }),
  asyncHandler(listMyAdoptionApplicationsHandler),
);

adoptionRouter.get(
  '/applications/shelter',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ query: adoptionApplicationQuerySchema }),
  asyncHandler(listShelterAdoptionApplicationsHandler),
);

adoptionRouter.get(
  '/admin/applications',
  requireAuth,
  requireRole('ADMIN', 'SUPER_ADMIN'),
  validate({ query: adoptionApplicationQuerySchema }),
  asyncHandler(listAdminAdoptionApplicationsHandler),
);

adoptionRouter.get(
  '/applications/:applicationId',
  requireAuth,
  validate({ params: applicationIdParamSchema }),
  asyncHandler(getAdoptionApplicationByIdHandler),
);

adoptionRouter.patch(
  '/applications/:applicationId/withdraw',
  requireAuth,
  validate({ params: applicationIdParamSchema }),
  asyncHandler(withdrawAdoptionApplicationHandler),
);

adoptionRouter.patch(
  '/applications/:applicationId/shelter-review',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({
    params: applicationIdParamSchema,
    body: reviewAdoptionApplicationSchema,
  }),
  asyncHandler(shelterReviewAdoptionApplicationHandler),
);

adoptionRouter.patch(
  '/applications/:applicationId/admin-review',
  requireAuth,
  requireRole('ADMIN', 'SUPER_ADMIN'),
  validate({
    params: applicationIdParamSchema,
    body: reviewAdoptionApplicationSchema,
  }),
  asyncHandler(adminReviewAdoptionApplicationHandler),
);

adoptionRouter.patch(
  '/applications/:applicationId/complete',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: applicationIdParamSchema }),
  asyncHandler(completeAdoptionApplicationHandler),
);

// Listing detail & application submission
adoptionRouter.get(
  '/:id',
  optionalAuth,
  validate({ params: idParamSchema }),
  asyncHandler(getAdoptionByIdHandler),
);

adoptionRouter.post(
  '/:id/applications',
  requireAuth,
  validate({
    params: idParamSchema,
    body: createAdoptionApplicationSchema,
  }),
  asyncHandler(createAdoptionApplicationHandler),
);

// Shelter mutations
adoptionRouter.post(
  '/',
  requireAuth,
  requireRole('SHELTER'),
  validate({ body: createAdoptionListingSchema }),
  asyncHandler(createAdoptionHandler),
);

adoptionRouter.patch(
  '/:id',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema, body: updateAdoptionListingSchema }),
  asyncHandler(updateAdoptionHandler),
);

adoptionRouter.post(
  '/:id/submit',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema }),
  asyncHandler(submitAdoptionHandler),
);

adoptionRouter.patch(
  '/:id/admin-review',
  requireAuth,
  requireRole('ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema, body: reviewAdoptionListingSchema }),
  asyncHandler(adminReviewAdoptionListingHandler),
);

adoptionRouter.delete(
  '/:id',
  requireAuth,
  requireRole('SHELTER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema }),
  asyncHandler(deleteAdoptionHandler),
);
