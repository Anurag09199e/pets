import type { FormEvent } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { cn } from '../utils/cn';

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  placeholder?: string;
  categories?: string[];
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search products, breeds, pets, services...',
  categories,
  selectedCategory,
  onCategoryChange,
  size = 'md',
  className,
}: SearchInputProps) {
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        'flex w-full items-center rounded-full border border-pw-border bg-white shadow-[0_1px_4px_rgba(10,61,82,0.04)] transition-colors focus-within:border-pw-cyan focus-within:ring-2 focus-within:ring-pw-cyan/15',
        size === 'sm' ? 'h-9 pl-3 pr-1' : 'h-11 pl-3.5 pr-1.5',
        className,
      )}
    >
      {categories && categories.length > 0 && onCategoryChange ? (
        <div className="relative hidden items-center border-r border-pw-border pr-3 mr-3 sm:flex">
          <select
            aria-label="Search category"
            value={selectedCategory ?? categories[0]}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="cursor-pointer appearance-none bg-transparent pr-5 text-xs font-semibold text-pw-teal focus:outline-none"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400" />
        </div>
      ) : null}

      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
      />

      <button
        type="submit"
        aria-label="Search"
        className={cn(
          'ml-2 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-pw-cyan text-white transition-colors hover:bg-[#d94f12]',
          size === 'sm' ? 'h-7 w-7' : 'h-8 w-8',
        )}
      >
        <Search className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
      </button>
    </form>
  );
}
