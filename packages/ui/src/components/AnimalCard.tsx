import { MapPin, ShieldCheck } from 'lucide-react';
import { cn } from '../utils/cn';
import { StatusBadge } from './StatusBadge';

export interface AnimalCardProps {
  title: string;
  species: string;
  breed: string;
  ageLabel: string;
  gender: string;
  location: string;
  imageUrl?: string;
  price?: number;
  verified?: boolean;
  onClick?: () => void;
  className?: string;
}

export function AnimalCard({
  title,
  species,
  breed,
  ageLabel,
  gender,
  location,
  imageUrl,
  price,
  verified = false,
  onClick,
  className,
}: AnimalCardProps) {
  return (
    <article
      onClick={onClick}
      className={cn(
        'group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-pw-border bg-white shadow-[0_2px_10px_rgba(10,61,82,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-pw-sky hover:shadow-[0_12px_28px_rgba(10,61,82,0.09)]',
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-pw-ice">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold uppercase tracking-wide text-pw-teal/60">
            {species}
          </div>
        )}
        {verified ? (
          <StatusBadge
            tone="verified"
            className="absolute left-3 top-3 bg-white/95 shadow-xs"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-pw-cyan" />
            Verified
          </StatusBadge>
        ) : null}
        <StatusBadge
          tone="neutral"
          className="absolute right-3 top-3 bg-white/95 capitalize"
        >
          {species.replace('_', ' ')}
        </StatusBadge>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-[15px] font-bold text-pw-teal transition-colors group-hover:text-pw-cyan">
          {title}
        </h3>
        <p className="mt-0.5 text-xs font-medium text-slate-500">
          {breed} • {ageLabel} • {gender}
        </p>

        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-pw-cyan" />
          <span className="truncate">{location}</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-pw-border/80 pt-3 mt-3">
          {price !== undefined ? (
            <span className="text-base font-extrabold text-pw-teal tabular-nums">
              ₹{price.toLocaleString('en-IN')}
            </span>
          ) : (
            <span className="text-xs font-semibold text-slate-400">
              Compliant handover
            </span>
          )}
          <span className="text-xs font-semibold text-pw-cyan group-hover:underline">
            View details →
          </span>
        </div>
      </div>
    </article>
  );
}
