import * as React from "react";
import { ShieldAlert } from "lucide-react";

import { DashboardSidebar, type SidebarItem } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { isClerkConfigured } from "@/config/env";
import { Link } from "@/router/RouterContext";

export interface DashboardLayoutProps {
  portalLabel: string;
  portalSubtitle: string;
  items: SidebarItem[];
  activeId: string;
  onSelect: (id: string) => void;
  switchPortalHref: string;
  switchPortalLabel: string;
  children: React.ReactNode;
}

export function DashboardLayout({
  portalLabel,
  portalSubtitle,
  items,
  onSelect,
  switchPortalHref,
  switchPortalLabel,
  children,
}: DashboardLayoutProps) {
  const [collapsed, setCollapsed] = React.useState(false);
  const clerkConfigured = isClerkConfigured();

  return (
    <SiteLayout showFooter={false}>
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {!clerkConfigured ? (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold/40 bg-gold-soft px-4 py-2.5 text-xs text-[#6B4F1D]">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-gold-dark" aria-hidden="true" />
              <span>
                <strong>Visual Preview Mode (Mock Data):</strong> Showing sample portal state for Phase 2 UI verification. Real Clerk auth &amp; PostgreSQL API sync are wired in subsequent phases.
              </span>
            </div>
            <Link
              to={switchPortalHref}
              className="font-semibold text-navy underline-offset-2 hover:underline"
            >
              {switchPortalLabel}
            </Link>
          </div>
        ) : null}

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
          <DashboardSidebar
            items={items}
            onSelect={onSelect}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            header={
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-navy">{portalLabel}</p>
                <p className="truncate text-xs text-[#64748B]">{portalSubtitle}</p>
              </div>
            }
            footer={
              <div className="space-y-2 px-1">
                <Link
                  to={switchPortalHref}
                  className="block rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-center text-xs font-semibold text-navy transition-colors hover:bg-navy-50"
                >
                  {switchPortalLabel}
                </Link>
              </div>
            }
          />

          <div className="min-w-0 flex-1">{children}</div>
        </div>
      </div>
    </SiteLayout>
  );
}
