import { Heart, ShoppingCart, Star } from 'lucide-react';
import { cn } from '../utils/cn';
import { StatusBadge } from './StatusBadge';

export interface ProductCardProps {
  title: string;
  imageUrl: string;
  price: number;
  originalPrice?: number;
  sellerName?: string;
  rating?: number;
  reviewCount?: number;
  badge?: string;
  inStock?: boolean;
  isWishlisted?: boolean;
  onAddToCart?: () => void;
  onToggleWishlist?: () => void;
  onClick?: () => void;
  className?: string;
}

export function ProductCard({
  title,
  imageUrl,
  price,
  originalPrice,
  sellerName,
  rating = 0,
  reviewCount = 0,
  badge,
  inStock = true,
  isWishlisted = false,
  onAddToCart,
  onToggleWishlist,
  onClick,
  className,
}: ProductCardProps) {
  const hasDiscount = originalPrice !== undefined && originalPrice > price;

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-pw-border bg-white shadow-[0_2px_10px_rgba(10,61,82,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-pw-sky hover:shadow-[0_12px_28px_rgba(10,61,82,0.08)]',
        className,
      )}
    >
      <div className="relative flex aspect-square items-center justify-center bg-white p-4">
        {badge ? (
          <StatusBadge tone="info" className="absolute right-3 top-3 z-10">
            {badge}
          </StatusBadge>
        ) : null}
        {onToggleWishlist ? (
          <button
            type="button"
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist();
            }}
            className="absolute left-3 top-3 z-10 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-pw-border bg-white/90 text-slate-400 transition hover:border-rose-200 hover:text-rose-500"
          >
            <Heart
              className={cn('h-4 w-4', isWishlisted && 'fill-rose-500 text-rose-500')}
            />
          </button>
        ) : null}
        <button
          type="button"
          onClick={onClick}
          className="h-full w-full cursor-pointer overflow-hidden rounded-xl focus:outline-none"
        >
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4">
        {rating > 0 ? (
          <div className="mb-1.5 flex items-center gap-1">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star
                  key={idx}
                  className={cn(
                    'h-3 w-3',
                    idx < Math.round(rating)
                      ? 'fill-pw-rating text-pw-rating'
                      : 'text-slate-200',
                  )}
                />
              ))}
            </div>
            <span className="text-[11px] font-medium text-slate-400">
              ({reviewCount})
            </span>
          </div>
        ) : null}

        <button
          type="button"
          onClick={onClick}
          className="line-clamp-2 cursor-pointer text-left text-[13px] font-semibold leading-snug text-pw-teal transition-colors group-hover:text-pw-cyan"
        >
          {title}
        </button>

        {sellerName ? (
          <p className="mt-1 truncate text-[11px] text-slate-400">
            by {sellerName}
          </p>
        ) : null}

        <div className="mt-auto border-t border-pw-border/80 pt-3 mt-3 flex items-center justify-between gap-2">
          <div className="flex flex-col leading-tight">
            {hasDiscount ? (
              <span className="text-[11px] text-slate-400 line-through tabular-nums">
                ₹{originalPrice.toLocaleString('en-IN')}
              </span>
            ) : null}
            <span className="text-[15px] font-bold text-pw-cyan tabular-nums">
              ₹{price.toLocaleString('en-IN')}
            </span>
          </div>

          <button
            type="button"
            disabled={!inStock}
            onClick={onAddToCart}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold text-pw-teal transition hover:bg-pw-ice disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{inStock ? 'Add to cart' : 'Out of stock'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
