import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { Footer, Link, Logo, SearchInput, useLocation, useNavigate } from '@petworld/ui';
import { FEATURED_NAV_BRANDS, MEGA_NAV_ITEMS, type MegaMenuConfig } from '../data/megaMenus';
import { FOOTER_COLUMNS, INDIAN_CITIES, SHOP_CATEGORIES } from '../data/storefront';
import { useAppStore } from '../store/useAppStore';

export function Layout({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [searchValue, setSearchValue] = useState('');
  const [searchCategory, setSearchCategory] = useState<string>('All Categories');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>('dogs');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const city = useAppStore((s) => s.city);
  const setCity = useAppStore((s) => s.setCity);
  const cartCount = useAppStore((s) =>
    s.cart.reduce((sum, item) => sum + item.quantity, 0),
  );
  const wishlistCount = useAppStore((s) => s.wishlistIds.length);

  const activeMegaMenu: MegaMenuConfig | undefined = MEGA_NAV_ITEMS.find(
    (item) => item.id === openMenuId && item.columns && item.columns.length > 0,
  );

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => setOpenMenuId(null), 130);
  };

  // Close mega-menu on route change
  useEffect(() => {
    setOpenMenuId(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  // Close mega-menu on Escape or click outside
  useEffect(() => {
    if (!openMenuId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenuId(null);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        setOpenMenuId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [openMenuId]);

  useEffect(() => () => cancelClose(), []);

  const handleSearch = () => {
    const q = searchValue.trim();
    if (searchCategory === 'Animal Marketplace') {
      navigate(`/animals${q ? `?search=${encodeURIComponent(q)}` : ''}`);
      return;
    }
    const params = new URLSearchParams();
    if (q) params.set('search', q);
    if (searchCategory && searchCategory !== 'All Categories') {
      params.set('category', searchCategory);
    }
    const qs = params.toString();
    navigate(`/shop${qs ? `?${qs}` : ''}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#3B3632]">
      {/* HUFT Signature Top Announcement Bar */}
      <div className="bg-pw-cyan text-white">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-center gap-x-6 gap-y-1 px-4 py-1.5 text-center text-[11px] font-bold tracking-wide sm:text-xs">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3 w-3" />
            Free Delivery on Pet Essentials above ₹699
          </span>
          <span className="hidden opacity-60 sm:inline">|</span>
          <span className="hidden sm:inline">Verified Animals &amp; Ethical Rescue Adoption</span>
          <span className="hidden opacity-60 md:inline">|</span>
          <span className="hidden md:inline">Book Pet Spa &amp; Licensed Vets</span>
        </div>
      </div>

      {/* Sticky Header + Full-Width Mega Menu */}
      <header
        ref={navContainerRef}
        className="sticky top-0 z-40 border-b border-pw-border bg-white/98 backdrop-blur-md"
        onMouseLeave={scheduleClose}
      >
        {/* Main Row */}
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-[74px] items-center justify-between gap-3 sm:gap-5">
            <div className="flex shrink-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-pw-border text-pw-teal md:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <Link to="/" className="shrink-0 focus:outline-none">
                <Logo size="md" />
              </Link>
            </div>

            <div className="hidden min-w-0 max-w-xl flex-1 lg:block">
              <SearchInput
                value={searchValue}
                onChange={setSearchValue}
                onSubmit={handleSearch}
                categories={[...SHOP_CATEGORIES]}
                selectedCategory={searchCategory}
                onCategoryChange={setSearchCategory}
                placeholder="Search food, treats, toys, breeds, vets..."
              />
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <div className="relative hidden items-center rounded-full border border-pw-border bg-[#FFF6F0] px-2.5 py-1.5 text-xs font-bold text-pw-teal xl:flex">
                <MapPin className="mr-1 h-3.5 w-3.5 text-pw-cyan" />
                <select
                  aria-label="Select city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="cursor-pointer appearance-none bg-transparent pr-4 text-xs font-bold text-pw-teal focus:outline-none"
                >
                  {INDIAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2 h-3 w-3 text-[#736B64]" />
              </div>

              <Link
                to="/login"
                className="hidden items-center gap-1.5 rounded-full border border-pw-border bg-white px-3.5 py-1.5 text-xs font-bold text-pw-teal transition hover:border-pw-cyan hover:text-pw-cyan sm:inline-flex"
              >
                <User className="h-3.5 w-3.5" />
                <span className="whitespace-nowrap">Login / Sign Up</span>
              </Link>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-pw-teal transition hover:bg-[#FFF2E8] hover:text-pw-cyan"
              >
                <Heart className="h-5 w-5" />
                {wishlistCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pw-cyan px-1 text-[10px] font-bold text-white">
                    {wishlistCount}
                  </span>
                ) : null}
              </Link>

              <Link
                to="/cart"
                aria-label="Shopping cart"
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-pw-teal transition hover:bg-[#FFF2E8] hover:text-pw-cyan"
              >
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pw-cyan px-1 text-[10px] font-bold text-white">
                    {cartCount}
                  </span>
                ) : null}
              </Link>
            </div>
          </div>

          {/* Mobile/Tablet search bar */}
          <div className="pb-3 lg:hidden">
            <SearchInput
              size="sm"
              value={searchValue}
              onChange={setSearchValue}
              onSubmit={handleSearch}
              placeholder="Search food, toys, breeds, vets..."
            />
          </div>
        </div>

        {/* Desktop Sub-Nav Bar with Hover + Click Mega-Menus */}
        <div className="relative hidden border-t border-pw-border/80 bg-white md:block">
          <div className="mx-auto flex h-12 max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <nav className="flex h-full items-center gap-6 lg:gap-7" aria-label="Main categories">
              {MEGA_NAV_ITEMS.map((item) => {
                const hasMenu = Boolean(item.columns && item.columns.length > 0);
                const isOpen = openMenuId === item.id;

                if (!hasMenu) {
                  return (
                    <Link
                      key={item.id}
                      to={item.to}
                      onMouseEnter={() => {
                        cancelClose();
                        setOpenMenuId(null);
                      }}
                      className="relative inline-flex h-full shrink-0 items-center whitespace-nowrap text-[14px] font-bold text-pw-teal transition-colors hover:text-pw-cyan"
                    >
                      {item.floatingBadge ? (
                        <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 rounded-full bg-[#3A2B26] px-1.5 py-[1px] text-[9px] font-extrabold leading-none text-white shadow-xs">
                          {item.floatingBadge}
                        </span>
                      ) : null}
                      <span>{item.label}</span>
                    </Link>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-expanded={isOpen}
                    onMouseEnter={() => {
                      cancelClose();
                      setOpenMenuId(item.id);
                    }}
                    onClick={() =>
                      setOpenMenuId((prev) => (prev === item.id ? null : item.id))
                    }
                    className={`relative inline-flex h-full shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap text-[14px] font-bold transition-colors ${
                      isOpen ? 'text-pw-cyan' : 'text-pw-teal hover:text-pw-cyan'
                    }`}
                  >
                    {item.floatingBadge ? (
                      <span className="absolute -top-0.5 left-1/2 -translate-x-1/2 rounded-full bg-pw-cyan px-1.5 py-[1px] text-[9px] font-extrabold leading-none text-white shadow-xs">
                        {item.floatingBadge}
                      </span>
                    ) : null}
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-pw-cyan' : 'text-[#5B524B]'
                      }`}
                    />
                    {/* HUFT Signature Orange Active Bottom Bar */}
                    <span
                      className={`absolute bottom-0 left-0 right-0 h-[3px] rounded-t-full bg-pw-cyan transition-opacity duration-150 ${
                        isOpen ? 'opacity-100' : 'opacity-0'
                      }`}
                    />
                  </button>
                );
              })}
            </nav>

            {/* Right-side compact brand badges (matching reference screenshot) */}
            <div className="hidden items-center gap-2 xl:flex">
              {FEATURED_NAV_BRANDS.map((brand) => (
                <Link
                  key={brand.name}
                  to={brand.to}
                  className={`inline-flex h-7 items-center justify-center rounded-md px-2.5 text-[10px] font-extrabold tracking-tight transition hover:opacity-90 ${brand.bg} ${brand.text}`}
                >
                  {brand.name}
                </Link>
              ))}
            </div>
          </div>

          {/* FULL-WIDTH MEGA-MENU DROPDOWN PANEL */}
          {activeMegaMenu && activeMegaMenu.columns ? (
            <div
              onMouseEnter={cancelClose}
              onMouseLeave={scheduleClose}
              className="absolute left-0 right-0 top-full z-50 border-t border-pw-border bg-white shadow-[0_22px_48px_rgba(31,29,27,0.12)]"
            >
              <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8">
                <div
                  className={`grid gap-x-8 gap-y-7 ${
                    activeMegaMenu.columns.length >= 6
                      ? 'grid-cols-3 lg:grid-cols-6'
                      : activeMegaMenu.columns.length === 4
                        ? 'grid-cols-2 lg:grid-cols-4'
                        : 'grid-cols-2 lg:grid-cols-3'
                  }`}
                >
                  {activeMegaMenu.columns.map((column, colIdx) => (
                    <div key={`${activeMegaMenu.id}-col-${colIdx}`} className="space-y-6">
                      {column.sections.map((section, secIdx) => (
                        <div
                          key={section.title}
                          className={
                            secIdx > 0 ? 'border-t border-[#F0EAE5] pt-5' : ''
                          }
                        >
                          <div className="mb-3 flex flex-wrap items-center gap-1.5">
                            {section.titleTo ? (
                              <Link
                                to={section.titleTo}
                                onClick={() => setOpenMenuId(null)}
                                className="text-[12px] font-extrabold uppercase tracking-[0.04em] text-pw-teal transition-colors hover:text-pw-cyan"
                              >
                                {section.title}
                              </Link>
                            ) : (
                              <span className="text-[12px] font-extrabold uppercase tracking-[0.04em] text-pw-teal">
                                {section.title}
                              </span>
                            )}
                            {section.titleBadge ? (
                              <span className="inline-flex items-center rounded-full bg-pw-cyan px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-white">
                                {section.titleBadge}
                              </span>
                            ) : null}
                          </div>

                          {section.links.length > 0 ? (
                            <ul className="space-y-2.5">
                              {section.links.map((link) => (
                                <li key={link.label}>
                                  <Link
                                    to={link.to}
                                    onClick={() => setOpenMenuId(null)}
                                    className="group/item inline-flex flex-wrap items-center gap-1.5 text-[13px] font-medium text-[#3B3632] transition-colors hover:text-pw-cyan"
                                  >
                                    <span className="group-hover/item:translate-x-0.5 transition-transform">
                                      {link.label}
                                    </span>
                                    {link.badge ? (
                                      <span className="inline-flex items-center rounded-full bg-pw-cyan px-2 py-0.5 text-[9px] font-extrabold text-white">
                                        {link.badge}
                                      </span>
                                    ) : null}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {/* Mobile slide-over drawer with collapsible category accordions */}
      {mobileMenuOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-[#1F1D1B]/40 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 flex h-full w-80 max-w-[86vw] flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-pw-border px-5">
              <Logo size="sm" />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#736B64] hover:bg-pw-subtle"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto p-4">
              {MEGA_NAV_ITEMS.map((item) => {
                const hasMenu = Boolean(item.columns && item.columns.length > 0);
                const expanded = mobileExpandedId === item.id;

                if (!hasMenu) {
                  return (
                    <Link
                      key={item.id}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block rounded-xl px-3.5 py-2.5 text-sm font-bold ${
                        item.highlight
                          ? 'bg-[#FFF1E6] text-pw-cyan'
                          : 'text-pw-teal hover:bg-[#FFF6F0]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }

                return (
                  <div key={item.id} className="rounded-xl border border-pw-border/60">
                    <button
                      type="button"
                      onClick={() =>
                        setMobileExpandedId((prev) =>
                          prev === item.id ? null : item.id,
                        )
                      }
                      className="flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-sm font-bold text-pw-teal"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${
                          expanded ? 'rotate-180 text-pw-cyan' : 'text-[#736B64]'
                        }`}
                      />
                    </button>
                    {expanded ? (
                      <div className="space-y-4 border-t border-pw-border/60 bg-[#FFFBF8] px-3.5 py-3">
                        {item.columns!.flatMap((col) => col.sections).map((section) => (
                          <div key={section.title} className="space-y-1.5">
                            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-pw-cyan">
                              {section.title}
                              {section.titleBadge ? (
                                <span className="rounded-full bg-pw-cyan px-1.5 py-0.5 text-[8px] text-white">
                                  {section.titleBadge}
                                </span>
                              ) : null}
                            </p>
                            <div className="space-y-1 pl-1">
                              {section.links.map((link) => (
                                <Link
                                  key={link.label}
                                  to={link.to}
                                  onClick={() => setMobileMenuOpen(false)}
                                  className="block py-0.5 text-xs font-medium text-[#3B3632] hover:text-pw-cyan"
                                >
                                  {link.label}
                                </Link>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}

              <hr className="my-3 border-pw-border" />
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-bold text-pw-cyan hover:bg-[#FFF6F0]"
              >
                Login / Sign Up
              </Link>
              <Link
                to="/my-orders"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5B524B] hover:bg-pw-subtle"
              >
                My Orders
              </Link>
              <Link
                to="/my-adoption-applications"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5B524B] hover:bg-pw-subtle"
              >
                My Adoption Applications
              </Link>
              <Link
                to="/my-bookings"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5B524B] hover:bg-pw-subtle"
              >
                My Bookings
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5B524B] hover:bg-pw-subtle"
              >
                User Profile
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      <main className="flex-1">{children}</main>

      <Footer columns={FOOTER_COLUMNS} onNavigate={(href) => navigate(href)} />
    </div>
  );
}
