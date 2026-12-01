import * as React from "react";
import { MapPin, Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SearchBarProps {
  query: string;
  onQueryChange: (value: string) => void;
  propertyType?: string;
  onPropertyTypeChange?: (value: string) => void;
  onSearch?: () => void;
  onToggleFilters?: () => void;
  activeFilterCount?: number;
  placeholder?: string;
  className?: string;
}

export function SearchBar({
  query,
  onQueryChange,
  propertyType = "all",
  onPropertyTypeChange,
  onSearch,
  onToggleFilters,
  activeFilterCount = 0,
  placeholder = "Search city, neighborhood, or verified listing...",
  className,
}: SearchBarProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSearch?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      aria-label="Property search"
      className={cn(
        "flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-ec-md sm:flex-row sm:items-center",
        className,
      )}
    >
      <div className="relative flex flex-1 items-center">
        <MapPin
          className="pointer-events-none absolute left-3.5 h-4 w-4 text-gold"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Search location or listing"
          className="h-[42px] w-full rounded-xl bg-transparent pl-10 pr-3 text-sm text-[#172033] placeholder:text-[#94A3B8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy"
        />
      </div>

      {onPropertyTypeChange ? (
        <div className="flex items-center border-t border-slate-100 pt-2 sm:border-l sm:border-t-0 sm:pl-2 sm:pt-0">
          <select
            aria-label="Property type"
            value={propertyType}
            onChange={(e) => onPropertyTypeChange(e.target.value)}
            className="h-[42px] w-full rounded-xl bg-slate-50 px-3 text-sm font-medium text-[#172033] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy sm:w-40"
          >
            <option value="all">All Types</option>
            <option value="Villa">Villa</option>
            <option value="Penthouse">Penthouse</option>
            <option value="Townhouse">Townhouse</option>
            <option value="Condo">Condo</option>
          </select>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        {onToggleFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={onToggleFilters}
            className="flex-1 sm:flex-none"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 ? (
              <span className="ml-0.5 rounded-full bg-navy px-1.5 py-0.5 text-[11px] font-bold text-white">
                {activeFilterCount}
              </span>
            ) : null}
          </Button>
        ) : null}

        <Button type="submit" className="flex-1 sm:flex-none">
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Search</span>
        </Button>
      </div>
    </form>
  );
}
