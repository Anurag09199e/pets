import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  sellerName?: string;
  imageUrl?: string;
}

interface AppStoreState {
  city: string;
  setCity: (city: string) => void;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  updateQty: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  wishlistIds: string[];
  toggleWishlist: (id: string) => void;
  newsletterEmail: string | null;
  setNewsletterEmail: (email: string) => void;
}

export const useAppStore = create<AppStoreState>()(
  persist(
    (set) => ({
      city: 'Bengaluru',
      setCity: (city) => set({ city }),
      cart: [],
      addToCart: (item) =>
        set((state) => {
          const existing = state.cart.find((c) => c.id === item.id);
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c,
              ),
            };
          }
          return { cart: [...state.cart, { ...item, quantity: 1 }] };
        }),
      updateQty: (id, quantity) =>
        set((state) => ({
          cart:
            quantity <= 0
              ? state.cart.filter((c) => c.id !== id)
              : state.cart.map((c) => (c.id === id ? { ...c, quantity } : c)),
        })),
      removeFromCart: (id) =>
        set((state) => ({ cart: state.cart.filter((c) => c.id !== id) })),
      clearCart: () => set({ cart: [] }),
      wishlistIds: [],
      toggleWishlist: (id) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(id)
            ? state.wishlistIds.filter((w) => w !== id)
            : [...state.wishlistIds, id],
        })),
      newsletterEmail: null,
      setNewsletterEmail: (email) => set({ newsletterEmail: email }),
    }),
    { name: 'petworld-web-store' },
  ),
);
