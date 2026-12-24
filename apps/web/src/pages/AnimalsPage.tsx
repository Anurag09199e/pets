import { useState } from 'react';
import { useNavigate, useSearchParams } from '@petworld/ui';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  AnimalCard,
  Button,
  Card,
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
  { label: 'Birds (Domestic)', value: 'bird' },
  { label: 'Fish', value: 'fish' },
  { label: 'Rabbits', value: 'rabbit' },
  { label: 'Hamsters', value: 'hamster' },
  { label: 'Guinea Pigs', value: 'guinea_pig' },
  { label: 'Turtles (Regulated)', value: 'turtle' },
];

const GENDER_OPTIONS = [
  { label: 'Male', value: 'MALE' },
  { label: 'Female', value: 'FEMALE' },
  { label: 'Unknown', value: 'UNKNOWN' },
];

export function AnimalsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(searchParams.get('search') ?? '');

  const page = Number(searchParams.get('page') ?? 1);
  const species = searchParams.get('species') ?? '';
  const gender = searchParams.get('gender') ?? '';
  const search = searchParams.get('search') ?? '';
  const sortBy = searchParams.get('sortBy') ?? 'createdAt';

  const animalsQuery = useQuery({
    queryKey: ['animals', { page, species, gender, search, sortBy }],
    queryFn: ({ signal }) =>
      petworldApi.listAnimals(
        {
          page,
          limit: 12,
          species: species || undefined,
          gender: gender || undefined,
          search: search || undefined,
          sortBy,
          sortOrder: sortBy === 'price' ? 'asc' : 'desc',
        },
        signal,
      ),
  });

  const rulesQuery = useQuery({
    queryKey: ['animals', 'compliance-rules'],
    queryFn: ({ signal }) => petworldApi.getAnimalComplianceRules(signal),
  });

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const items = animalsQuery.data?.data?.items ?? [];
  const pagination = animalsQuery.data?.data?.pagination;
  const rules = rulesQuery.data?.data;

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="overflow-hidden rounded-[24px] bg-gradient-to-r from-[#1F1D1B] via-[#3A251A] to-[#F16222] p-7 text-white sm:p-10">
        <StatusBadge className="mb-3 border-white/30 bg-white/15 text-white">
          <ShieldCheck className="h-3.5 w-3.5" /> Compliance-Gated Marketplace
        </StatusBadge>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Verified Animal Marketplace
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-sky-100/90 sm:text-base">
          Every commercial listing requires breeder/pet-shop registration, veterinary
          health certificates, wildlife clearance, and welfare-compliant handover.
          Ordinary parcel courier shipping is strictly prohibited.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-pw-border bg-pw-app p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="w-full lg:max-w-md">
          <SearchInput
            size="sm"
            value={searchDraft}
            onChange={setSearchDraft}
            onSubmit={() => updateParam('search', searchDraft.trim())}
            placeholder="Search breed, city, or title..."
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
          <FilterDropdown
            value={species}
            onChange={(v) => updateParam('species', v)}
            options={SPECIES_OPTIONS}
            placeholder="All species"
          />
          <FilterDropdown
            value={gender}
            onChange={(v) => updateParam('gender', v)}
            options={GENDER_OPTIONS}
            placeholder="Any gender"
          />
          <FilterDropdown
            value={sortBy}
            onChange={(v) => updateParam('sortBy', v)}
            options={[
              { label: 'Newest first', value: 'createdAt' },
              { label: 'Lowest price', value: 'price' },
              { label: 'Youngest first', value: 'ageMonths' },
            ]}
          />
        </div>
      </div>

      {/* Results */}
      {animalsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : animalsQuery.isError ? (
        <EmptyState
          icon={<ShieldAlert className="h-7 w-7 text-rose-500" />}
          iconBg="bg-rose-50"
          title="Unable to load animal listings"
          description={
            animalsQuery.error instanceof Error
              ? animalsQuery.error.message
              : 'Network error contacting /api/v1/animals.'
          }
          action={<Button onClick={() => animalsQuery.refetch()}>Try Again</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="h-7 w-7 text-pw-cyan" />}
          iconBg="bg-pw-ice"
          title="No verified commercial listings match right now"
          description="Only admin-verified, published animal listings are displayed publicly. Sellers can submit compliant listings once authenticated."
          action={
            <div className="flex flex-wrap justify-center gap-2.5">
              <Button variant="outline" onClick={() => setSearchParams({})}>
                Reset Filters
              </Button>
              <Button onClick={() => navigate('/adoption')}>
                Explore Rescue Adoptions
              </Button>
            </div>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((animal) => (
              <AnimalCard
                key={animal._id}
                title={animal.title}
                species={animal.species}
                breed={animal.breed}
                ageLabel={formatAge(animal.ageMonths)}
                gender={animal.gender}
                location={`${animal.location.city}, ${animal.location.state}`}
                imageUrl={animal.photos[0]?.url}
                price={animal.price}
                verified={animal.compliance.complianceCheckStatus === 'APPROVED'}
                onClick={() => navigate(`/animals/${animal._id}`)}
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

      {/* Live Compliance Policy Card */}
      {rules ? (
        <Card id="compliance" className="bg-pw-app">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pw-teal text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-pw-teal">
                  Live Animal Compliance &amp; Welfare Policy
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {rules.prohibitedNotice}
                </p>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-pw-teal">
                    Required Before Submission
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {rules.requiredForSubmission.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-pw-cyan" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-pw-teal">
                    Required Before Publication
                  </h3>
                  <ul className="mt-2 space-y-1.5">
                    {rules.requiredForPublication.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2 text-xs text-slate-600"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
