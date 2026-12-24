import { useState, type FormEvent } from 'react';
import { Link } from '@petworld/ui';
import {
  CalendarCheck,
  Heart,
  Package,
  ShieldCheck,
  ShoppingCart,
  Store,
  Trash2,
  User,
} from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  FormInput,
  Logo,
  StatusBadge,
} from '@petworld/ui';
import { useAppStore } from '../store/useAppStore';

export function CartPage() {
  const cart = useAppStore((s) => s.cart);
  const updateQty = useAppStore((s) => s.updateQty);
  const removeFromCart = useAppStore((s) => s.removeFromCart);

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">Shopping Cart</h1>

      {cart.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart className="h-7 w-7 text-pw-cyan" />}
          title="Your cart is empty"
          description="Add pet food, toys, beds, or grooming supplies from our multi-vendor marketplace. Live animals and rescue adoptions never use ordinary product checkout."
          action={
            <Link to="/shop">
              <Button>Browse Pet Products</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-8">
            {cart.map((item) => (
              <Card key={item.id} className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-sm font-bold text-pw-teal">{item.title}</h3>
                  {item.sellerName ? (
                    <p className="text-xs text-slate-400">by {item.sellerName}</p>
                  ) : null}
                  <p className="mt-1 text-sm font-extrabold text-pw-cyan tabular-nums">
                    ₹{item.price.toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateQty(item.id, item.quantity - 1)}
                  >
                    -
                  </Button>
                  <span className="w-6 text-center text-sm font-bold tabular-nums">
                    {item.quantity}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => updateQty(item.id, item.quantity + 1)}
                  >
                    +
                  </Button>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeFromCart(item.id)}
                    className="ml-2 cursor-pointer text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
          <Card className="h-fit space-y-4 lg:col-span-4">
            <h2 className="text-base font-bold text-pw-teal">Order Summary</h2>
            <div className="flex justify-between text-sm text-slate-600">
              <span>Subtotal</span>
              <span className="font-bold text-pw-teal tabular-nums">
                ₹{subtotal.toLocaleString('en-IN')}
              </span>
            </div>
            <Link to="/checkout" className="block">
              <Button className="w-full" size="lg">
                Proceed to Checkout
              </Button>
            </Link>
          </Card>
        </div>
      )}
    </div>
  );
}

export function CheckoutPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">Checkout</h1>
      <EmptyState
        icon={<Package className="h-7 w-7 text-pw-cyan" />}
        title="Multi-Vendor Order & Payment Checkout Coming Soon"
        description="Parent orders, seller-specific sub-orders, hybrid delivery calculation, and verified payment webhooks will activate with the Orders & Payments API milestone."
        action={
          <Link to="/cart">
            <Button variant="outline">Back to Cart</Button>
          </Link>
        }
      />
    </div>
  );
}

export function WishlistPage() {
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">My Wishlist</h1>
      <EmptyState
        icon={<Heart className="h-7 w-7 text-rose-500" />}
        iconBg="bg-rose-50"
        title={
          wishlistIds.length === 0
            ? 'No saved items yet'
            : `${wishlistIds.length} saved item(s)`
        }
        description="Tap the heart icon on products to bookmark essentials for later."
        action={
          <Link to="/shop">
            <Button>Explore Shop</Button>
          </Link>
        }
      />
    </div>
  );
}

export function MyOrdersPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">My Orders</h1>
      <EmptyState
        icon={<Package className="h-7 w-7 text-pw-cyan" />}
        title="Sign in to view your orders"
        description="Multi-vendor orders and seller-wise delivery tracking will appear here once Authentication and Orders APIs are live."
        action={
          <Link to="/login">
            <Button>Login / Sign Up</Button>
          </Link>
        }
      />
    </div>
  );
}

export function MyAdoptionApplicationsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">
        My Adoption Applications
      </h1>
      <EmptyState
        icon={<Heart className="h-7 w-7 text-emerald-600" />}
        iconBg="bg-pw-mint"
        title="Track your rescue applications"
        description="Connected to GET /api/v1/adoption/applications/mine. Sign in to view SUBMITTED, UNDER_REVIEW, APPROVED, or COMPLETED applications."
        action={
          <div className="flex flex-wrap justify-center gap-2.5">
            <Link to="/login">
              <Button>Sign In</Button>
            </Link>
            <Link to="/adoption">
              <Button variant="outline">Browse Adoptions</Button>
            </Link>
          </div>
        }
      />
    </div>
  );
}

