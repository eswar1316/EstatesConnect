import { Building2, ShieldCheck } from "lucide-react";

export interface FooterColumn {
  heading: string;
  links: Array<{ label: string; href: string }>;
}

export interface FooterProps {
  columns?: FooterColumn[];
  tagline?: string;
  onLinkClick?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}

const DEFAULT_COLUMNS: FooterColumn[] = [
  {
    heading: "Marketplace",
    links: [
      { label: "Verified Homes", href: "#properties" },
      { label: "3D & 360° Tours", href: "#tours" },
      { label: "Neighborhood Maps", href: "#maps" },
    ],
  },
  {
    heading: "For Sellers",
    links: [
      { label: "List a Property", href: "#sell" },
      { label: "KYC Verification", href: "#kyc" },
      { label: "3D Capture Guide", href: "#capture" },
    ],
  },
  {
    heading: "Trust & Legal",
    links: [
      { label: "Document Security", href: "#security" },
      { label: "Privacy Policy", href: "#privacy" },
      { label: "Terms of Service", href: "#terms" },
    ],
  },
];

export function Footer({
  columns = DEFAULT_COLUMNS,
  tagline = "Verified real estate marketplace connecting buyers and sellers directly with immersive 3D and 360° property viewing.",
  onLinkClick,
}: FooterProps) {
  return (
    <footer className="border-t border-navy-secondary bg-navy text-slate-200">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-navy-secondary text-gold">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Estates<span className="text-gold">Connect</span>
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-300">
              {tagline}
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/30 bg-navy-secondary/70 px-3 py-1 text-xs font-medium text-gold">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deed &amp; Seller Verification Standard</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {columns.map((column) => (
              <div key={column.heading} className="space-y-3">
                <h4 className="font-display text-xs font-bold uppercase tracking-wider text-gold">
                  {column.heading}
                </h4>
                <ul className="space-y-2.5 text-sm">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        onClick={(event) => onLinkClick?.(link.href, event)}
                        className="text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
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

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} EstatesConnect. All rights reserved.</p>
          <p>Web • Android • iOS</p>
        </div>
      </div>
    </footer>
  );
}
