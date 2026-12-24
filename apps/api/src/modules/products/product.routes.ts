import { Router, type Router as ExpressRouter } from 'express';
import mongoose from 'mongoose';
import { productQuerySchema, type ProductQuery } from '@petworld/validators';
import { validate, type ValidatedData } from '../../middlewares/validate.js';
import { sendSuccess } from '../../utils/apiResponse.js';
import { AppError } from '../../utils/appError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { buildPaginationMeta, escapeRegex } from '../../utils/pagination.js';
import { Product } from './product.model.js';

export const productsRouter: ExpressRouter = Router();

productsRouter.get(
  '/',
  validate({ query: productQuerySchema }),
  asyncHandler(async (_req, res) => {
    const { query } = res.locals.validated as ValidatedData<unknown, ProductQuery>;

    const filter: Record<string, unknown> = {
      isActive: true,
      approvalStatus: 'APPROVED',
    };

    if (query.category && query.category !== 'All Categories') {
      const catRegex = new RegExp(`^${escapeRegex(query.category)}$`, 'i');
      filter.$or = [{ categorySlug: catRegex }, { categoryName: catRegex }];
    }

    if (query.subcategory) {
      filter.subcategory = new RegExp(escapeRegex(query.subcategory), 'i');
    }

    if (query.brand) {
      filter.brand = new RegExp(`^${escapeRegex(query.brand)}$`, 'i');
    }

    if (query.search) {
      const rx = new RegExp(escapeRegex(query.search), 'i');
      const searchOr = [
        { name: rx },
        { brand: rx },
        { categoryName: rx },
        { subcategory: rx },
        { description: rx },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }

    if (query.minPrice !== undefined || query.maxPrice !== undefined) {
      const priceCond: Record<string, number> = {};
      if (query.minPrice !== undefined) priceCond.$gte = query.minPrice;
      if (query.maxPrice !== undefined) priceCond.$lte = query.maxPrice;
      filter.price = priceCond;
    }

    let sort: Record<string, 1 | -1> = { reviewCount: -1, createdAt: -1 };
    if (query.sortBy === 'newest') sort = { createdAt: -1 };
    else if (query.sortBy === 'price_asc') sort = { salePrice: 1, price: 1 };
    else if (query.sortBy === 'price_desc') sort = { salePrice: -1, price: -1 };
    else if (query.sortBy === 'rating') sort = { rating: -1, reviewCount: -1 };

    const skip = (query.page - 1) * query.limit;

    const [items, total] = await Promise.all([
      Product.find(filter).sort(sort).skip(skip).limit(query.limit).lean(),
      Product.countDocuments(filter),
    ]);

    sendSuccess(res, {
      message: 'Products retrieved',
      data: {
        items,
        pagination: buildPaginationMeta(query.page, query.limit, total),
      },
    });
  }),
);

productsRouter.get(
  '/:idOrSlug',
  asyncHandler(async (req, res) => {
    const idOrSlug = String(req.params.idOrSlug ?? '').trim();
    const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug) && /^[a-fA-F0-9]{24}$/.test(idOrSlug);

    const product = await Product.findOne({
      isActive: true,
      approvalStatus: 'APPROVED',
      ...(isObjectId ? { _id: idOrSlug } : { slug: idOrSlug.toLowerCase() }),
    }).lean();

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    sendSuccess(res, {
      message: 'Product retrieved',
      data: product,
    });
  }),
);
