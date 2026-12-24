import type { HTMLAttributes } from 'react';
import { cn } from '../utils/cn';

export interface StatusBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?:
    | 'neutral'
    | 'info'
    | 'teal'
    | 'success'
    | 'warning'
    | 'danger'
    | 'verified';
}

const toneClasses: Record<NonNullable<StatusBadgeProps['tone']>, string> = {
  neutral: 'bg-[#F8F2EC] text-[#5B524B] border-[#EFE7E1]',
  info: 'bg-pw-cyan text-white border-pw-cyan',
  teal: 'bg-pw-teal text-white border-pw-teal',
  success: 'bg-[#ECF7EF] text-[#1F7A4D] border-[#CBE8D3]',
  warning: 'bg-[#FFF8DC] text-[#8A5A00] border-[#F3DFA2]',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  verified: 'bg-[#FFF2E8] text-[#C94B14] border-[#FBCFA5]',
};

export function StatusBadge({
  tone = 'neutral',
  className,
  ...props
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        toneClasses[tone],
        className,
      )}
      {...props}
    />
  );
}
