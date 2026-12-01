import * as React from "react";
import {
  Building2,
  Eye,
  FileCheck2,
  Home,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DashboardSidebar,
  DataTable,
  EmptyState,
  FilterPanel,
  Footer,
  Input,
  Modal,
  Navbar,
  Pagination,
  PropertyCard,
  PropertyCardSkeleton,
  SearchBar,
  StatCard,
  StatCardSkeleton,
  useToast,
  VerificationBadge,
  type DataTableColumn,
  type FilterState,
  type PropertyCardData,
  type SidebarItem,
} from "@/components";
import { colors } from "@/styles/tokens";

const SAMPLE_PROPERTIES: PropertyCardData[] = [
  {
    id: "prop-1",
    title: "Pacific Heights Glass Pavilion",
    priceFormatted: "$4,850,000",
    location: "San Francisco, CA • Pacific Heights",
    imageUrl:
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Modern architectural luxury home exterior with warm lighting at dusk",
    beds: 5,
    baths: 4.5,
    sqft: 4620,
    propertyType: "Villa",
    isVerified: true,
    has3DTour: true,
    has360Tour: true,
    sellerName: "Vanguard Estates",
  },
  {
    id: "prop-2",
    title: "Skyline Terrace Penthouse",
    priceFormatted: "$3,190,000",
    location: "Austin, TX • Downtown Waterfront",
    imageUrl:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Bright open-concept penthouse living room with floor-to-ceiling windows",
    beds: 3,
    baths: 3,
    sqft: 2890,
    propertyType: "Penthouse",
    isVerified: true,
    has3DTour: true,
    has360Tour: false,
    sellerName: "Crestline Realty",
  },
  {
    id: "prop-3",
    title: "Cedar Ridge Courtyard Townhouse",
    priceFormatted: "$1,745,000",
    location: "Seattle, WA • Queen Anne",
    imageUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
    imageAlt: "Contemporary townhouse facade with landscaped garden entrance",
    beds: 4,
    baths: 3.5,
    sqft: 3140,
    propertyType: "Townhouse",
    isVerified: true,
    has3DTour: false,
    has360Tour: true,
    sellerName: "Northwind Homes",
  },
];

interface InspectionRow {
  id: string;
  listing: string;
  seller: string;
  tourType: string;
  status: "verified" | "pending" | "flagged";
  price: string;
}

const SAMPLE_ROWS: InspectionRow[] = [
  {
    id: "row-1",
    listing: "Pacific Heights Glass Pavilion",
    seller: "Vanguard Estates",
    tourType: "3D GLTF + 360°",
    status: "verified",
    price: "$4,850,000",
  },
  {
    id: "row-2",
    listing: "Skyline Terrace Penthouse",
    seller: "Crestline Realty",
    tourType: "3D GLTF",
    status: "verified",
    price: "$3,190,000",
  },
  {
    id: "row-3",
    listing: "Harborview Loft Residence",
    seller: "Marina Holdings",
    tourType: "360° Panorama",
    status: "pending",
    price: "$1,420,000",
  },
  {
    id: "row-4",
    listing: "Oakwood Heritage Manor",
    seller: "Private Owner",
    tourType: "Photos Only",
    status: "flagged",
    price: "$2,050,000",
  },
];

const INITIAL_FILTERS: FilterState = {
  propertyType: "all",
  minBeds: 0,
  verifiedOnly: false,
  has3DTour: false,
  has360Tour: false,
};

const TOKEN_SWATCHES = [
  { name: "Primary Navy", hex: colors.brand.primaryNavy },
  { name: "Secondary Navy", hex: colors.brand.secondaryNavy },
  { name: "Accent Gold", hex: colors.brand.accentGold },
  { name: "Background", hex: colors.neutral.background },
  { name: "Surface", hex: colors.neutral.surface },
  { name: "Primary Text", hex: colors.neutral.text },
  { name: "Secondary Text", hex: colors.neutral.secondaryText },
  { name: "Success", hex: colors.semantic.success },
  { name: "Error", hex: colors.semantic.error },
];

