import { useState } from 'react';
import { useNavigate, useSearchParams } from '@petworld/ui';
import { useQuery } from '@tanstack/react-query';
import { Heart, ShieldCheck } from 'lucide-react';
import {
  AdoptionCard,
  Button,
  CardSkeleton,
  EmptyState,
  FilterDropdown,
  Pagination,
  SearchInput,
  StatusBadge,
} from '@petworld/ui';
import { formatAge, petworldApi } from '../lib/api';

const SPECIES_OPTIONS = [
  { label: 'Dogs', value: 'dog' },
  { label: 'Cats', value: 'cat' },
  { label: 'Birds', value: 'bird' },
  { label: 'Rabbits', value: 'rabbit' },
];

const SIZE_OPTIONS = [
  { label: 'Small', value: 'SMALL' },
  { label: 'Medium', value: 'MEDIUM' },
  { label: 'Large', value: 'LARGE' },
  { label: 'Extra Large', value: 'EXTRA_LARGE' },
];

export function AdoptionPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(searchParams.get('search') ?? '');

  const page = Number(searchParams.get('page') ?? 1);
  const species = searchParams.get('species') ?? '';
  const size = searchParams.get('size') ?? '';
  const search = searchParams.get('search') ?? '';

  const query = useQuery({
    queryKey: ['adoption', { page, species, size, search }],
    queryFn: ({ signal }) =>
      petworldApi.listAdoptions(
        {
          page,
          limit: 12,
          species: species || undefined,
          size: size || undefined,
          search: search || undefined,
        },
        signal,
      ),
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const items = query.data?.data?.items ?? [];
  const pagination = query.data?.data?.pagination;

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[24px] border border-[#CBE8D3] bg-[#ECF7EF] p-7 sm:p-10">
        <img
          src="/images/banner-adopt.jpg"
          alt="Rescue beagle waiting for a home"
          className="absolute inset-0 hidden h-full w-full object-cover object-right opacity-85 md:block"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#ECF7EF] via-[#ECF7EF]/92 to-transparent md:block" />
        <div className="relative z-10 max-w-xl">
          <StatusBadge tone="success" className="mb-3 bg-white">
            <Heart className="h-3 w-3 fill-emerald-600 text-emerald-600" />
            Ethical Rescue Programme — No Checkout
          </StatusBadge>
          <h1 className="text-3xl font-extrabold tracking-tight text-pw-teal sm:text-4xl">
            Pet Adoption Portal
          </h1>
          <p className="mt-2 text-sm text-pw-teal/85 sm:text-base">
            PetWorld adoption is completely separate from commercial sales. Submit
            an adoption application for shelter and admin verification—never an
            ordinary product checkout.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-pw-border bg-pw-app p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-md">
          <SearchInput
            size="sm"
            value={searchDraft}
            onChange={setSearchDraft}
            onSubmit={() => updateParam('search', searchDraft.trim())}
            placeholder="Search by pet name, breed, or city..."
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <FilterDropdown
            value={species}
            onChange={(v) => updateParam('species', v)}
            options={SPECIES_OPTIONS}
            placeholder="All species"
          />
          <FilterDropdown
            value={size}
            onChange={(v) => updateParam('size', v)}
            options={SIZE_OPTIONS}
            placeholder="Any size"
          />
        </div>
      </div>

      {query.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : query.isError ? (
        <EmptyState
          icon={<ShieldCheck className="h-7 w-7 text-rose-500" />}
          iconBg="bg-rose-50"
          title="Could not load adoption listings"
          description="Verify the PetWorld API is running and connected to MongoDB Atlas."
          action={<Button onClick={() => query.refetch()}>Retry</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart className="h-7 w-7 text-emerald-600" />}
          iconBg="bg-pw-mint"
          title="No rescue pets currently available"
          description="Once registered shelters submit animals and admins approve them, they will appear here ready for adoption applications."
          action={
            <Button variant="outline" onClick={() => setSearchParams({})}>
              Reset Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((pet) => (
              <AdoptionCard
                key={pet._id}
                name={pet.name}
                species={pet.species}
                breed={pet.breed}
                ageLabel={formatAge(pet.ageMonths)}
                gender={pet.gender}
                size={pet.size}
                location={`${pet.location.city}, ${pet.location.state}`}
                imageUrl={pet.photos[0]?.url}
                isVaccinated={pet.medicalInfo.isVaccinated}
                isNeutered={pet.medicalInfo.isNeutered}
                onClick={() => navigate(`/adoption/${pet._id}`)}
                onApply={() => navigate(`/adoption/${pet._id}/apply`)}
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
  );
}
