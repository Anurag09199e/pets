import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from '@petworld/ui';
import {
  BarChart3,
  Bell,
  CalendarCheck,
  CreditCard,
  FileCheck2,
  FolderTree,
  Heart,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquareWarning,
  Package,
  PawPrint,
  Percent,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Store,
  TicketPercent,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import {
  MobileMenuButton,
  SearchInput,
  Sidebar,
  StatusBadge,
  type SidebarNavItem,
} from '@petworld/ui';

export const ADMIN_NAV_ITEMS: SidebarNavItem[] = [
  { section: 'Dashboard', label: 'Overview', path: '/', icon: <LayoutDashboard className="h-4 w-4" /> },

  { section: 'Directory', label: 'Users', path: '/users', icon: <Users className="h-4 w-4" /> },
  { section: 'Directory', label: 'Sellers', path: '/sellers', icon: <Store className="h-4 w-4" /> },
  { section: 'Directory', label: 'Service Providers', path: '/service-providers', icon: <ShieldCheck className="h-4 w-4" /> },

  { section: 'Marketplace', label: 'Products', path: '/products', icon: <Package className="h-4 w-4" /> },
  { section: 'Marketplace', label: 'Categories', path: '/categories', icon: <FolderTree className="h-4 w-4" /> },
  { section: 'Marketplace', label: 'Animal Marketplace', path: '/animals', icon: <PawPrint className="h-4 w-4" /> },
  { section: 'Marketplace', label: 'Adoption Management', path: '/adoptions', icon: <Heart className="h-4 w-4" /> },
  { section: 'Marketplace', label: 'Adoption Applications', path: '/adoption-applications', icon: <FileCheck2 className="h-4 w-4" /> },

  { section: 'Operations', label: 'Orders', path: '/orders', icon: <ShoppingBag className="h-4 w-4" /> },
  { section: 'Operations', label: 'Bookings', path: '/bookings', icon: <CalendarCheck className="h-4 w-4" /> },
  { section: 'Operations', label: 'Delivery Management', path: '/delivery', icon: <Truck className="h-4 w-4" /> },

  { section: 'Finance', label: 'Payments', path: '/payments', icon: <CreditCard className="h-4 w-4" /> },
  { section: 'Finance', label: 'Commissions', path: '/commissions', icon: <Percent className="h-4 w-4" /> },
  { section: 'Finance', label: 'Payouts', path: '/payouts', icon: <Wallet className="h-4 w-4" /> },

  { section: 'Engagement', label: 'Reviews', path: '/reviews', icon: <Star className="h-4 w-4" /> },
  { section: 'Engagement', label: 'Coupons', path: '/coupons', icon: <TicketPercent className="h-4 w-4" /> },
  { section: 'Engagement', label: 'Banners', path: '/banners', icon: <ImageIcon className="h-4 w-4" /> },
  { section: 'Engagement', label: 'Support Tickets', path: '/support-tickets', icon: <MessageSquareWarning className="h-4 w-4" /> },

  { section: 'System', label: 'Reports', path: '/reports', icon: <BarChart3 className="h-4 w-4" /> },
  { section: 'System', label: 'Settings', path: '/settings', icon: <Settings className="h-4 w-4" /> },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');

  const currentItem =
    ADMIN_NAV_ITEMS.find((item) => item.path === location.pathname) ??
    ADMIN_NAV_ITEMS[0];

  return (
    <div className="flex min-h-screen bg-pw-app text-slate-800">
      <Sidebar
        subtitle="Super Admin"
        items={ADMIN_NAV_ITEMS}
        activePath={location.pathname}
        onNavigate={(path) => navigate(path)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        footer={
          <div className="rounded-xl bg-pw-ice p-3 text-xs">
            <p className="font-bold text-pw-teal">PetWorld Control</p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Admin RBAC enforced on API routes.
            </p>
          </div>
        }
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-pw-border bg-white/95 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <MobileMenuButton onClick={() => setMobileOpen(true)} />
            <div className="min-w-0">
              <div className="hidden items-center gap-1.5 text-[11px] font-medium text-slate-400 sm:flex">
                <span>Admin</span>
                <span>/</span>
                <span className="text-pw-cyan">{currentItem.section}</span>
              </div>
              <h1 className="truncate text-base font-extrabold text-pw-teal">
                {currentItem.label}
              </h1>
            </div>
          </div>

          <div className="hidden w-full max-w-xs md:block">
            <SearchInput
              size="sm"
              value={search}
              onChange={setSearch}
              placeholder="Search orders, sellers, pets..."
            />
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              aria-label="Notifications"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pw-border bg-white text-pw-teal hover:border-pw-cyan"
            >
              <Bell className="h-4 w-4" />
            </button>
            <StatusBadge tone="verified" className="hidden sm:inline-flex">
              Super Admin
            </StatusBadge>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
