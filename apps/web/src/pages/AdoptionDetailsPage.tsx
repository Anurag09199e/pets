import { Link, useNavigate, useParams } from '@petworld/ui';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Heart, MapPin, ShieldCheck } from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
  StatusBadge,
} from '@petworld/ui';
import { formatAge, petworldApi } from '../lib/api';

export function AdoptionDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();

  const query = useQuery({
    queryKey: ['adoption', id],
    queryFn: ({ signal }) => petworldApi.getAdoptionById(id, signal),
    enabled: Boolean(id),
  });

  if (query.isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-10">
        <LoadingSkeleton className="h-8 w-44" />
        <div className="grid gap-8 lg:grid-cols-12">
          <LoadingSkeleton className="h-96 rounded-2xl lg:col-span-7" />
          <LoadingSkeleton className="h-96 rounded-2xl lg:col-span-5" />
        </div>
      </div>
    );
  }

  const pet = query.data?.data;
  if (query.isError || !pet) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState
          icon={<Heart className="h-7 w-7 text-emerald-600" />}
          iconBg="bg-pw-mint"
          title="Adoption profile unavailable"
          description="This rescue profile may have already been adopted or is awaiting approval."
          action={
            <Link to="/adoption">
              <Button>Back to Adoption Portal</Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/adoption"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-pw-teal hover:text-pw-cyan"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Adoption Portal
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-pw-border bg-pw-mint">
            {pet.photos[0]?.url ? (
              <img
                src={pet.photos[0].url}
                alt={pet.name}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>

          <Card>
            <h2 className="text-base font-bold text-pw-teal">Meet {pet.name}</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {pet.description}
            </p>
            {pet.temperament.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {pet.temperament.map((trait) => (
                  <StatusBadge key={trait} tone="verified">
                    {trait}
                  </StatusBadge>
                ))}
              </div>
            ) : null}
          </Card>

          <Card>
            <h2 className="text-base font-bold text-pw-teal">Medical Information</h2>
            <p className="mt-2 text-sm text-slate-600">
              {pet.medicalInfo.healthStatus}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <StatusBadge tone={pet.medicalInfo.isVaccinated ? 'success' : 'neutral'}>
                {pet.medicalInfo.isVaccinated ? 'Vaccinated' : 'Vaccination pending'}
              </StatusBadge>
              <StatusBadge tone={pet.medicalInfo.isNeutered ? 'success' : 'neutral'}>
                {pet.medicalInfo.isNeutered ? 'Neutered' : 'Not neutered'}
              </StatusBadge>
              <StatusBadge tone={pet.medicalInfo.isMicrochipped ? 'success' : 'neutral'}>
                {pet.medicalInfo.isMicrochipped ? 'Microchipped' : 'Not microchipped'}
              </StatusBadge>
            </div>
            {pet.medicalInfo.specialNeeds ? (
              <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">
                <strong>Special needs:</strong> {pet.medicalInfo.specialNeeds}
              </p>
            ) : null}
          </Card>
        </div>

        <div className="lg:col-span-5">
          <Card className="space-y-4">
            <StatusBadge tone="success">
              <Heart className="h-3 w-3 fill-emerald-600 text-emerald-600" />
              Available for Adoption
            </StatusBadge>
            <div>
              <h1 className="text-3xl font-extrabold text-pw-teal">{pet.name}</h1>
              <p className="mt-1 text-sm text-slate-500">
                {pet.breed} • {formatAge(pet.ageMonths)} • {pet.gender} • {pet.size}
              </p>
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <MapPin className="h-4 w-4 text-pw-cyan" />
              <span>
                {pet.location.city}, {pet.location.state} — {pet.location.pincode}
              </span>
            </div>
            <div className="rounded-xl bg-pw-app p-4 text-xs leading-relaxed text-slate-600">
              <p className="mb-1 flex items-center gap-1.5 font-bold text-pw-teal">
                <ShieldCheck className="h-4 w-4 text-pw-cyan" />
                Adoption Process
              </p>
              Applications are reviewed by both the hosting shelter and a PetWorld
              admin before final approval. No product checkout is involved.
            </div>
            <Button
              size="lg"
              className="w-full"
              onClick={() => navigate(`/adoption/${pet._id}/apply`)}
            >
              <Heart className="h-4 w-4" />
              Apply for Adoption
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
