import { Heart, MapPin, ShieldCheck } from 'lucide-react';
import { cn } from '../utils/cn';
import { StatusBadge } from './StatusBadge';

export interface AdoptionCardProps {
  name: string;
  species: string;
  breed: string;
  ageLabel: string;
  gender: string;
  size: string;
  location: string;
  imageUrl?: string;
  isVaccinated?: boolean;
  isNeutered?: boolean;
  onApply?: () => void;
  onClick?: () => void;
  className?: string;
}

// Intentionally has NO price or cart controls — pet adoption is strictly
// separate from commercial animal sales.
export function AdoptionCard({
  name,
  species,
  breed,
  ageLabel,
  gender,
  size,
  location,
  imageUrl,
  isVaccinated = false,
  isNeutered = false,
  onApply,
  onClick,
  className,
}: AdoptionCardProps) {
  return (
    <article
      className={cn(
        'group flex flex-col overflow-hidden rounded-2xl border border-pw-border bg-white shadow-[0_2px_10px_rgba(10,61,82,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-pw-sky hover:shadow-[0_12px_28px_rgba(10,61,82,0.09)]',
        className,
      )}
    >
      <button
        type="button"
        onClick={onClick}
        className="relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-pw-mint text-left focus:outline-none"
      >
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold uppercase tracking-wide text-pw-teal/60">
            {species}
          </div>
        )}
        <StatusBadge
          tone="success"
          className="absolute left-3 top-3 bg-white/95 text-emerald-700"
        >
          <Heart className="h-3 w-3 fill-emerald-600 text-emerald-600" />
          For Adoption
        </StatusBadge>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={onClick}
            className="cursor-pointer text-left text-base font-bold text-pw-teal transition-colors group-hover:text-pw-cyan"
          >
            {name}
          </button>
          <span className="shrink-0 rounded-full bg-pw-subtle px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-600">
            {size}
          </span>
        </div>

        <p className="mt-0.5 text-xs font-medium text-slate-500">
          {breed} • {ageLabel} • {gender}
        </p>

        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {isVaccinated ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
              <ShieldCheck className="h-3 w-3" /> Vaccinated
            </span>
          ) : null}
          {isNeutered ? (
            <span className="inline-flex items-center rounded-full bg-pw-ice px-2 py-0.5 text-[10px] font-semibold text-pw-teal">
              Neutered
            </span>
          ) : null}
        </div>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-pw-cyan" />
          <span className="truncate">{location}</span>
        </div>

        <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={onApply ?? onClick}
            className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-full bg-pw-teal px-4 text-xs font-semibold text-white transition hover:bg-pw-teal-dark"
          >
            <Heart className="h-3.5 w-3.5" />
            Apply for Adoption
          </button>
        </div>
      </div>
    </article>
  );
}
