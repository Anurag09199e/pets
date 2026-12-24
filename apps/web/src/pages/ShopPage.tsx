import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Package, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import {
  Button,
  CardSkeleton,
  EmptyState,
  FilterDropdown,
  Link,
  Pagination,
  ProductCard,
  SearchInput,
  StatusBadge,
  useNavigate,
  useSearchParams,
} from '@petworld/ui';
import { SHOP_CATEGORIES } from '../data/storefront';
import { petworldApi } from '../lib/api';
import { useAppStore } from '../store/useAppStore';

const CATEGORY_COLORS = [
  'bg-[#FFF1E6]',
  'bg-[#EEF6FB]',
  'bg-[#FFF8DC]',
  'bg-[#ECF7EF]',
  'bg-[#FFE8D9]',
  'bg-[#F6EFF8]',
  'bg-[#FDF2E9]',
  'bg-[#FDECEF]',
  'bg-[#EAF6FA]',
  'bg-[#F9F3EC]',
];

export function ShopPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(searchParams.get('search') ?? '');

  const addToCart = useAppStore((s) => s.addToCart);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);

  const page = Number(searchParams.get('page') ?? 1);
  const category = searchParams.get('category') ?? 'All Categories';
  const subcategory = searchParams.get('sub') ?? '';
  const search = searchParams.get('search') ?? '';
  const sortBy = searchParams.get('sort') ?? 'popular';
  const maxPrice = searchParams.get('maxPrice') ?? '';

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => petworldApi.listCategories(signal),
  });

  const productsQuery = useQuery({
    queryKey: ['products', { page, category, subcategory, search, sortBy, maxPrice }],
    queryFn: ({ signal }) =>
      petworldApi.listProducts(
        {
          page,
          limit: 12,
          category: category !== 'All Categories' ? category : undefined,
          subcategory: subcategory || undefined,
          search: search || undefined,
          maxPrice: maxPrice ? Number(maxPrice) : undefined,
          sortBy,
        },
        signal,
      ),
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value && value !== 'All Categories') next.set(key, value);
    else next.delete(key);
    if (key === 'category') next.delete('sub');
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const liveCategories = categoriesQuery.data?.data ?? [];
  const items = productsQuery.data?.data?.items ?? [];
  const pagination = productsQuery.data?.data?.pagination;

  const sidebarCats =
    liveCategories.length > 0
      ? [
          { label: 'All Categories', value: 'All Categories', count: undefined as number | undefined },
          ...liveCategories.map((c) => ({
            label: c.name,
            value: c.name,
            count: c.productCount,
          })),
        ]
      : SHOP_CATEGORIES.map((c) => ({ label: c, value: c, count: undefined as number | undefined }));

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-pw-border pb-6">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <StatusBadge tone="info">PetWorld Storefront</StatusBadge>
            {subcategory ? (
              <StatusBadge tone="verified">{subcategory}</StatusBadge>
            ) : null}
            {pagination ? (
              <span className="text-xs font-semibold text-[#736B64]">
                {pagination.total} product{pagination.total === 1 ? '' : 's'}
              </span>
            ) : null}
          </div>
          <h1 className="text-3xl font-extrabold text-pw-teal">
            {subcategory
              ? subcategory
              : category === 'All Categories'
                ? 'Shop Pet Essentials'
                : category}
          </h1>
          <p className="mt-1 text-sm text-[#736B64]">
            Food, treats, toys, beds, grooming, and aquatic supplies from verified vendors.
          </p>
        </div>
        <Link to="/animals">
          <Button variant="outline" size="sm">
            Looking for live animals? →
          </Button>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className="space-y-4 lg:col-span-3">
          <div className="rounded-2xl border border-pw-border bg-white p-5">
            <h2 className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-pw-teal">
              <SlidersHorizontal className="h-3.5 w-3.5 text-pw-cyan" />
              Categories
            </h2>
            <div className="space-y-1">
              {sidebarCats.map((cat) => {
                const active =
                  category.toLowerCase() === cat.value.toLowerCase();
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => updateParam('category', cat.value)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                      active
                        ? 'bg-pw-cyan text-white'
                        : 'text-[#5B524B] hover:bg-[#FFF2E8] hover:text-pw-cyan'
                    }`}
                  >
                    <span className="truncate">{cat.label}</span>
                    {cat.count !== undefined ? (
                      <span
                        className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] ${
                          active ? 'bg-white/20 text-white' : 'bg-pw-subtle text-[#736B64]'
                        }`}
                      >
                        {cat.count}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-pw-border bg-white p-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-pw-teal">
              Price Filter
            </h2>
            <FilterDropdown
              className="w-full"
              value={maxPrice}
              onChange={(v) => updateParam('maxPrice', v)}
              placeholder="Any price"
              options={[
                { label: 'Under ₹500', value: '500' },
                { label: 'Under ₹1,000', value: '1000' },
                { label: 'Under ₹2,000', value: '2000' },
                { label: 'Under ₹5,000', value: '5000' },
              ]}
            />
          </div>
        </aside>

        {/* Product Grid */}
        <div className="space-y-6 lg:col-span-9">
          <div className="flex flex-col gap-3 rounded-2xl border border-pw-border bg-pw-app p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-md">
              <SearchInput
                size="sm"
                value={searchDraft}
                onChange={setSearchDraft}
                onSubmit={() => updateParam('search', searchDraft.trim())}
                placeholder="Search products, brands..."
              />
            </div>
            <FilterDropdown
              label="Sort"
              value={sortBy}
              onChange={(v) => updateParam('sort', v)}
              options={[
                { label: 'Most Popular', value: 'popular' },
                { label: 'Top Rated', value: 'rating' },
                { label: 'Price: Low to High', value: 'price_asc' },
                { label: 'Price: High to Low', value: 'price_desc' },
                { label: 'Newest Arrivals', value: 'newest' },
              ]}
            />
          </div>

          {productsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : productsQuery.isError ? (
            <EmptyState
              icon={<ShoppingBag className="h-7 w-7 text-rose-500" />}
              iconBg="bg-rose-50"
              title="Could not load products"
              description="Make sure the PetWorld API server is running and connected to MongoDB Atlas."
              action={<Button onClick={() => productsQuery.refetch()}>Retry</Button>}
            />
          ) : items.length === 0 ? (
            <EmptyState
              icon={<ShoppingBag className="h-7 w-7 text-pw-cyan" />}
              iconBg="bg-[#FFF2E8]"
              title="No matching products found"
              description="Try clearing a filter or searching for another brand or category."
              action={
                <Button variant="outline" onClick={() => { setSearchDraft(''); setSearchParams({}); }}>
                  Reset All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((product) => (
                  <ProductCard
                    key={product._id}
                    title={product.name}
                    imageUrl={product.images[0] ?? ''}
                    price={product.salePrice ?? product.price}
                    originalPrice={product.salePrice ? product.price : undefined}
                    sellerName={product.sellerName}
                    rating={product.rating}
                    reviewCount={product.reviewCount}
                    badge={product.badge}
                    inStock={product.stockQuantity > 0}
                    isWishlisted={wishlistIds.includes(product._id)}
                    onToggleWishlist={() => toggleWishlist(product._id)}
                    onAddToCart={() =>
                      addToCart({
                        id: product._id,
                        title: product.name,
                        price: product.salePrice ?? product.price,
                        sellerName: product.sellerName,
                        imageUrl: product.images[0],
                      })
                    }
                    onClick={() => navigate(`/products/${product.slug}`)}
                  />
                ))}
              </div>

              {pagination ? (
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={(nextPage) => updateParam('page', String(nextPage))}
                />
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function CategoriesPage() {
  const navigate = useNavigate();
  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: ({ signal }) => petworldApi.listCategories(signal),
  });

  const categories = categoriesQuery.data?.data ?? [];

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-3xl font-extrabold text-pw-teal">
          Product <span className="text-pw-cyan">Categories</span>
        </h1>
        <p className="mt-1 text-sm text-[#736B64]">
          Live catalog across {categories.length || 10} categories on PetWorld.
        </p>
      </div>

      {categoriesQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((cat, idx) => (
            <button
              key={cat._id}
              type="button"
              onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
              className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-pw-border bg-white p-5 text-left shadow-[0_2px_10px_rgba(31,29,27,0.03)] transition hover:-translate-y-0.5 hover:border-pw-cyan hover:shadow-md"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${CATEGORY_COLORS[idx % CATEGORY_COLORS.length]}`}
              >
                <Package className="h-6 w-6 text-pw-teal transition group-hover:scale-110 group-hover:text-pw-cyan" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-pw-teal group-hover:text-pw-cyan">
                  {cat.name}
                </h2>
                <p className="mt-1 text-xs font-semibold text-pw-cyan">
                  {cat.productCount ?? 0} products →
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
