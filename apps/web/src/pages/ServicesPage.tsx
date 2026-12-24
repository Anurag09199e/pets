import { Link, useNavigate, useParams } from '@petworld/ui';
import {
  ArrowLeft,
  Award,
  CalendarCheck,
  Dog,
  Heart,
  Home,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { Button, Card, EmptyState, ServiceCard, StatusBadge } from '@petworld/ui';
import { SERVICE_CATEGORIES } from '../data/storefront';

const ICONS = {
  veterinary: Stethoscope,
  grooming: Sparkles,
  boarding: Home,
  training: Award,
  walking: Dog,
  sitting: Heart,
} as const;

export function ServicesPage() {
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-[1320px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[24px] border border-[#F3DFA2] bg-[#FFF8DC] p-7 sm:p-10">
        <img
          src="/images/banner-vet.jpg"
          alt="Veterinarian examining a puppy"
          className="absolute inset-0 hidden h-full w-full object-cover object-right opacity-85 md:block"
        />
        <div className="absolute inset-0 hidden bg-gradient-to-r from-[#FFF8DC] via-[#FFF8DC]/92 to-transparent md:block" />
        <div className="relative z-10 max-w-xl">
          <StatusBadge tone="teal" className="mb-3">
            Verified Providers
          </StatusBadge>
          <h1 className="text-3xl font-extrabold text-pw-teal sm:text-4xl">
            Pet Services Marketplace
          </h1>
          <p className="mt-2 text-sm text-pw-teal/85 sm:text-base">
            Book veterinary doctors, grooming specialists, boarding homes, trainers,
            walkers, and sitters across your city.
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SERVICE_CATEGORIES.map((service) => {
          const Icon = ICONS[service.id];
          return (
            <ServiceCard
              key={service.id}
              title={service.title}
              description={service.description}
              bgClass={service.bgClass}
              badge={service.badge}
              icon={<Icon className="h-5 w-5" />}
              ctaLabel="View details & slots"
              onClick={() => navigate(`/services/${service.id}`)}
            />
          );
        })}
      </div>
    </div>
  );
}

export function ServiceDetailsPage() {
  const { id } = useParams();
  const service = SERVICE_CATEGORIES.find((s) => s.id === id);

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <Link
        to="/services"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-pw-teal hover:text-pw-cyan"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Pet Services
      </Link>

      <Card className="space-y-4">
        <StatusBadge tone="verified">{service?.badge ?? 'Service'}</StatusBadge>
        <h1 className="text-3xl font-extrabold text-pw-teal">
          {service?.title ?? 'Pet Service Details'}
        </h1>
        <p className="text-sm leading-relaxed text-slate-600">
          {service?.description ??
            'Browse verified providers, pricing, and available appointment slots.'}
        </p>
      </Card>

      <EmptyState
        icon={<CalendarCheck className="h-7 w-7 text-pw-cyan" />}
        iconBg="bg-pw-ice"
        title="Provider Listings & Booking Slots API Coming Soon"
        description="Once the /api/v1/services and /api/v1/bookings backend modules are connected, real provider profiles, pricing, and live slot booking will appear here."
        action={
          <Link to="/adoption">
            <Button variant="outline">Explore Rescue Adoptions</Button>
          </Link>
        }
      />
    </div>
  );
}
