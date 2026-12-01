import * as React from "react";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";

import { cn } from "@/lib/utils";

export interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
  active?: boolean;
}

export interface DashboardSidebarProps {
  items: SidebarItem[];
  onSelect: (id: string) => void;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  className?: string;
}

export function DashboardSidebar({
  items,
  onSelect,
  header,
  footer,
  collapsed = false,
  onToggleCollapse,
  className,
}: DashboardSidebarProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);

  const renderContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2 px-2">
          {!collapsed || isMobile ? header : null}
          {!isMobile && onToggleCollapse ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                if (isMobile) setMobileDrawerOpen(false);
              }}
              aria-current={item.active ? "page" : undefined}
              title={collapsed && !isMobile ? item.label : undefined}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy",
                item.active
                  ? "bg-navy text-white shadow-ec-xs"
                  : "text-[#64748B] hover:bg-slate-100 hover:text-[#172033]",
                collapsed && !isMobile ? "justify-center px-2" : undefined,
              )}
            >
              <span
                className={cn(
                  "shrink-0",
                  item.active ? "text-gold" : "text-[#64748B]",
                )}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              {!collapsed || isMobile ? (
                <>
                  <span className="flex-1 truncate text-left">{item.label}</span>
                  {item.badge !== undefined ? (
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[11px] font-semibold",
                        item.active
                          ? "bg-white/15 text-white"
                          : "bg-slate-100 text-[#172033]",
                      )}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </>
              ) : null}
            </button>
          ))}
        </nav>
      </div>

      {footer && (!collapsed || isMobile) ? (
        <div className="border-t border-slate-100 pt-4">{footer}</div>
      ) : null}
    </div>
  );

  return (
    <>
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileDrawerOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033] shadow-ec-xs hover:bg-slate-50"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>Dashboard Menu</span>
        </button>

        {mobileDrawerOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-navy/50 backdrop-blur-xs"
              onClick={() => setMobileDrawerOpen(false)}
              aria-hidden="true"
            />
            <aside className="relative z-10 flex h-full w-72 flex-col bg-white p-4 shadow-ec-lg">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close dashboard menu"
                className="mb-3 ml-auto rounded-lg p-1.5 text-[#64748B] hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              {renderContent(true)}
            </aside>
          </div>
        ) : null}
      </div>

      <aside
        className={cn(
          "hidden shrink-0 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-ec-sm transition-all duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-[260px]",
          className,
        )}
      >
        {renderContent(false)}
      </aside>
    </>
  );
}
