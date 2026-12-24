import mongoose, { Schema, type Types } from 'mongoose';

export interface ProductDocument {
  sellerId: Types.ObjectId;
  sellerName: string;
  categoryId: Types.ObjectId;
  categoryName: string;
  categorySlug: string;
  subcategory: string;
  name: string;
  slug: string;
  brand: string;
  description: string;
  images: string[];
  price: number;
  salePrice?: number;
  stockQuantity: number;
  rating: number;
  reviewCount: number;
  badge?: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<ProductDocument>(
  {
    sellerId: { type: Schema.Types.ObjectId, ref: 'Seller', required: true, index: true },
    sellerName: { type: String, required: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    categoryName: { type: String, required: true, trim: true, index: true },
    categorySlug: { type: String, required: true, trim: true, lowercase: true, index: true },
    subcategory: { type: String, required: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    brand: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    images: { type: [String], default: [] },
    price: { type: Number, required: true, min: 1 },
    salePrice: { type: Number, min: 0 },
    stockQuantity: { type: Number, required: true, min: 0, default: 0 },
    rating: { type: Number, min: 0, max: 5, default: 4.5 },
    reviewCount: { type: Number, min: 0, default: 0 },
    badge: { type: String, trim: true },
    approvalStatus: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'APPROVED',
      index: true,
    },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

productSchema.index({ categorySlug: 1, isActive: 1, approvalStatus: 1, createdAt: -1 });
productSchema.index({ price: 1, salePrice: 1 });
productSchema.index(
  { name: 'text', brand: 'text', categoryName: 'text', subcategory: 'text', description: 'text' },
  { name: 'product_text_search' },
);

export const Product =
  (mongoose.models.Product as mongoose.Model<ProductDocument> | undefined) ??
  mongoose.model<ProductDocument>('Product', productSchema);
