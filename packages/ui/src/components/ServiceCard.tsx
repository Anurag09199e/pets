import type { ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '../utils/cn';

export interface ServiceCardProps {
  title: string;
  description: string;
  icon: ReactNode;
  bgClass?: string;
  ctaLabel?: string;
  badge?: string;
  onClick?: () => void;
  className?: string;
}

export function ServiceCard({
  title,
  description,
  icon,
  bgClass = 'bg-pw-ice',
  ctaLabel = 'Explore',
  badge,
  onClick,
  className,
}: ServiceCardProps) {
  return (
    <article
      onClick={onClick}
      className={cn(
        'group flex cursor-pointer flex-col rounded-2xl border border-pw-border bg-white p-5 shadow-[0_2px_10px_rgba(10,61,82,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:border-pw-sky hover:shadow-[0_12px_28px_rgba(10,61,82,0.08)]',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-2xl text-pw-teal',
            bgClass,
          )}
        >
          {icon}
        </div>
        {badge ? (
          <span className="rounded-full bg-pw-subtle px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600">
            {badge}
          </span>
        ) : null}
      </div>

      <h3 className="mt-4 text-base font-bold text-pw-teal transition-colors group-hover:text-pw-cyan">
        {title}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-500">{description}</p>

      <div className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-bold text-pw-teal transition-colors group-hover:text-pw-cyan">
        <span>{ctaLabel}</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </div>
    </article>
  );
}
