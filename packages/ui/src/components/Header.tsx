import type { ReactNode } from 'react';
import { cn } from '../utils/cn';

export interface HeaderProps {
  children: ReactNode;
  subBar?: ReactNode;
  className?: string;
}

export function Header({ children, subBar, className }: HeaderProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b border-pw-border bg-white/95 backdrop-blur-md',
        className,
      )}
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">{children}</div>
      {subBar ? (
        <div className="border-t border-pw-border/70 bg-white">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
            {subBar}
          </div>
        </div>
      ) : null}
    </header>
  );
}
