import { Router, type Router as ExpressRouter } from 'express';
import {
  animalQuerySchema,
  createAnimalListingSchema,
  reviewAnimalComplianceSchema,
  updateAnimalListingSchema,
} from '@petworld/validators';
import { optionalAuth, requireAuth, requireRole } from '../../middlewares/auth.js';
import { idParamSchema, validate } from '../../middlewares/validate.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import {
  createAnimalHandler,
  deleteAnimalHandler,
  getAnimalByIdHandler,
  getAnimalComplianceRulesHandler,
  listAdminAnimalsHandler,
  listMyAnimalsHandler,
  listPublicAnimalsHandler,
  reviewAnimalComplianceHandler,
  submitAnimalHandler,
  updateAnimalHandler,
} from './animal.controller.js';

export const animalsRouter: ExpressRouter = Router();

// Public discovery & compliance policy endpoints
animalsRouter.get('/compliance-rules', getAnimalComplianceRulesHandler);
animalsRouter.get(
  '/',
  validate({ query: animalQuerySchema }),
  asyncHandler(listPublicAnimalsHandler),
);

// Seller-scoped routes (declared before /:id so Express doesn't capture literals)
animalsRouter.get(
  '/mine',
  requireAuth,
  requireRole('SELLER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ query: animalQuerySchema }),
  asyncHandler(listMyAnimalsHandler),
);

// Admin compliance queue
animalsRouter.get(
  '/admin/pending',
  requireAuth,
  requireRole('ADMIN', 'SUPER_ADMIN'),
  validate({ query: animalQuerySchema }),
  asyncHandler(listAdminAnimalsHandler),
);

// Detail view (public for verified+published; owner/admin for unpublished)
animalsRouter.get(
  '/:id',
  optionalAuth,
  validate({ params: idParamSchema }),
  asyncHandler(getAnimalByIdHandler),
);

// Seller mutations
animalsRouter.post(
  '/',
  requireAuth,
  requireRole('SELLER'),
  validate({ body: createAnimalListingSchema }),
  asyncHandler(createAnimalHandler),
);

animalsRouter.patch(
  '/:id',
  requireAuth,
  requireRole('SELLER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema, body: updateAnimalListingSchema }),
  asyncHandler(updateAnimalHandler),
);

animalsRouter.post(
  '/:id/submit',
  requireAuth,
  requireRole('SELLER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema }),
  asyncHandler(submitAnimalHandler),
);

// Admin compliance verification endpoint
animalsRouter.patch(
  '/:id/compliance-review',
  requireAuth,
  requireRole('ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema, body: reviewAnimalComplianceSchema }),
  asyncHandler(reviewAnimalComplianceHandler),
);

animalsRouter.delete(
  '/:id',
  requireAuth,
  requireRole('SELLER', 'ADMIN', 'SUPER_ADMIN'),
  validate({ params: idParamSchema }),
  asyncHandler(deleteAnimalHandler),
);
