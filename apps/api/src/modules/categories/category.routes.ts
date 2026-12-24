import { Router, type Router as ExpressRouter } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { Product } from '../products/product.model.js';
import { Category } from './category.model.js';

export const categoriesRouter: ExpressRouter = Router();

categoriesRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [categories, counts] = await Promise.all([
      Category.find({ isActive: true }).sort({ displayOrder: 1, name: 1 }).lean(),
      Product.aggregate<{ _id: string; count: number }>([
        { $match: { isActive: true, approvalStatus: 'APPROVED' } },
        { $group: { _id: '$categorySlug', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(counts.map((c) => [c._id, c.count]));

    sendSuccess(res, {
      message: 'Product categories retrieved',
      data: categories.map((cat) => ({
        ...cat,
        productCount: countMap.get(cat.slug) ?? 0,
      })),
    });
  }),
);
