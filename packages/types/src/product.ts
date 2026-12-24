export interface ProductCategoryItem {
  _id: string;
  name: string;
  slug: string;
  description: string;
  subcategories: string[];
  displayOrder: number;
  isActive: boolean;
  productCount?: number;
}

export interface ProductItem {
  _id: string;
  sellerId: string;
  sellerName: string;
  categoryId: string;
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
  createdAt: string;
}
