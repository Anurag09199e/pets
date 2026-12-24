import mongoose, { Schema } from 'mongoose';

export interface CategoryDocument {
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<CategoryDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    subcategories: { type: [String], default: [] },
    displayOrder: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const Category =
  (mongoose.models.Category as mongoose.Model<CategoryDocument> | undefined) ??
  mongoose.model<CategoryDocument>('Category', categorySchema);
