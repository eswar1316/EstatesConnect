import * as React from "react";
import { Bath, BedDouble, Heart, MapPin, Maximize2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { VerificationBadge } from "@/components/ui/verification-badge";
import { cn } from "@/lib/utils";

export interface PropertyCardData {
  id: string;
  title: string;
  priceFormatted: string;
  location: string;
  imageUrl: string;
  imageAlt: string;
  beds: number;
  baths: number;
  sqft: number;
  propertyType: string;
  isVerified?: boolean;
  has3DTour?: boolean;
  has360Tour?: boolean;
  sellerName?: string;
}

export interface PropertyCardProps {
  property: PropertyCardData;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
  onSelect?: (id: string) => void;
  className?: string;
}

export function PropertyCard({
  property,
  isSaved = false,
  onToggleSave,
  onSelect,
  className,
}: PropertyCardProps) {
  return (
    <Card interactive className={cn("group overflow-hidden", className)}>
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          src={property.imageUrl}
          alt={property.imageAlt}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/55 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {property.isVerified ? <VerificationBadge type="verified" /> : null}
          {property.has3DTour ? <VerificationBadge type="tour-3d" /> : null}
          {property.has360Tour ? <VerificationBadge type="tour-360" /> : null}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave?.(property.id);
          }}
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remove ${property.title} from saved properties`
              : `Save ${property.title}`
          }
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#172033] shadow-ec-xs backdrop-blur-sm transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        >
          <Heart
            className={cn(
              "h-4 w-4 transition-colors",
              isSaved ? "fill-[#DC2626] text-[#DC2626]" : "text-[#172033]",
            )}
            aria-hidden="true"
          />
        </button>

        <div className="absolute bottom-3 left-3">
          <span className="rounded-md bg-white/95 px-2.5 py-1 font-display text-xs font-semibold text-navy shadow-ec-xs">
            {property.propertyType}
          </span>
        </div>
      </div>

      <div className="space-y-3 p-5">
        <div className="flex items-baseline justify-between gap-2">
          <p className="font-display text-xl font-extrabold tracking-tight text-navy">
            {property.priceFormatted}
          </p>
          {property.sellerName ? (
            <span className="truncate text-xs font-medium text-[#64748B]">
              By {property.sellerName}
            </span>
          ) : null}
        </div>

        <div>
          <button
            type="button"
            onClick={() => onSelect?.(property.id)}
            className="text-left font-display text-base font-bold text-[#172033] transition-colors hover:text-navy focus-visible:outline-none focus-visible:underline"
          >
            {property.title}
          </button>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden="true" />
            <span className="truncate">{property.location}</span>
          </p>
        </div>

        <div className="flex items-center gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-[#64748B]">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-navy-secondary" aria-hidden="true" />
            {property.beds} Beds
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-3.5 w-3.5 text-navy-secondary" aria-hidden="true" />
            {property.baths} Baths
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Maximize2 className="h-3.5 w-3.5 text-navy-secondary" aria-hidden="true" />
            {property.sqft.toLocaleString()} sq ft
          </span>
        </div>
      </div>
    </Card>
  );
}
