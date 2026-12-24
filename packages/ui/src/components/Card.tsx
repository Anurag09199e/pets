import type { HTMLAttributes } from 'react';
import { cn } from '../utils/cn';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean;
  padded?: boolean;
}

export function Card({
  className,
  hoverable = false,
  padded = true,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-pw-border bg-white shadow-[0_2px_10px_rgba(10,61,82,0.04)]',
        padded && 'p-5 sm:p-6',
        hoverable &&
          'transition-all duration-200 hover:-translate-y-0.5 hover:border-pw-sky hover:shadow-[0_10px_28px_rgba(10,61,82,0.09)]',
        className,
      )}
      {...props}
    />
  );
}