export function MyBookingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">My Bookings</h1>
      <EmptyState
        icon={<CalendarCheck className="h-7 w-7 text-pw-cyan" />}
        title="No service bookings yet"
        description="Veterinary, grooming, boarding, and training appointments will appear here once Bookings API is enabled."
        action={
          <Link to="/services">
            <Button>Explore Services</Button>
          </Link>
        }
      />
    </div>
  );
}

export function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-extrabold text-pw-teal">User Profile</h1>
      <EmptyState
        icon={<User className="h-7 w-7 text-pw-teal" />}
        title="Sign in to manage your account"
        description="Manage saved addresses, notifications, orders, bookings, and adoption history once the Auth module is connected."
        action={
          <Link to="/login">
            <Button>Go to Login</Button>
          </Link>
        }
      />
    </div>
  );
}

export function SellerRegisterPage() {
  const [notice, setNotice] = useState('');
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNotice(
      'Seller onboarding UI is ready. Backend POST /api/v1/sellers/register will connect in the Auth & Seller milestone.',
    );
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <div className="rounded-[24px] border border-[#FBCFA5]/70 bg-[#FFF2E8] p-7">
        <StatusBadge tone="verified" className="mb-2 bg-white">
          <Store className="h-3.5 w-3.5 text-pw-cyan" /> Multi-Vendor Onboarding
        </StatusBadge>
        <h1 className="text-3xl font-extrabold text-pw-teal">
          Become a PetWorld Seller
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Sell pet food, toys, accessories, or submit compliance-verified animal
          listings with your pet shop / breeder registration.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormInput label="Business / Store Name" required placeholder="e.g. Happy Paws Care" />
            <FormInput label="Owner Full Name" required placeholder="Your full name" />
            <FormInput label="Business Email" type="email" required placeholder="store@example.com" />
            <FormInput label="Phone Number" required placeholder="+91 98765 43210" />
            <FormInput label="GST / Business Registration (Optional)" placeholder="GSTIN or Shop Act ID" />
            <FormInput label="City & State" required placeholder="Bengaluru, Karnataka" />
          </div>
          {notice ? (
            <div className="rounded-xl border border-pw-sky bg-pw-ice p-3 text-xs font-semibold text-pw-teal">
              {notice}
            </div>
          ) : null}
          <Button type="submit" size="lg">
            Submit Seller Application
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const isLogin = mode === 'login';
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNotice(
      `The ${isLogin ? 'login' : 'signup'} form UI is ready. JWT + bcrypt /api/v1/auth endpoints will connect in the upcoming Auth milestone.`,
    );
  };

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <Card className="space-y-6 p-7 sm:p-8">
        <div className="text-center">
          <Logo size="md" className="justify-center" />
          <h1 className="mt-4 text-2xl font-extrabold text-pw-teal">
            {isLogin ? 'Welcome back' : 'Create your account'}
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            {isLogin
              ? 'Sign in to access orders, bookings, and adoptions.'
              : 'Join PetWorld to shop, adopt ethically, and book pet care.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin ? (
            <FormInput label="Full Name" required placeholder="Your name" />
          ) : null}
          <FormInput
            label="Email Address"
            type="email"
            required
            placeholder="you@example.com"
          />
          <FormInput
            label="Password"
            type="password"
            required
            placeholder="••••••••"
          />
          {notice ? (
            <div className="rounded-xl border border-pw-sky bg-pw-ice p-3 text-xs font-medium text-pw-teal">
              <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-pw-cyan" />
              {notice}
            </div>
          ) : null}
          <Button type="submit" size="lg" className="w-full">
            {isLogin ? 'Login' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-xs text-slate-500">
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <Link
            to={isLogin ? '/signup' : '/login'}
            className="font-bold text-pw-cyan hover:underline"
          >
            {isLogin ? 'Sign Up' : 'Login'}
          </Link>
        </p>
      </Card>
    </div>
  );
}
