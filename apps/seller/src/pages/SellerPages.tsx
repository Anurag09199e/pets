import { useState, type FormEvent } from 'react';
import { Link } from '@petworld/ui';
import { useQuery } from '@tanstack/react-query';
import {
  Boxes,
  IndianRupee,
  Package,
  PawPrint,
  PlusCircle,
  ShieldCheck,
  ShoppingBag,
} from 'lucide-react';
import { createApiClient } from '@petworld/api-client';
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  FormInput,
  FormSelect,
  FormTextarea,
  ImageUploader,
  StatCard,
  StatusBadge,
} from '@petworld/ui';

const apiClient = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api/v1',
});

export function SellerDashboardPage() {
  const healthQuery = useQuery({
    queryKey: ['seller', 'health'],
    queryFn: ({ signal }) => apiClient.getHealth(signal),
  });

  const health = healthQuery.data?.data;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-[24px] bg-gradient-to-r from-[#F16222] via-[#E85D1F] to-[#C94B14] p-6 text-white sm:flex-row sm:items-center sm:p-7">
        <div>
          <StatusBadge className="mb-2 border-white/25 bg-white/15 text-white">
            API: {health ? `${health.status.toUpperCase()} (${health.database.status})` : 'Checking...'}
          </StatusBadge>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Welcome to PetWorld Seller Hub
          </h2>
          <p className="mt-1 text-sm text-sky-100/90">
            Manage products, inventory, compliance-verified animal listings, orders, and payouts.
          </p>
        </div>
        <Link to="/products/new">
          <Button variant="pill-light" size="sm">
            <PlusCircle className="h-4 w-4" />
            Add Product
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My Products" value="—" subtitle="Awaiting Products API" icon={<Package className="h-5 w-5" />} iconBg="bg-[#EAF4FA] text-pw-cyan" />
        <StatCard label="Active Orders" value="—" subtitle="Awaiting SubOrders API" icon={<ShoppingBag className="h-5 w-5" />} iconBg="bg-[#FDF2E9] text-amber-700" />
        <StatCard label="Net Earnings" value="—" subtitle="Awaiting Payouts API" icon={<IndianRupee className="h-5 w-5" />} iconBg="bg-[#EAF7F0] text-emerald-700" />
        <StatCard label="Stock Alerts" value="—" subtitle="Awaiting Inventory API" icon={<Boxes className="h-5 w-5" />} iconBg="bg-[#FCEEF1] text-rose-600" />
      </div>

      <Card>
        <h3 className="text-base font-bold text-pw-teal">
          Live Compliance &amp; Verification Notice
        </h3>
        <p className="mt-1.5 text-sm text-slate-600">
          Commercial animal listings submitted from your account always start as{' '}
          <strong>DRAFT</strong> and require valid breeder/pet-shop registration,
          veterinary certificates, wildlife clearance, and admin approval before
          they appear publicly.
        </p>
      </Card>
    </div>
  );
}

export function SellerAddProductPage({ mode = 'add' }: { mode?: 'add' | 'edit' }) {
  const [images, setImages] = useState<string[]>([]);
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setNotice(
      'Form validation & PetWorld design ready. Saving connects to POST /api/v1/products once the Products module is built.',
    );
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-pw-teal">
          {mode === 'add' ? 'Add New Product' : 'Edit Product'}
        </h2>
        <p className="text-xs text-slate-500">
          List food, toys, beds, grooming supplies, or legally permitted pet accessories.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormInput label="Product Title" required placeholder="e.g. Grain-Free Puppy Dry Food (3 kg)" />
          <div className="grid gap-4 sm:grid-cols-2">
            <FormSelect label="Category" required defaultValue="Dog Food">
              <option>Dog Food</option>
              <option>Cat Food</option>
              <option>Bird Food</option>
              <option>Pet Toys</option>
              <option>Pet Accessories</option>
              <option>Grooming Products</option>
              <option>Pet Beds</option>
              <option>Pet Clothing</option>
              <option>Aquatic Supplies</option>
            </FormSelect>
            <FormInput label="Stock Quantity" type="number" min={0} required placeholder="25" />
            <FormInput label="Regular Price (₹)" type="number" min={1} required placeholder="1299" />
            <FormInput label="Sale Price (₹)" type="number" min={1} placeholder="999" />
          </div>
          <FormTextarea label="Description" required placeholder="Describe ingredients, size, material, and usage..." />
          <ImageUploader label="Product Images" images={images} onChange={setImages} />
          {notice ? (
            <div className="rounded-xl border border-pw-sky bg-pw-ice p-3 text-xs font-semibold text-pw-teal">
              {notice}
            </div>
          ) : null}
          <Button type="submit" size="lg">
            {mode === 'add' ? 'Save Product Draft' : 'Update Product'}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export function SellerPlaceholderPage({
  title,
  description,
  endpoint,
  isAnimal = false,
}: {
  title: string;
  description: string;
  endpoint: string;
  isAnimal?: boolean;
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
          { key: 'title', header: 'Item', render: () => null },
          { key: 'status', header: 'Status', render: () => null },
          { key: 'date', header: 'Updated', render: () => null },
          { key: 'actions', header: 'Actions', align: 'right', render: () => null },
        ]}
        emptyState={
          <EmptyState
            icon={
              isAnimal ? (
                <PawPrint className="h-6 w-6 text-pw-cyan" />
              ) : (
                <ShieldCheck className="h-6 w-6 text-pw-cyan" />
              )
            }
            title={
              isAnimal
                ? 'Seller Animal Listings require JWT Authentication'
                : `${title} API Module Upcoming`
            }
            description={
              isAnimal
                ? 'Connected to GET /api/v1/animals/mine & POST /api/v1/animals. Sign in with a verified Seller JWT once the Auth module is built.'
                : `No fake vendor data is displayed. This page will populate live from ${endpoint}.`
            }
          />
        }
      />
    </div>
  );
}
