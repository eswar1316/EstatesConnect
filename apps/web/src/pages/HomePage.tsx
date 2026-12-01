import * as React from "react";
import {
  ArrowRight,
  Box,
  Compass,
  FileLock2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  PropertyCard,
  SearchBar,
  useToast,
  VerificationBadge,
} from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { useMarketplace } from "@/context/MarketplaceContext";
import { Link, useRouter } from "@/router/RouterContext";

const TRUST_PILLARS = [
  {
    icon: ShieldCheck,
    title: "Verified Sellers & Deeds",
    description:
      "Every seller completes Clerk identity verification and title deed review stored in encrypted private storage.",
  },
  {
    icon: Box,
    title: "3D & 360° Digital Twins",
    description:
      "Inspect architectural scale in interactive 3D and explore rooms in 360° before booking an in-person tour.",
  },
  {
    icon: Users,
    title: "Direct Buyer–Seller Flow",
    description:
      "Message verified property owners directly, schedule site visits, and submit structured offers without friction.",
  },
];

export function HomePage() {
  const { navigate } = useRouter();
  const { properties, savedIds, toggleSaveProperty } = useMarketplace();
  const { pushToast } = useToast();

  const [query, setQuery] = React.useState("");
  const [propertyType, setPropertyType] = React.useState("all");

  const featuredProperties = properties.slice(0, 3);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (propertyType !== "all") params.set("type", propertyType);
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : "/search");
  };

  const handleToggleSave = (id: string) => {
    const isNowSaved = toggleSaveProperty(id);
    pushToast({
      title: isNowSaved ? "Saved to Favourites" : "Removed from Favourites",
      description: isNowSaved
        ? "Listing added to your Buyer Dashboard favourites."
        : "Listing removed from your saved items.",
      variant: isNowSaved ? "success" : "default",
    });
  };

  return (
    <SiteLayout>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "radial-gradient(circle at 80% 20%, #C49A55 0%, transparent 45%), radial-gradient(circle at 15% 85%, #1E3A5F 0%, transparent 55%)",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-navy-secondary/90 px-3.5 py-1.5 text-xs font-semibold text-gold">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verified Real Estate • 3D &amp; 360° Tours • Phase 2 Web Preview</span>
              </div>
              <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                Buy &amp; Sell Verified Properties With{" "}
                <span className="text-gold">Immersive Clarity</span>
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                EstatesConnect connects serious buyers and verified property owners directly—combining
                authenticated title deeds, interactive 3D models, and 360° room walkthroughs.
              </p>

              <SearchBar
                query={query}
                onQueryChange={setQuery}
                propertyType={propertyType}
                onPropertyTypeChange={setPropertyType}
                onSearch={handleSearch}
                className="text-[#172033]"
              />

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-slate-300">
                <span>Popular markets:</span>
                {["San Francisco", "Austin", "Seattle", "New York"].map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => navigate(`/search?q=${encodeURIComponent(city)}`)}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-medium text-slate-100 transition-colors hover:border-gold/50 hover:bg-white/10"
                  >
                    <MapPin className="h-3 w-3 text-gold" aria-hidden="true" />
                    {city}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-navy-secondary/70 p-3 shadow-ec-lg">
                <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
                  <img
                    src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80"
                    alt="Featured verified architectural villa in Pacific Heights"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-transparent to-transparent" />
                  <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                    <VerificationBadge type="verified" />
                    <VerificationBadge type="tour-3d" />
                    <VerificationBadge type="tour-360" />
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-gold">Featured Showcase (Mock Data)</p>
                      <p className="font-display text-base font-bold text-white">
                        Pacific Heights Glass Pavilion
                      </p>
                      <p className="text-xs text-slate-200">$4,850,000 • 5 Beds • 4,620 sq ft</p>
                    </div>
                    <Button
                      size="sm"
                      variant="gold"
                      onClick={() => navigate("/properties/prop-1")}
                    >
                      Inspect
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Band */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          {[
            { value: "100%", label: "Deed & KYC Audited Sample Listings" },
            { value: "3D + 360°", label: "Interactive Spatial Viewing" },
            { value: "Direct", label: "Buyer-to-Seller Messaging" },
            { value: "Zero", label: "Exposed Private Documents" },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p className="font-display text-2xl font-extrabold text-navy">{stat.value}</p>
              <p className="text-xs font-medium text-[#64748B]">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Properties */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <Badge variant="gold">Mock Visual Showcase</Badge>
            <h2 className="font-display text-2xl font-bold text-[#172033] sm:text-3xl">
              Featured Verified Residences
            </h2>
            <p className="text-sm text-[#64748B]">
              Explore curated residences featuring verified seller badges and immersive media tours.
            </p>
          </div>
          <Button variant="outline" onClick={() => navigate("/search")}>
            <span>Browse All Properties</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              isSaved={savedIds.includes(property.id)}
              onToggleSave={handleToggleSave}
              onSelect={(id) => navigate(`/properties/${id}`)}
            />
          ))}
        </div>
      </section>

      {/* Trust & Verification Pillars */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-gold-dark">
              Why EstatesConnect
            </p>
            <h2 className="font-display text-2xl font-bold text-[#172033] sm:text-3xl">
              Built on Verified Ownership and Architectural Transparency
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {TRUST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Card key={pillar.title} className="p-6">
                  <CardContent className="space-y-3 p-0">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#172033]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#64748B]">
                      {pillar.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dual CTA Banner */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-slate-200 bg-navy p-8 text-white">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-gold">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>For Buyers</span>
              </div>
              <h3 className="font-display text-2xl font-bold">
                Tour Homes in 3D &amp; Submit Verified Offers
              </h3>
              <p className="text-sm leading-relaxed text-slate-200">
                Save favourites, compare verified legal disclosures, message sellers directly, and
                manage site visits from your Buyer Dashboard.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button variant="gold" onClick={() => navigate("/search")}>
                  Start Searching
                </Button>
                <Button
                  variant="outline"
                  className="border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
                  onClick={() => navigate("/dashboard/buyer")}
                >
                  Open Buyer Hub
                </Button>
              </div>
            </div>
          </Card>

          <Card className="border-slate-200 bg-white p-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-3 py-1 text-xs font-semibold text-[#8A6629]">
                <FileLock2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>For Verified Sellers</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[#172033]">
                Showcase Your Property With 360° &amp; Private Deed Protection
              </h3>
              <p className="text-sm leading-relaxed text-[#64748B]">
                Complete seller KYC verification, publish high-clarity photography and 3D models, and
                review qualified buyer visits and offers in one place.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Button onClick={() => navigate("/dashboard/seller")}>
                  Open Seller Hub
                </Button>
                <Link
                  to="/how-it-works"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-navy hover:underline"
                >
                  Learn How Verification Works
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </SiteLayout>
  );
}
