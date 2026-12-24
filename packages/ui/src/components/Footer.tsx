import { Logo } from './Logo';

export interface FooterColumn {
  title: string;
  links: Array<{ label: string; href: string }>;
}

export interface FooterProps {
  columns: FooterColumn[];
  onNavigate?: (href: string) => void;
}

export function Footer({ columns, onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-pw-border bg-[#FFF6F0]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-12 lg:px-8">
        <div className="space-y-3 lg:col-span-3">
          <Logo size="md" />
          <p className="max-w-xs text-xs leading-relaxed text-[#736B64]">
            Everything for your pets — nutrition, toys, grooming spas, vet care,
            verified companions, and ethical rescue adoption.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-9 lg:grid-cols-5">
          {columns.map((column) => (
            <div key={column.title} className="space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-pw-teal">
                {column.title}
              </h4>
              <ul className="space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        if (onNavigate && link.href.startsWith('/')) {
                          e.preventDefault();
                          onNavigate(link.href);
                        }
                      }}
                      className="text-xs text-[#736B64] transition-colors hover:text-pw-cyan"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-pw-teal text-orange-100/90">
        <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-4 py-3.5 text-[11px] sm:flex-row sm:px-6 lg:px-8">
          <p>© {year} PetWorld Marketplace. Made with love for pets.</p>
          <div className="flex items-center gap-4">
            <span>Terms of Use</span>
            <span>Privacy Policy</span>
            <span>Animal Welfare Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
