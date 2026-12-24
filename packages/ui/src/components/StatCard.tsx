import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  iconBg?: string;
  subtitle?: string;
  trend?: string;
  trendTone?: 'positive' | 'negative' | 'neutral';
  className?: string;
}

export function StatCard({
  label,
  value,
  icon,
  iconBg = 'bg-pw-ice text-pw-teal',
  subtitle,
  trend,
  trendTone = 'neutral',
  className,
}: StatCardProps) {
  const trendClass = {
    positive: 'bg-emerald-50 text-emerald-700',
    negative: 'bg-rose-50 text-rose-700',
    neutral: 'bg-pw-subtle text-slate-600',
  }[trendTone];

  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 rounded-2xl border border-pw-border bg-white p-5 shadow-[0_2px_10px_rgba(10,61,82,0.04)] transition-shadow hover:shadow-[0_8px_22px_rgba(10,61,82,0.07)]',
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </p>
        <p className="mt-2 truncate text-2xl font-extrabold tracking-tight text-pw-teal tabular-nums">
          {value}
        </p>
        {subtitle || trend ? (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {trend ? (
              <span
                className={cn(
                  'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold',
                  trendClass,
                )}
              >
                {trend}
              </span>
            ) : null}
            {subtitle ? (
              <span className="text-xs text-slate-500">{subtitle}</span>
            ) : null}
          </div>
        ) : null}
      </div>
      <div
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl',
          iconBg,
        )}
      >
        {icon}
      </div>
    </div>
  );
}
