import { Link, useParams } from '@petworld/ui';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, MapPin, ShieldCheck, Truck } from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
} from '@petworld/ui';
import { formatAge, petworldApi } from '../lib/api';

export function AnimalDetailsPage() {
  const { id = '' } = useParams();

  const query = useQuery({
    queryKey: ['animals', id],
    queryFn: ({ signal }) => petworldApi.getAnimalById(id, signal),
    enabled: Boolean(id),
  });

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-10 sm:px-6">
        <LoadingSkeleton className="h-8 w-44" />
        <div className="grid gap-8 lg:grid-cols-12">
          <LoadingSkeleton className="h-96 rounded-2xl lg:col-span-7" />
          <LoadingSkeleton className="h-96 rounded-2xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  const animal = query.data?.data;
  if (query.isError || !animal) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<ShieldCheck className="h-7 w-7 text-pw-cyan" />}
          title="Animal listing unavailable"
          description="This listing may not exist or has not yet passed admin compliance verification."
          action={
            <Link to="/animals">
              <Button>Back to Animal Marketplace</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/animals"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-pw-teal hover:text-pw-cyan"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Animal Marketplace
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-pw-border bg-pw-ice">
            {animal.photos[0]?.url ? (
              <img
                src={animal.photos[0].url}
                alt={animal.title}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
          {animal.photos.length > 1 ? (
            <div className="grid grid-cols-4 gap-3">
              {animal.photos.slice(1).map((photo, idx) => (
                <img
                  key={`${photo.url}-${idx}`}
                  src={photo.url}
                  alt={photo.caption ?? `${animal.title} ${idx + 2}`}
                  className="aspect-square rounded-xl border border-pw-border object-cover"
                />
              ))}
            </div>
          ) : null}

          <Card>
            <h2 className="text-base font-bold text-pw-teal">About</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {animal.description}
            </p>
          </Card>

          <Card>
            <h2 className="text-base font-bold text-pw-teal">
              Health &amp; Vaccination Records
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              {animal.healthInfo.healthSummary}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <StatusBadge tone={animal.healthInfo.isMicrochipped ? 'success' : 'neutral'}>
                {animal.healthInfo.isMicrochipped ? 'Microchipped' : 'Not Microchipped'}
              </StatusBadge>
              <StatusBadge tone={animal.healthInfo.isNeutered ? 'success' : 'neutral'}>
                {animal.healthInfo.isNeutered ? 'Neutered' : 'Not Neutered'}
              </StatusBadge>
            </div>

            {animal.vaccinationRecords.length > 0 ? (
              <div className="mt-4 divide-y divide-pw-border rounded-xl border border-pw-border">
                {animal.vaccinationRecords.map((vac, i) => (
                  <div
                    key={`${vac.vaccineName}-${i}`}
                    className="flex flex-wrap items-center justify-between gap-2 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-pw-teal">{vac.vaccineName}</p>
                      <p className="text-slate-500">Vet: {vac.veterinarianName}</p>
                    </div>
                    <span className="text-slate-500">
                      {new Date(vac.administeredDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <Card className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone="verified">
                <ShieldCheck className="h-3.5 w-3.5 text-pw-cyan" /> Admin Verified
              </StatusBadge>
              <StatusBadge tone="neutral" className="capitalize">
                {animal.species.replace('_', ' ')}
              </StatusBadge>
            </div>

            <div>
              <h1 className="text-2xl font-extrabold text-pw-teal">
                {animal.title}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {animal.breed} • {formatAge(animal.ageMonths)} • {animal.gender}
              </p>
            </div>

            <div className="border-y border-pw-border py-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Price
              </p>
              <p className="mt-0.5 text-3xl font-extrabold text-pw-teal tabular-nums">
                ₹{animal.price.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="h-4 w-4 text-pw-cyan" />
              <span>
                {animal.location.city}, {animal.location.state} — {animal.location.pincode}
              </span>
            </div>

            <div className="space-y-2 rounded-xl bg-pw-app p-4">
              <p className="flex items-center gap-1.5 text-xs font-bold text-pw-teal">
                <Truck className="h-3.5 w-3.5 text-pw-cyan" />
                Compliant Handover / Transport Modes
              </p>
              <div className="flex flex-wrap gap-1.5">
                {animal.transportOptions.map((mode) => (
                  <StatusBadge key={mode} tone="neutral">
                    {mode.replace(/_/g, ' ')}
                  </StatusBadge>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 pt-2">
              <p className="text-xs font-bold uppercase tracking-wider text-pw-teal">
                Compliance Checks
              </p>
              {[
                ['Wildlife clearance confirmed', animal.compliance.wildlifeClearanceConfirmed],
                ['Breeder / pet shop license verified', animal.compliance.breederRegVerified],
                ['Veterinary documents verified', animal.compliance.vetDocsVerified],
                ['Welfare transport verified', animal.compliance.welfareTransportVerified],
              ].map(([label, ok]) => (
                <div
                  key={String(label)}
                  className="flex items-center gap-2 text-xs text-slate-600"
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${ok ? 'text-emerald-600' : 'text-slate-300'}`}
                  />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
