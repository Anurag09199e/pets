import { PawPrint } from 'lucide-react';
import { cn } from '../utils/cn';

export interface LogoProps {
  variant?: 'dark' | 'light';
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Logo({
  variant = 'dark',
  subtitle,
  size = 'md',
  className,
}: LogoProps) {
  const isLight = variant === 'light';
  const sizeStyles = {
    sm: { icon: 'h-7 w-7', paw: 'h-4 w-4', text: 'text-lg' },
    md: { icon: 'h-9 w-9', paw: 'h-5 w-5', text: 'text-2xl' },
    lg: { icon: 'h-11 w-11', paw: 'h-6 w-6', text: 'text-3xl' },
  }[size];

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'inline-flex items-center justify-center rounded-2xl transition-transform duration-200',
          sizeStyles.icon,
          isLight
            ? 'bg-pw-cyan text-white shadow-sm'
            : 'bg-pw-cyan text-white shadow-sm',
        )}
      >
        <PawPrint className={sizeStyles.paw} strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-extrabold tracking-tight',
            sizeStyles.text,
            isLight ? 'text-white' : 'text-pw-teal',
          )}
        >
          Pet<span className={isLight ? 'text-sky-200' : 'text-pw-cyan'}>World</span>
        </span>
        {subtitle ? (
          <span
            className={cn(
              'mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]',
              isLight ? 'text-sky-100/80' : 'text-slate-500',
            )}
          >
            {subtitle}
          </span>
        ) : null}
      </span>
    </div>
  );
}
