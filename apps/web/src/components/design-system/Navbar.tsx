import * as React from "react";
import { Building2, Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

export interface NavLinkItem {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavbarProps {
  links: NavLinkItem[];
  actions?: React.ReactNode;
  brandHref?: string;
  onBrandClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  onLinkClick?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

export function Navbar({
  links,
  actions,
  brandHref = "#top",
  onBrandClick,
  onLinkClick,
  className,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-[72px] w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md",
        className,
      )}
    >
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href={brandHref}
          onClick={(event) => {
            setMobileOpen(false);
            onBrandClick?.(event);
          }}
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-gold shadow-ec-xs">
            <Building2 className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-navy">
            Estates<span className="text-gold">Connect</span>
          </span>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {links.map((item) => (
            <a
              key={item.href + item.label}
              href={item.href}
              onClick={(event) => onLinkClick?.(item.href, event)}
              className={cn(
                "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy",
                item.active
                  ? "bg-navy-50 text-navy font-semibold"
                  : "text-[#64748B] hover:bg-slate-100 hover:text-[#172033]",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">{actions}</div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#172033] transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen ? (
        <div
          id="mobile-nav-panel"
          className="border-b border-slate-200 bg-white px-4 pb-5 pt-3 shadow-ec-md md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {links.map((item) => (
              <a
                key={item.href + item.label}
                href={item.href}
                onClick={(event) => {
                  setMobileOpen(false);
                  onLinkClick?.(item.href, event);
                }}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  item.active
                    ? "bg-navy-50 text-navy font-semibold"
                    : "text-[#64748B] hover:bg-slate-100 hover:text-[#172033]",
                )}
              >
                {item.label}
              </a>
            ))}
          </nav>
          {actions ? (
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
