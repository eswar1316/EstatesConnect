import * as React from "react";
import { LayoutGrid, Map as MapIcon, MapPin, SearchX } from "lucide-react";

import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  FilterPanel,
  Pagination,
  PropertyCard,
  PropertyCardSkeleton,
  SearchBar,
  Select,
  useToast,
  VerificationBadge,
  type FilterState,
} from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { isClerkConfigured, webEnv } from "@/config/env";
import { useMarketplace } from "@/context/MarketplaceContext";
import { GeoapifyLeafletMap } from "@/features/maps/GeoapifyLeafletMap";
import { useRouter } from "@/router/RouterContext";

const INITIAL_FILTERS: FilterState = {
  propertyType: "all",
  minBeds: 0,
  verifiedOnly: false,
  has3DTour: false,
  has360Tour: false,
};

const PRICE_RANGE_OPTIONS = [
  { value: "all", label: "Any Price" },
  { value: "under-2m", label: "Under $2,000,000" },
  { value: "2m-4m", label: "$2,000,000 – $4,000,000" },
  { value: "over-4m", label: "$4,000,000+" },
] as const;

const SORT_OPTIONS = [
  { value: "featured", label: "Featured & Verified" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "sqft-desc", label: "Largest Square Footage" },
] as const;

const PAGE_SIZE = 4;

