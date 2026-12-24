import { useState } from 'react';
import { useNavigate } from '@petworld/ui';
import { useQuery } from '@tanstack/react-query';
import {
  CalendarCheck,
  CheckCircle2,
  Database,
  Heart,
  IndianRupee,
  Package,
  PawPrint,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
} from 'lucide-react';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  FilterDropdown,
  Modal,
  SearchInput,
  StatCard,
  StatusBadge,
} from '@petworld/ui';
import { adminApi, type AdminAdoptionRow, type AdminAnimalRow } from '../lib/api';

export function OverviewPage() {
  const navigate = useNavigate();
  const healthQuery = useQuery({
    queryKey: ['admin', 'health'],
    queryFn: ({ signal }) => adminApi.getHealth(signal),
  });
  const animalsQuery = useQuery({
    queryKey: ['admin', 'animals'],
    queryFn: ({ signal }) => adminApi.listPublicAnimals(signal),
  });
  const adoptionQuery = useQuery({
    queryKey: ['admin', 'adoptions'],
    queryFn: ({ signal }) => adminApi.listPublicAdoptions(signal),
  });
  const productsQuery = useQuery({
    queryKey: ['admin', 'products', 'count'],
    queryFn: ({ signal }) => adminApi.listProducts({ page: 1, limit: 1 }, signal),
  });

  const health = healthQuery.data?.data;
  const animalCount = animalsQuery.data?.data?.pagination.total ?? 0;
  const adoptionCount = adoptionQuery.data?.data?.pagination.total ?? 0;
  const productCount = productsQuery.data?.data?.pagination.total ?? 0;

  return (
    <div className="space-y-6">
      {/* Welcome Banner matching reference sky-blue + teal aesthetic */}
      <div className="flex flex-col justify-between gap-4 rounded-[24px] bg-gradient-to-r from-[#1F1D1B] via-[#3A251A] to-[#F16222] p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <StatusBadge className="mb-2 border-white/25 bg-white/15 text-white">
            Live MongoDB Status:{' '}
            {health ? `${health.status.toUpperCase()} (${health.database.status})` : 'Checking...'}
          </StatusBadge>
          <h2 className="text-2xl font-extrabold tracking-tight">
            PetWorld Operations Overview
          </h2>
          <p className="mt-1 text-sm text-sky-100/85">
            Monitor compliance queues, multi-vendor revenue, adoptions, and API health in real time.
          </p>
        </div>
        <Button
          variant="pill-light"
          size="sm"
          onClick={() => {
            healthQuery.refetch();
            animalsQuery.refetch();
            adoptionQuery.refetch();
          }}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${healthQuery.isFetching ? 'animate-spin' : ''}`} />
          Refresh Live Data
        </Button>
      </div>

      {/* KPI Stat Cards — using honest live values or "—" where module API is upcoming */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Revenue"
          value="—"
          subtitle="Awaiting Orders & Payments API"
          icon={<IndianRupee className="h-5 w-5" />}
          iconBg="bg-[#EAF7F0] text-emerald-700"
        />
        <StatCard
          label="Total Orders"
          value="—"
          subtitle="Awaiting Orders API"
          icon={<ShoppingBag className="h-5 w-5" />}
          iconBg="bg-[#EAF4FA] text-pw-cyan"
        />
        <StatCard
          label="Verified Animals"
          value={animalCount}
          trend="Live DB"
          trendTone="positive"
          subtitle="Published commercial"
          icon={<PawPrint className="h-5 w-5" />}
          iconBg="bg-[#FDF2E9] text-amber-700"
        />
        <StatCard
          label="Available Adoptions"
          value={adoptionCount}
          trend="Live DB"
          trendTone="positive"
          subtitle="Shelter listings"
          icon={<Heart className="h-5 w-5" />}
          iconBg="bg-[#FCEEF1] text-rose-600"
        />
        <StatCard
          label="Total Customers"
          value="—"
          subtitle="Awaiting Users API"
          icon={<Users className="h-5 w-5" />}
          iconBg="bg-[#EAF2FA] text-pw-teal"
        />
        <StatCard
          label="Total Sellers"
          value="—"
          subtitle="Awaiting Sellers API"
          icon={<Store className="h-5 w-5" />}
          iconBg="bg-[#FCF7E3] text-amber-700"
        />
        <StatCard
          label="Total Products"
          value={productCount}
          trend="Live DB"
          trendTone="positive"
          subtitle="Across 10 categories"
          icon={<Package className="h-5 w-5" />}
          iconBg="bg-[#F8EEF4] text-pw-teal"
        />
        <StatCard
          label="Service Bookings"
          value="—"
          subtitle="Awaiting Bookings API"
          icon={<CalendarCheck className="h-5 w-5" />}
          iconBg="bg-[#EAF4FA] text-pw-cyan"
        />
      </div>

      {/* Infrastructure & Quick Actions */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-pw-teal">
                Backend &amp; MongoDB Atlas Health
              </h3>
              <p className="text-xs text-slate-500">
                Real-time telemetry from GET /api/v1/health
              </p>
            </div>
            <StatusBadge
              tone={health?.database.status === 'connected' ? 'success' : 'warning'}
            >
              {health?.database.status ?? 'loading'}
            </StatusBadge>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-pw-border bg-pw-app p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-400">
                Service
              </p>
              <p className="mt-1 text-sm font-bold text-pw-teal">
                {health?.service ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-pw-border bg-pw-app p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-400">
                Database
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-pw-teal capitalize">
                <Database className="h-3.5 w-3.5 text-pw-cyan" />
                {health?.database.status ?? '—'}
              </p>
            </div>
            <div className="rounded-xl border border-pw-border bg-pw-app p-3.5">
              <p className="text-[11px] font-semibold uppercase text-slate-400">
                Uptime
              </p>
              <p className="mt-1 text-sm font-bold text-pw-teal tabular-nums">
                {health ? `${health.uptimeSeconds}s` : '—'}
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-3 lg:col-span-5">
          <h3 className="text-base font-bold text-pw-teal">Live API Queues</h3>
          <p className="text-xs text-slate-500">
            Jump straight into modules already connected to MongoDB Atlas.
          </p>
          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('/animals')}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-pw-border bg-pw-app px-4 py-3 text-left text-sm font-semibold text-pw-teal transition hover:border-pw-cyan hover:bg-pw-ice"
            >
              <span className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-pw-cyan" />
                Animal Compliance Rules
              </span>
              <span className="text-xs text-pw-cyan">Open →</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/adoptions')}
              className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-pw-border bg-pw-app px-4 py-3 text-left text-sm font-semibold text-pw-teal transition hover:border-pw-cyan hover:bg-pw-ice"
            >
              <span className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-emerald-600" />
                Adoption Listings
              </span>
              <span className="text-xs text-pw-cyan">Open →</span>
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}

export function AdminAnimalsPage() {
  const [rulesOpen, setRulesOpen] = useState(false);
  const [search, setSearch] = useState('');
  const animalsQuery = useQuery({
    queryKey: ['admin', 'animals'],
    queryFn: ({ signal }) => adminApi.listPublicAnimals(signal),
  });
  const rulesQuery = useQuery({
    queryKey: ['admin', 'compliance-rules'],
    queryFn: ({ signal }) => adminApi.getComplianceRules(signal),
  });

  const rows: AdminAnimalRow[] = (animalsQuery.data?.data?.items ?? []).filter(
    (r) =>
      !search.trim() ||
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.breed.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-pw-teal">
            Commercial Animal Marketplace
          </h2>
          <p className="text-xs text-slate-500">
            Live verified listings from GET /api/v1/animals. Protected compliance queue requires Admin JWT.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setRulesOpen(true)}>
          <ShieldCheck className="h-4 w-4 text-pw-cyan" />
          View Compliance Rules
        </Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="w-full max-w-sm">
          <SearchInput
            size="sm"
            value={search}
            onChange={setSearch}
            placeholder="Filter by title or breed..."
          />
        </div>
        <FilterDropdown
          value="APPROVED"
          onChange={() => {}}
          options={[
            { label: 'Published & Verified', value: 'APPROVED' },
            { label: 'Pending Compliance (JWT)', value: 'PENDING_COMPLIANCE' },
          ]}
        />
      </div>

      <DataTable
        rows={rows}
        getRowKey={(r) => r._id}
        isLoading={animalsQuery.isLoading}
        columns={[
          { key: 'title', header: 'Listing', render: (r) => <span className="font-bold text-pw-teal">{r.title}</span> },
          { key: 'species', header: 'Species / Breed', render: (r) => `${r.species} · ${r.breed}` },
          { key: 'location', header: 'Location', render: (r) => `${r.location.city}, ${r.location.state}` },
          { key: 'price', header: 'Price', align: 'right', render: (r) => <span className="font-bold tabular-nums">₹{r.price.toLocaleString('en-IN')}</span> },
          { key: 'status', header: 'Compliance', render: (r) => <StatusBadge tone="verified">{r.compliance.complianceCheckStatus}</StatusBadge> },
        ]}
        emptyState={
          <EmptyState
            icon={<PawPrint className="h-6 w-6 text-pw-cyan" />}
            title="No verified commercial listings in MongoDB yet"
            description="Submit listings via POST /api/v1/animals (Seller JWT) and approve via PATCH /api/v1/animals/:id/compliance-review (Admin JWT)."
          />
        }
      />

      <Modal
        open={rulesOpen}
        onClose={() => setRulesOpen(false)}
        title="Animal Marketplace Compliance Policy"
        description="Served live from GET /api/v1/animals/compliance-rules"
        size="lg"
      >
        <div className="space-y-4 text-sm text-slate-600">
          <p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
            {rulesQuery.data?.data?.prohibitedNotice}
          </p>
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase text-pw-teal">
              Required Before Publication
            </h4>
            <ul className="space-y-1.5">
              {(rulesQuery.data?.data?.requiredForPublication ?? []).map((item) => (
                <li key={item} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export function AdminAdoptionsPage() {
  const query = useQuery({
    queryKey: ['admin', 'adoptions'],
    queryFn: ({ signal }) => adminApi.listPublicAdoptions(signal),
  });

  const rows: AdminAdoptionRow[] = query.data?.data?.items ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-pw-teal">
          Adoption Management
        </h2>
        <p className="text-xs text-slate-500">
          Live rescue listings from GET /api/v1/adoption — completely separate from commercial sales.
        </p>
      </div>

      <DataTable
        rows={rows}
        getRowKey={(r) => r._id}
        isLoading={query.isLoading}
        columns={[
          { key: 'name', header: 'Pet Name', render: (r) => <span className="font-bold text-pw-teal">{r.name}</span> },
          { key: 'species', header: 'Species / Breed', render: (r) => `${r.species} · ${r.breed}` },
          { key: 'size', header: 'Size', render: (r) => r.size },
          { key: 'location', header: 'Location', render: (r) => `${r.location.city}, ${r.location.state}` },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge tone="success">{r.status}</StatusBadge> },
        ]}
        emptyState={
          <EmptyState
            icon={<Heart className="h-6 w-6 text-emerald-600" />}
            iconBg="bg-pw-mint"
            title="No adoption listings in MongoDB yet"
            description="Registered shelters can submit adoption profiles via POST /api/v1/adoption (Shelter JWT), ready for admin review here."
          />
        }
      />
    </div>
  );
}

export function AdminProductsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: ({ signal }) => adminApi.listCategories(signal),
  });
  const productsQuery = useQuery({
    queryKey: ['admin', 'products', { search, category }],
    queryFn: ({ signal }) =>
      adminApi.listProducts(
        { limit: 100, search: search || undefined, category: category || undefined },
        signal,
      ),
  });

  const rows = productsQuery.data?.data?.items ?? [];
  const categories = categoriesQuery.data?.data ?? [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-pw-teal">Products Catalog</h2>
          <p className="text-xs text-slate-500">
            Live data from GET /api/v1/products ({productsQuery.data?.data?.pagination.total ?? 0} total)
          </p>
        </div>
        <StatusBadge tone="success">10 per category</StatusBadge>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-sm">
          <SearchInput size="sm" value={search} onChange={setSearch} placeholder="Search product or brand..." />
        </div>
        <FilterDropdown
          value={category}
          onChange={setCategory}
          placeholder="All categories"
          options={categories.map((c) => ({ label: `${c.name} (${c.productCount ?? 0})`, value: c.slug }))}
        />
      </div>
      <DataTable
        rows={rows}
        getRowKey={(r) => r._id}
        isLoading={productsQuery.isLoading}
        columns={[
          { key: 'name', header: 'Product', render: (r) => <span className="font-bold text-pw-teal">{r.name}</span> },
          { key: 'category', header: 'Category', render: (r) => `${r.categoryName} · ${r.subcategory}` },
          { key: 'brand', header: 'Brand', render: (r) => r.brand },
          { key: 'price', header: 'Price', align: 'right', render: (r) => <span className="font-bold tabular-nums">₹{(r.salePrice ?? r.price).toLocaleString('en-IN')}</span> },
          { key: 'stock', header: 'Stock', align: 'right', render: (r) => r.stockQuantity },
          { key: 'status', header: 'Status', render: (r) => <StatusBadge tone="success">{r.approvalStatus}</StatusBadge> },
        ]}
      />
    </div>
  );
}

export function AdminCategoriesPage() {
  const categoriesQuery = useQuery({
    queryKey: ['admin', 'categories'],
    queryFn: ({ signal }) => adminApi.listCategories(signal),
  });
  const rows = categoriesQuery.data?.data ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-pw-teal">Categories</h2>
        <p className="text-xs text-slate-500">Live data from GET /api/v1/categories</p>
      </div>
      <DataTable
        rows={rows}
        getRowKey={(r) => r._id}
        isLoading={categoriesQuery.isLoading}
        columns={[
          { key: 'name', header: 'Category', render: (r) => <span className="font-bold text-pw-teal">{r.name}</span> },
          { key: 'slug', header: 'Slug', render: (r) => <code className="text-xs">{r.slug}</code> },
          { key: 'subs', header: 'Subcategories', render: (r) => r.subcategories.slice(0, 4).join(', ') },
          { key: 'count', header: 'Products', align: 'right', render: (r) => <StatusBadge tone="verified">{r.productCount ?? 0}</StatusBadge> },
        ]}
      />
    </div>
  );
}

export function AdminModulePlaceholder({
  title,
  description,
  endpoint,
}: {
  title: string;
  description: string;
  endpoint: string;
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-pw-teal">{title}</h2>
          <p className="text-xs text-slate-500">{description}</p>
        </div>
        <StatusBadge tone="verified">{endpoint}</StatusBadge>
      </div>

      <DataTable
        rows={[]}
        getRowKey={(r: { id: string }) => r.id}
        columns={[
          { key: 'name', header: 'Name / ID', render: () => null },
          { key: 'status', header: 'Status', render: () => null },
          { key: 'updated', header: 'Last Updated', render: () => null },
          { key: 'actions', header: 'Actions', align: 'right', render: () => null },
        ]}
        emptyState={
          <EmptyState
            icon={<ShieldCheck className="h-6 w-6 text-pw-cyan" />}
            title={`${title} API Module Upcoming`}
            description={`This admin view uses the shared PetWorld design system and table shell. No fake records are shown—it will bind directly to ${endpoint} once that backend module is implemented.`}
          />
        }
      />
    </div>
  );
}
