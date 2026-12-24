import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from '@petworld/ui';
import {
  Boxes,
  FileText,
  IndianRupee,
  LayoutDashboard,
  Package,
  PawPrint,
  Percent,
  PlusCircle,
  Settings,
  ShoppingBag,
  Store,
  Truck,
  Wallet,
} from 'lucide-react';
import {
  MobileMenuButton,
  Sidebar,
  StatusBadge,
  type SidebarNavItem,
} from '@petworld/ui';

export const SELLER_NAV_ITEMS: SidebarNavItem[] = [
  { section: 'Overview', label: 'Dashboard', path: '/', icon: <LayoutDashboard className="h-4 w-4" /> },

  { section: 'Catalog', label: 'My Products', path: '/products', icon: <Package className="h-4 w-4" /> },
  { section: 'Catalog', label: 'Add Product', path: '/products/new', icon: <PlusCircle className="h-4 w-4" /> },
  { section: 'Catalog', label: 'Inventory', path: '/inventory', icon: <Boxes className="h-4 w-4" /> },
  { section: 'Catalog', label: 'My Animal Listings', path: '/animals', icon: <PawPrint className="h-4 w-4" /> },

  { section: 'Fulfillment', label: 'Orders', path: '/orders', icon: <ShoppingBag className="h-4 w-4" /> },
  { section: 'Fulfillment', label: 'Delivery', path: '/delivery', icon: <Truck className="h-4 w-4" /> },

  { section: 'Finance', label: 'Earnings', path: '/earnings', icon: <IndianRupee className="h-4 w-4" /> },
  { section: 'Finance', label: 'Commissions', path: '/commissions', icon: <Percent className="h-4 w-4" /> },
  { section: 'Finance', label: 'Payouts', path: '/payouts', icon: <Wallet className="h-4 w-4" /> },

  { section: 'Account', label: 'Store Profile', path: '/profile', icon: <Store className="h-4 w-4" /> },
  { section: 'Account', label: 'Documents', path: '/documents', icon: <FileText className="h-4 w-4" /> },
  { section: 'Account', label: 'Settings', path: '/settings', icon: <Settings className="h-4 w-4" /> },
];

export function SellerLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentItem =
    SELLER_NAV_ITEMS.find((item) => item.path === location.pathname) ??
    SELLER_NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-pw-app text-slate-800">
      <Sidebar
        subtitle="Seller Hub"
        items={SELLER_NAV_ITEMS}
        activePath={location.pathname}
        onNavigate={(path) => navigate(path)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        footer={
          <div className="rounded-xl bg-[#FDF2E9] p-3 text-xs">
            <p className="font-bold text-pw-teal">Compliance Reminder</p>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Animal listings require admin verification before going live.
            </p>
          </div>
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-pw-border bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <MobileMenuButton onClick={() => setMobileOpen(true)} />
            <div className="min-w-0">
              <p className="hidden text-[11px] font-medium text-slate-400 sm:block">
                Seller Portal / <span className="text-pw-cyan">{currentItem.section}</span>
              </p>
              <h1 className="truncate text-base font-extrabold text-pw-teal">
                {currentItem.label}
              </h1>
            </div>
          </div>
          <StatusBadge tone="verified">Vendor Account</StatusBadge>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
