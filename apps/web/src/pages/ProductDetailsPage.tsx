import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  Package,
  ShoppingCart,
  Star,
  Store,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  Link,
  LoadingSkeleton,
  ProductCard,
  StatusBadge,
  useNavigate,
  useParams,
} from '@petworld/ui';
import { petworldApi } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

export function ProductDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const addToCart = useAppStore((s) => s.addToCart);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);

  const productQuery = useQuery({
    queryKey: ['product', id],
    queryFn: ({ signal }) => petworldApi.getProductByIdOrSlug(id, signal),
    enabled: Boolean(id),
  });

  const product = productQuery.data?.data;

  const relatedQuery = useQuery({
    queryKey: ['products', 'related', product?.categorySlug],
    queryFn: ({ signal }) =>
      petworldApi.listProducts(
        { category: product!.categorySlug, limit: 4 },
        signal,
      ),
    enabled: Boolean(product?.categorySlug),
  });

  if (productQuery.isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-10">
        <LoadingSkeleton className="h-8 w-40" />
        <div className="grid gap-8 lg:grid-cols-12">
          <LoadingSkeleton className="h-96 rounded-2xl lg:col-span-6" />
          <LoadingSkeleton className="h-96 rounded-2xl lg:col-span-6" />
        </div>
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={<Package className="h-7 w-7 text-pw-cyan" />}
          title="Product not found"
          description="This product may have been removed or moved."
          action={
            <Link to="/shop">
              <Button>Return to Shop</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const displayPrice = product.salePrice ?? product.price;
  const discountPct = product.salePrice
    ? Math.round(((product.price - product.salePrice) / product.price) * 100)
    : 0;
  const wishlisted = wishlistIds.includes(product._id);
  const related = (relatedQuery.data?.data?.items ?? []).filter(
    (p) => p._id !== product._id,
  );

  return (
    <div className="mx-auto max-w-[1200px] space-y-10 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#736B64]">
        <Link to="/shop" className="inline-flex items-center gap-1 text-pw-teal hover:text-pw-cyan">
          <ArrowLeft className="h-3.5 w-3.5" /> Shop
        </Link>
        <span>/</span>
        <Link
          to={`/shop?category=${encodeURIComponent(product.categoryName)}`}
          className="hover:text-pw-cyan"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="text-pw-cyan">{product.subcategory}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-pw-border bg-white p-6 shadow-sm">
            <img
              src={product.images[0] ?? ''}
              alt={product.name}
              className="mx-auto aspect-square w-full max-w-md object-contain"
            />
          </div>
        </div>

        <div className="lg:col-span-6">
          <Card className="space-y-5 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone="verified">{product.brand}</StatusBadge>
              {product.badge ? <StatusBadge tone="info">{product.badge}</StatusBadge> : null}
              <StatusBadge tone={product.stockQuantity > 0 ? 'success' : 'danger'}>
                {product.stockQuantity > 0
                  ? `In Stock (${product.stockQuantity})`
                  : 'Out of Stock'}
              </StatusBadge>
            </div>

            <div>
              <h1 className="text-2xl font-extrabold leading-snug text-pw-teal sm:text-3xl">
                {product.name}
              </h1>
              <div className="mt-2 flex items-center gap-2 text-xs text-[#736B64]">
                <span className="inline-flex items-center gap-1 font-bold text-pw-teal">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Store className="h-3.5 w-3.5 text-pw-cyan" />
                  {product.sellerName}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 border-y border-pw-border py-4">
              <span className="text-3xl font-black text-pw-cyan tabular-nums">
                ₹{displayPrice.toLocaleString('en-IN')}
              </span>
              {product.salePrice ? (
                <>
                  <span className="text-base text-[#9C9289] line-through tabular-nums">
                    ₹{product.price.toLocaleString('en-IN')}
                  </span>
                  <StatusBadge tone="success">{discountPct}% OFF</StatusBadge>
                </>
              ) : null}
            </div>

            <p className="text-sm leading-relaxed text-[#4A423C]">
              {product.description}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                size="lg"
                className="flex-1"
                disabled={product.stockQuantity <= 0}
                onClick={() =>
                  addToCart({
                    id: product._id,
                    title: product.name,
                    price: displayPrice,
                    sellerName: product.sellerName,
                    imageUrl: product.images[0],
                  })
                }
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => toggleWishlist(product._id)}
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? 'fill-rose-500 text-rose-500' : ''}`}
                />
                {wishlisted ? 'Saved' : 'Wishlist'}
              </Button>
            </div>

            <div className="space-y-1.5 rounded-2xl bg-pw-app p-4 text-xs text-[#5B524B]">
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1F7A4D]" />
                Free delivery on orders above ₹699
              </p>
              <p className="flex items-center gap-2">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1F7A4D]" />
                100% authentic vendor-verified pet essentials
              </p>
            </div>
          </Card>
        </div>
      </div>

      {related.length > 0 ? (
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-pw-teal">
            More in <span className="text-pw-cyan">{product.categoryName}</span>
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.slice(0, 4).map((item) => (
              <ProductCard
                key={item._id}
                title={item.name}
                imageUrl={item.images[0] ?? ''}
                price={item.salePrice ?? item.price}
                originalPrice={item.salePrice ? item.price : undefined}
                sellerName={item.sellerName}
                rating={item.rating}
                reviewCount={item.reviewCount}
                badge={item.badge}
                inStock={item.stockQuantity > 0}
                isWishlisted={wishlistIds.includes(item._id)}
                onToggleWishlist={() => toggleWishlist(item._id)}
                onAddToCart={() =>
                  addToCart({
                    id: item._id,
                    title: item.name,
                    price: item.salePrice ?? item.price,
                    sellerName: item.sellerName,
                    imageUrl: item.images[0],
                  })
                }
                onClick={() => navigate(`/products/${item.slug}`)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
