import { ChevronDown } from 'lucide-react';
import { cn } from '../utils/cn';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDropdownProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  placeholder?: string;
  className?: string;
}

export function FilterDropdown({
  label,
  value,
  onChange,
  options,
  placeholder,
  className,
}: FilterDropdownProps) {
  return (
    <div className={cn('relative inline-flex items-center', className)}>
      {label ? (
        <span className="mr-2 hidden text-xs font-semibold text-slate-500 sm:inline">
          {label}
        </span>
      ) : null}
      <div className="relative w-full">
        <select
          aria-label={label ?? placeholder ?? 'Filter'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-full cursor-pointer appearance-none rounded-full border border-pw-border bg-white pl-3.5 pr-9 text-xs font-semibold text-pw-teal transition-colors hover:border-pw-sky focus:border-pw-cyan focus:outline-none focus:ring-2 focus:ring-pw-cyan/15"
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
      </div>
    </div>
  );
}