export function PropertySearchPage() {
  const { searchParams, navigate } = useRouter();
  const { properties, savedIds, toggleSaveProperty } = useMarketplace();
  const { pushToast } = useToast();

  const [query, setQuery] = React.useState(() => searchParams.get("q") ?? "");
  const [filters, setFilters] = React.useState<FilterState>(() => ({
    ...INITIAL_FILTERS,
    propertyType: searchParams.get("type") ?? "all",
  }));
  const [priceRange, setPriceRange] = React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<string>("featured");
  const [filtersOpen, setFiltersOpen] = React.useState(true);
  const [viewMode, setViewMode] = React.useState<"grid" | "split">("grid");
  const [page, setPage] = React.useState(1);
  const [isLoading, setIsLoading] = React.useState(false);
  const [simulatedError, setSimulatedError] = React.useState(false);

  React.useEffect(() => {
    const qParam = searchParams.get("q");
    const typeParam = searchParams.get("type");
    if (qParam !== null) setQuery(qParam);
    if (typeParam !== null) setFilters((prev) => ({ ...prev, propertyType: typeParam }));
  }, [searchParams]);

  const activeFilterCount =
    (filters.propertyType !== "all" ? 1 : 0) +
    (filters.minBeds > 0 ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.has3DTour ? 1 : 0) +
    (filters.has360Tour ? 1 : 0) +
    (priceRange !== "all" ? 1 : 0);

  const filtered = React.useMemo(() => {
    const matches = properties.filter((item) => {
      if (item.listingStatus === "paused" || item.listingStatus === "draft") return false;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.city.toLowerCase().includes(q) ||
        item.propertyType.toLowerCase().includes(q);
      const matchesType =
        filters.propertyType === "all" || item.propertyType === filters.propertyType;
      const matchesBeds = item.beds >= filters.minBeds;
      const matchesVerified = !filters.verifiedOnly || Boolean(item.isVerified);
      const matches3D = !filters.has3DTour || Boolean(item.has3DTour);
      const matches360 = !filters.has360Tour || Boolean(item.has360Tour);
      const matchesPrice =
        priceRange === "all" ||
        (priceRange === "under-2m" && item.priceValue < 2000000) ||
        (priceRange === "2m-4m" &&
          item.priceValue >= 2000000 &&
          item.priceValue <= 4000000) ||
        (priceRange === "over-4m" && item.priceValue > 4000000);

      return (
        matchesQuery &&
        matchesType &&
        matchesBeds &&
        matchesVerified &&
        matches3D &&
        matches360 &&
        matchesPrice
      );
    });

    return [...matches].sort((a, b) => {
      if (sortBy === "price-asc") return a.priceValue - b.priceValue;
      if (sortBy === "price-desc") return b.priceValue - a.priceValue;
      if (sortBy === "sqft-desc") return b.sqft - a.sqft;
      return Number(Boolean(b.isVerified)) - Number(Boolean(a.isVerified));
    });
  }, [filters, priceRange, properties, query, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const mapCenter: [number, number] = paginated[0]?.coordinates ?? [37.7749, -122.4194];
  const hasGeoapifyKey =
    Boolean(webEnv.geoapifyApiKey) && !webEnv.geoapifyApiKey.includes("your-");

  const resetAll = () => {
    setQuery("");
    setFilters(INITIAL_FILTERS);
    setPriceRange("all");
    setSortBy("featured");
    setPage(1);
    setSimulatedError(false);
  };

  const triggerLoadingPreview = () => {
    setIsLoading(true);
    setSimulatedError(false);
    window.setTimeout(() => setIsLoading(false), 600);
  };

  const handleToggleSave = (id: string) => {
    const saved = toggleSaveProperty(id);
    pushToast({
      title: saved ? "Saved to Favourites" : "Removed from Favourites",
      variant: saved ? "success" : "default",
    });
  };

  return (
    <SiteLayout>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold text-[#172033] sm:text-3xl">
                  Verified Property Search
                </h1>
                <Badge variant="gold">Mock Data Preview</Badge>
              </div>
              <p className="text-sm text-[#64748B]">
                Explore residences by location, price tier, verification badge, and 3D/360° tour availability.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={triggerLoadingPreview}
                title="Preview skeleton loading state"
              >
                Preview Loading
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSimulatedError((prev) => !prev)}
                title="Preview error fallback state"
              >
                {simulatedError ? "Clear Error" : "Preview Error"}
              </Button>
            </div>
          </div>

          <SearchBar
            query={query}
            onQueryChange={(val) => {
              setQuery(val);
              setPage(1);
            }}
            propertyType={filters.propertyType}
            onPropertyTypeChange={(val) => {
              setFilters((prev) => ({ ...prev, propertyType: val }));
              setPage(1);
            }}
            onToggleFilters={() => setFiltersOpen((prev) => !prev)}
            activeFilterCount={activeFilterCount}
            onSearch={triggerLoadingPreview}
          />

          {filtersOpen ? (
            <div className="space-y-4">
              <FilterPanel
                filters={filters}
                onChange={(next) => {
                  setFilters(next);
                  setPage(1);
                }}
                onReset={resetAll}
              />
              <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-3">
                <Select
                  label="Price Range"
                  options={PRICE_RANGE_OPTIONS}
                  value={priceRange}
                  onChange={(e) => {
                    setPriceRange(e.target.value);
                    setPage(1);
                  }}
                />
                <Select
                  label="Sort Results"
                  options={SORT_OPTIONS}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                />
                <div className="flex flex-col justify-end space-y-1.5">
                  <span className="text-sm font-medium text-[#172033]">Layout View</span>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      type="button"
                      variant={viewMode === "grid" ? "default" : "outline"}
                      onClick={() => setViewMode("grid")}
                    >
                      <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                      <span>Grid</span>
                    </Button>
                    <Button
                      type="button"
                      variant={viewMode === "split" ? "default" : "outline"}
                      onClick={() => setViewMode("split")}
                    >
                      <MapIcon className="h-4 w-4" aria-hidden="true" />
                      <span>Map Split</span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="font-medium text-[#64748B]">
            Showing <strong className="text-[#172033]">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "property" : "properties"}
            {!isClerkConfigured() ? " (mock listings)" : ""}
          </p>
        </div>

        {simulatedError ? (
          <ErrorState
            title="Search Service Temporarily Unavailable"
            description="Simulated error state for Phase 2 UI verification. Click Retry to restore verified mock property results."
            onRetry={() => setSimulatedError(false)}
          />
        ) : isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <PropertyCardSkeleton />
            <PropertyCardSkeleton />
            <PropertyCardSkeleton />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="No matching properties found"
            description="Try clearing one or more filters or broadening your city/neighborhood search query."
            action={<Button onClick={resetAll}>Reset All Filters</Button>}
          />
        ) : viewMode === "split" ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="grid gap-5 sm:grid-cols-2">
                {paginated.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isSaved={savedIds.includes(property.id)}
                    onToggleSave={handleToggleSave}
                    onSelect={(id) => navigate(`/properties/${id}`)}
                  />
                ))}
              </div>
              <Pagination
                currentPage={safePage}
                totalPages={totalPages}
                onPageChange={setPage}
              />
            </div>

            <div className="lg:col-span-5">
              <Card className="sticky top-24 overflow-hidden p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-[#172033]">
                      Geoapify Spatial Map
                    </h2>
                    <p className="text-xs text-[#64748B]">
                      {hasGeoapifyKey
                        ? "Interactive map tiles enabled"
                        : "Configure VITE_GEOAPIFY_API_KEY to load raster map tiles"}
                    </p>
                  </div>
                  <VerificationBadge type="verified" label="Geo-Pinned" />
                </div>

                <GeoapifyLeafletMap
                  center={mapCenter}
                  zoom={11}
                  className="h-72 w-full rounded-xl border border-slate-200 bg-slate-100"
                />

                <div className="mt-4 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                    Visible Listing Coordinates
                  </p>
                  {paginated.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigate(`/properties/${item.id}`)}
                      className="flex w-full items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left text-xs transition-colors hover:border-navy hover:bg-navy-50/50"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#172033]">
                        <MapPin className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                        {item.title}
                      </span>
                      <span className="font-display font-bold text-navy">
                        {item.priceFormatted}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {paginated.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isSaved={savedIds.includes(property.id)}
                  onToggleSave={handleToggleSave}
                  onSelect={(id) => navigate(`/properties/${id}`)}
                />
              ))}
            </div>
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </SiteLayout>
  );
}
