import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  iconBg?: string;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  iconBg = 'bg-pw-ice text-pw-teal',
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-pw-border bg-pw-app/70 px-6 py-12 text-center',
        className,
      )}
    >
      <div
        className={cn(
          'mb-4 flex h-14 w-14 items-center justify-center rounded-2xl',
          iconBg,
        )}
      >
        {icon}
      </div>
      <h3 className="text-base font-bold text-pw-teal">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
