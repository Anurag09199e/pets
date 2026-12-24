import type { ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '../utils/cn';
import { Logo } from './Logo';

export interface SidebarNavItem {
  label: string;
  path: string;
  icon: ReactNode;
  badge?: string | number;
  section?: string;
}

export interface SidebarProps {
  subtitle: string;
  items: SidebarNavItem[];
  activePath: string;
  onNavigate: (path: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  footer?: ReactNode;
}

export function Sidebar({
  subtitle,
  items,
  activePath,
  onNavigate,
  mobileOpen,
  onCloseMobile,
  footer,
}: SidebarProps) {
  const sections = Array.from(new Set(items.map((item) => item.section ?? '')));

  const content = (
    <div className="flex h-full flex-col border-r border-pw-border bg-white">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-pw-border px-5">
        <Logo size="sm" subtitle={subtitle} />
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close sidebar"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-slate-500 hover:bg-pw-subtle lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {sections.map((section) => {
          const sectionItems = items.filter(
            (item) => (item.section ?? '') === section,
          );
          return (
            <div key={section || 'default'} className="space-y-0.5">
              {section ? (
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  {section}
                </p>
              ) : null}
              {sectionItems.map((item) => {
                const isActive =
                  activePath === item.path ||
                  (item.path !== '/' && activePath.startsWith(`${item.path}/`));
                return (
                  <button
                    key={item.path}
                    type="button"
                    onClick={() => {
                      onNavigate(item.path);
                      onCloseMobile();
                    }}
                    className={cn(
                      'flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-semibold transition-all',
                      isActive
                        ? 'bg-pw-teal text-white shadow-xs'
                        : 'text-slate-600 hover:bg-pw-ice/70 hover:text-pw-teal',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          'shrink-0',
                          isActive ? 'text-sky-200' : 'text-pw-cyan',
                        )}
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined ? (
                      <span
                        className={cn(
                          'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold',
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-pw-subtle text-pw-teal',
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          );
        })}
      </nav>

      {footer ? (
        <div className="shrink-0 border-t border-pw-border p-4">{footer}</div>
      ) : null}
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-pw-teal/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] shadow-2xl">
            {content}
          </aside>
        </div>
      ) : null}
    </>
  );
}

export function MobileMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open navigation menu"
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-pw-border bg-white text-pw-teal hover:border-pw-cyan lg:hidden"
    >
      <Menu className="h-4 w-4" />
    </button>
  );
}
