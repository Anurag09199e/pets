import type { ButtonHTMLAttributes } from 'react';
import { cn } from '../utils/cn';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | 'primary'
    | 'secondary'
    | 'outline'
    | 'ghost'
    | 'danger'
    | 'pill-light';
  size?: 'sm' | 'md' | 'lg';
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-pw-cyan text-white hover:bg-[#d94f12] shadow-sm active:scale-[0.98]',
  secondary:
    'bg-pw-teal text-white hover:bg-pw-teal-dark shadow-sm active:scale-[0.98]',
  outline:
    'border border-pw-border bg-white text-pw-teal hover:border-pw-cyan hover:bg-pw-sky-light',
  ghost: 'text-[#3B3632] hover:bg-pw-subtle hover:text-pw-cyan',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm',
  'pill-light':
    'border border-white/80 bg-white/95 text-pw-teal shadow-sm hover:bg-pw-cyan hover:border-pw-cyan hover:text-white',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-6 text-sm gap-2',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-full font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pw-cyan/40 disabled:cursor-not-allowed disabled:opacity-50',
        variantClasses[variant],
        sizeClasses[size],
        className,
      )}
      {...props}
    />
  );
}