export function DesignSystemShowcase() {
  const { pushToast } = useToast();

  const [query, setQuery] = React.useState("");
  const [filtersOpen, setFiltersOpen] = React.useState(true);
  const [filters, setFilters] = React.useState<FilterState>(INITIAL_FILTERS);
  const [savedIds, setSavedIds] = React.useState<string[]>(["prop-1"]);
  const [showSkeletons, setShowSkeletons] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false);
  const [activeSidebarId, setActiveSidebarId] = React.useState("overview");
  const [page, setPage] = React.useState(1);
  const [sortAsc, setSortAsc] = React.useState(true);
  const [emailDemo, setEmailDemo] = React.useState("buyer@estatesconnect.com");

  const activeFilterCount =
    (filters.propertyType !== "all" ? 1 : 0) +
    (filters.minBeds > 0 ? 1 : 0) +
    (filters.verifiedOnly ? 1 : 0) +
    (filters.has3DTour ? 1 : 0) +
    (filters.has360Tour ? 1 : 0);

  const filteredProperties = SAMPLE_PROPERTIES.filter((item) => {
    const matchesQuery =
      !query.trim() ||
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.location.toLowerCase().includes(query.toLowerCase());
    const matchesType =
      filters.propertyType === "all" || item.propertyType === filters.propertyType;
    const matchesBeds = item.beds >= filters.minBeds;
    const matchesVerified = !filters.verifiedOnly || Boolean(item.isVerified);
    const matches3D = !filters.has3DTour || Boolean(item.has3DTour);
    const matches360 = !filters.has360Tour || Boolean(item.has360Tour);
    return (
      matchesQuery &&
      matchesType &&
      matchesBeds &&
      matchesVerified &&
      matches3D &&
      matches360
    );
  });

  const sortedRows = [...SAMPLE_ROWS].sort((a, b) =>
    sortAsc
      ? a.listing.localeCompare(b.listing)
      : b.listing.localeCompare(a.listing),
  );

  const sidebarItems: SidebarItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
      active: activeSidebarId === "overview",
    },
    {
      id: "listings",
      label: "Verified Listings",
      icon: <Home className="h-4 w-4" />,
      badge: 12,
      active: activeSidebarId === "listings",
    },
    {
      id: "verifications",
      label: "Deed & KYC Queue",
      icon: <FileCheck2 className="h-4 w-4" />,
      badge: 4,
      active: activeSidebarId === "verifications",
    },
    {
      id: "messages",
      label: "Buyer Inquiries",
      icon: <MessageSquare className="h-4 w-4" />,
      active: activeSidebarId === "messages",
    },
  ];

  const columns: DataTableColumn<InspectionRow>[] = [
    {
      key: "listing",
      header: "Property Listing",
      sortable: true,
      render: (row) => <span className="font-semibold text-navy">{row.listing}</span>,
    },
    {
      key: "seller",
      header: "Seller",
      render: (row) => <span className="text-[#64748B]">{row.seller}</span>,
    },
    {
      key: "tourType",
      header: "Immersive Media",
      render: (row) => <span>{row.tourType}</span>,
    },
    {
      key: "status",
      header: "Verification",
      render: (row) => <VerificationBadge type={row.status} />,
    },
    {
      key: "price",
      header: "Asking Price",
      align: "right",
      render: (row) => <span className="font-display font-bold">{row.price}</span>,
    },
  ];

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar
        links={[
          { label: "Tokens", href: "#tokens", active: true },
          { label: "Marketplace UI", href: "#marketplace" },
          { label: "Primitives", href: "#primitives" },
          { label: "Dashboard UI", href: "#dashboard" },
        ]}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Button
              variant="gold"
              size="sm"
              onClick={() =>
                pushToast({
                  title: "Verification Check",
                  description: "Design system toast notification triggered cleanly.",
                  variant: "success",
                })
              }
            >
              Trigger Toast
            </Button>
          </>
        }
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-14 px-4 py-10 sm:px-6 lg:px-8">
        {/* Hero */}
        <section className="rounded-3xl bg-navy px-6 py-10 text-white shadow-ec-lg sm:px-10 sm:py-12">
          <div className="max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy-secondary px-3 py-1 text-xs font-semibold text-gold">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Phase 1 • EstatesConnect Design System</span>
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Architectural Clarity for Verified Real Estate
            </h1>
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              Built with Primary Navy, Accent Gold, Manrope &amp; Inter typography, and
              accessible reusable components for desktop, tablet, and mobile viewports.
            </p>
          </div>
          <div className="mt-8">
            <SearchBar
              query={query}
              onQueryChange={setQuery}
              propertyType={filters.propertyType}
              onPropertyTypeChange={(type) =>
                setFilters((prev) => ({ ...prev, propertyType: type }))
              }
              onToggleFilters={() => setFiltersOpen((prev) => !prev)}
              activeFilterCount={activeFilterCount}
              onSearch={() =>
                pushToast({
                  title: "Search Applied",
                  description: `Showing ${filteredProperties.length} matching sample listings.`,
                })
              }
            />
          </div>
        </section>

        {/* Design Tokens */}
        <section id="tokens" className="space-y-5">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#172033]">
              Design Tokens &amp; Palette
            </h2>
            <p className="text-sm text-[#64748B]">
              Centralized color, typography, elevation, and spacing tokens from{" "}
              <code className="rounded bg-slate-200/70 px-1.5 py-0.5 text-xs">
                src/styles/tokens.ts
              </code>
              .
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {TOKEN_SWATCHES.map((swatch) => (
              <Card key={swatch.name} className="overflow-hidden p-3">
                <div
                  className="h-14 w-full rounded-lg border border-slate-200"
                  style={{ backgroundColor: swatch.hex }}
                />
                <p className="mt-2.5 text-xs font-semibold text-[#172033]">
                  {swatch.name}
                </p>
                <p className="font-mono text-[11px] text-[#64748B]">{swatch.hex}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* Marketplace Components */}
        <section id="marketplace" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#172033]">
                Verified Marketplace Cards &amp; Filters
              </h2>
              <p className="text-sm text-[#64748B]">
                Airbnb/Zillow-inspired cards with 16:10 photography, verification badges,
                and loading skeleton states.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSkeletons((prev) => !prev)}
            >
              {showSkeletons ? "Show Live Cards" : "Preview Skeletons"}
            </Button>
          </div>

          {filtersOpen ? (
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={() => {
                setFilters(INITIAL_FILTERS);
                setQuery("");
              }}
            />
          ) : null}

          {showSkeletons ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <PropertyCardSkeleton />
              <PropertyCardSkeleton />
              <PropertyCardSkeleton />
            </div>
          ) : filteredProperties.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isSaved={savedIds.includes(property.id)}
                  onToggleSave={toggleSave}
                  onSelect={() => setModalOpen(true)}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Search className="h-6 w-6" />}
              title="No verified properties match those filters"
              description="Reset your search or adjust bedroom and tour filters to explore available listings."
              action={
                <Button
                  onClick={() => {
                    setFilters(INITIAL_FILTERS);
                    setQuery("");
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          )}
        </section>

        {/* UI Primitives */}
        <section id="primitives" className="space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#172033]">
            Buttons, Inputs, Badges &amp; Feedback
          </h2>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Buttons &amp; Verification Badges</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="flex flex-wrap gap-2.5">
                  <Button>Primary Navy</Button>
                  <Button variant="secondary">Secondary Navy</Button>
                  <Button variant="gold">Accent Gold</Button>
                  <Button variant="outline">Outline</Button>
                  <Button variant="ghost">Ghost</Button>
                  <Button variant="destructive">Error Action</Button>
                  <Button isLoading>Saving</Button>
                </div>

                <div className="flex flex-wrap gap-2 pt-2">
                  <VerificationBadge type="verified" />
                  <VerificationBadge type="kyc" />
                  <VerificationBadge type="tour-3d" />
                  <VerificationBadge type="tour-360" />
                  <VerificationBadge type="pending" />
                  <VerificationBadge type="flagged" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Accessible Inputs &amp; Feedback Triggers</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  label="Contact Email"
                  type="email"
                  value={emailDemo}
                  onChange={(e) => setEmailDemo(e.target.value)}
                  leftIcon={<Mail className="h-4 w-4" />}
                  helperText="Used for verified buyer-seller tour scheduling."
                />
                <Input
                  label="Deed Reference ID"
                  defaultValue="INVALID-REF"
                  error="Enter a valid county parcel or deed identifier."
                />
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      pushToast({
                        title: "Deed Uploaded",
                        description: "Queued for verification review.",
                        variant: "success",
                      })
                    }
                  >
                    Success Toast
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      pushToast({
                        title: "Upload Rejected",
                        description: "File exceeds maximum allowed document size.",
                        variant: "error",
                      })
                    }
                  >
                    Error Toast
                  </Button>
                  <Button size="sm" onClick={() => setModalOpen(true)}>
                    Preview Accessible Modal
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Dashboard Components */}
        <section id="dashboard" className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#172033]">
              Dashboard Sidebar, Statistics, Tables &amp; Pagination
            </h2>
            <p className="text-sm text-[#64748B]">
              Linear-inspired administrative and seller workspace primitives.
            </p>
          </div>

          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <DashboardSidebar
              items={sidebarItems}
              onSelect={setActiveSidebarId}
              collapsed={sidebarCollapsed}
              onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
              header={
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-gold" aria-hidden="true" />
                  <span className="font-display text-sm font-bold text-navy">
                    Seller Console
                  </span>
                </div>
              }
              footer={
                <div className="flex items-center gap-2.5 px-2 text-xs text-[#64748B]">
                  <ShieldCheck className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                  <span>Design System Shell</span>
                </div>
              }
            />

            <div className="min-w-0 flex-1 space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                {showSkeletons ? (
                  <>
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                    <StatCardSkeleton />
                  </>
                ) : (
                  <>
                    <StatCard
                      label="Verified Views"
                      value="14,820"
                      delta="+18.2%"
                      trend="up"
                      helperText="vs. last 30 days"
                      icon={<Eye className="h-5 w-5" />}
                    />
                    <StatCard
                      label="3D Tour Engagement"
                      value="4m 32s"
                      delta="+9.4%"
                      trend="up"
                      helperText="avg. session"
                      icon={<TrendingUp className="h-5 w-5" />}
                    />
                    <StatCard
                      label="Pending Audits"
                      value="4"
                      delta="-2"
                      trend="down"
                      helperText="awaiting review"
                      icon={<FileCheck2 className="h-5 w-5" />}
                    />
                  </>
                )}
              </div>

              <DataTable
                columns={columns}
                rows={sortedRows}
                rowKey={(row) => row.id}
                isLoading={showSkeletons}
                sortKey="listing"
                sortDirection={sortAsc ? "asc" : "desc"}
                onSortChange={() => setSortAsc((prev) => !prev)}
              />

              <Pagination
                currentPage={page}
                totalPages={5}
                onPageChange={setPage}
              />
            </div>
          </div>
        </section>
      </main>

      <Footer />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Verified Property Preview"
        description="Native <dialog> modal with keyboard Esc dismissal, backdrop light-dismiss, and scroll containment."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="gold"
              onClick={() => {
                setModalOpen(false);
                pushToast({
                  title: "Tour Preview Ready",
                  description: "3D & 360° viewer modules will bind in Phase 3.",
                  variant: "success",
                });
              }}
            >
              Confirm Action
            </Button>
          </>
        }
      >
        <div className="space-y-3 text-sm text-[#64748B]">
          <p>
            This modal uses the native browser top-layer{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-[#172033]">
              &lt;dialog&gt;
            </code>{" "}
            element with <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-[#172033]">showModal()</code>,
            automatic focus restoration, and{" "}
            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-[#172033]">overscroll-behavior: contain</code>.
          </p>
          <div className="flex flex-wrap gap-2">
            <VerificationBadge type="verified" />
            <VerificationBadge type="kyc" />
            <VerificationBadge type="tour-3d" />
          </div>
        </div>
      </Modal>
    </div>
  );
}
