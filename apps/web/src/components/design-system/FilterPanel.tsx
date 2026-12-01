import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface FilterState {
  propertyType: string;
  minBeds: number;
  verifiedOnly: boolean;
  has3DTour: boolean;
  has360Tour: boolean;
}

export interface FilterPanelProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  className?: string;
}

const PROPERTY_TYPES = ["all", "Villa", "Penthouse", "Townhouse", "Condo"] as const;
const BED_OPTIONS = [0, 2, 3, 4] as const;

export function FilterPanel({
  filters,
  onChange,
  onReset,
  className,
}: FilterPanelProps) {
  return (
    <section
      aria-label="Listing filters"
      className={cn(
        "rounded-2xl border border-slate-200 bg-white p-5 shadow-ec-sm",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Property Type
          </p>
          <div className="flex flex-wrap gap-1.5">
            {PROPERTY_TYPES.map((type) => {
              const active = filters.propertyType === type;
              return (
                <button
                  key={type}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, propertyType: type })}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy",
                    active
                      ? "bg-navy text-white"
                      : "bg-slate-100 text-[#64748B] hover:bg-slate-200 hover:text-[#172033]",
                  )}
                >
                  {type === "all" ? "All Properties" : type}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Bedrooms
          </p>
          <div className="flex flex-wrap gap-1.5">
            {BED_OPTIONS.map((beds) => {
              const active = filters.minBeds === beds;
              return (
                <button
                  key={beds}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange({ ...filters, minBeds: beds })}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy",
                    active
                      ? "bg-navy-secondary text-white"
                      : "bg-slate-100 text-[#64748B] hover:bg-slate-200 hover:text-[#172033]",
                  )}
                >
                  {beds === 0 ? "Any" : `${beds}+`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
            Verification &amp; Tours
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: "verifiedOnly", label: "Verified Only" },
                { key: "has3DTour", label: "3D Model" },
                { key: "has360Tour", label: "360° Tour" },
              ] as const
            ).map((toggle) => {
              const active = filters[toggle.key];
              return (
                <button
                  key={toggle.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    onChange({ ...filters, [toggle.key]: !filters[toggle.key] })
                  }
                  className={cn(
                    "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy",
                    active
                      ? "border-gold bg-gold-soft text-[#8A6629]"
                      : "border-slate-200 bg-white text-[#64748B] hover:border-slate-300",
                  )}
                >
                  {toggle.label}
                </button>
              );
            })}

            <Button type="button" variant="ghost" size="sm" onClick={onReset}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
