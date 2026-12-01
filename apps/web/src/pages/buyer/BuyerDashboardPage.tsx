import * as React from "react";
import {
  Calendar,
  Clock,
  DollarSign,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Search,
  User,
} from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  DataTable,
  EmptyState,
  Input,
  PropertyCard,
  StatCard,
  StatCardSkeleton,
  useToast,
  type DataTableColumn,
  type SidebarItem,
} from "@/components";
import { MessagesInbox } from "@/components/dashboard/MessagesInbox";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useMarketplace } from "@/context/MarketplaceContext";
import { useRouter } from "@/router/RouterContext";
import type { PropertyOffer, SiteVisitRequest } from "@/types/marketplace";

export type BuyerSection =
  | "overview"
  | "favourites"
  | "recently-viewed"
  | "messages"
  | "visits"
  | "offers"
  | "profile";

const VALID_SECTIONS: readonly BuyerSection[] = [
  "overview",
  "favourites",
  "recently-viewed",
  "messages",
  "visits",
  "offers",
  "profile",
];

const BUYER_SECTION_TITLES: Record<BuyerSection, string> = {
  overview: "Overview",
  favourites: "Favourites",
  "recently-viewed": "Recently Viewed",
  messages: "Messages",
  visits: "Site Visits",
  offers: "Offers",
  profile: "Profile",
};

function statusBadgeVariant(status: string): "success" | "gold" | "error" | "outline" {
  if (status === "Confirmed" || status === "Accepted") return "success";
  if (status === "Pending" || status === "Countered" || status === "Rescheduled") return "gold";
  if (status === "Cancelled" || status === "Declined" || status === "Withdrawn") return "error";
  return "outline";
}

export function BuyerDashboardPage({ sectionParam }: { sectionParam?: string }) {
  const { navigate } = useRouter();
  const {
    properties,
    savedIds,
    recentlyViewedIds,
    buyerVisits,
    buyerOffers,
    buyerThreads,
    buyerProfile,
    toggleSaveProperty,
    clearRecentlyViewed,
    updateVisitStatus,
    updateOfferStatus,
    replyToThread,
    updateBuyerProfile,
  } = useMarketplace();
  const { pushToast } = useToast();

  const activeSection: BuyerSection = VALID_SECTIONS.includes(sectionParam as BuyerSection)
    ? (sectionParam as BuyerSection)
    : "overview";

  const [isLoading, setIsLoading] = React.useState(false);
  const [profileForm, setProfileForm] = React.useState(buyerProfile);
  const [profileErrors, setProfileErrors] = React.useState<{
    displayName?: string;
    preferredMarkets?: string;
  }>({});

  React.useEffect(() => {
    setProfileForm(buyerProfile);
  }, [buyerProfile]);

  const favouriteProperties = properties.filter((p) => savedIds.includes(p.id));
  const recentProperties = recentlyViewedIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  const unreadCount = buyerThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  const sidebarItems: SidebarItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
      active: activeSection === "overview",
    },
    {
      id: "favourites",
      label: "Favourites",
      icon: <Heart className="h-4 w-4" />,
      badge: favouriteProperties.length,
      active: activeSection === "favourites",
    },
    {
      id: "recently-viewed",
      label: "Recently Viewed",
      icon: <Clock className="h-4 w-4" />,
      badge: recentProperties.length,
      active: activeSection === "recently-viewed",
    },
    {
      id: "messages",
      label: "Messages",
      icon: <MessageSquare className="h-4 w-4" />,
      ...(unreadCount > 0 ? { badge: unreadCount } : {}),
      active: activeSection === "messages",
    },
    {
      id: "visits",
      label: "Site Visits",
      icon: <Calendar className="h-4 w-4" />,
      badge: buyerVisits.length,
      active: activeSection === "visits",
    },
    {
      id: "offers",
      label: "Offers",
      icon: <DollarSign className="h-4 w-4" />,
      badge: buyerOffers.length,
      active: activeSection === "offers",
    },
    {
      id: "profile",
      label: "Profile",
      icon: <User className="h-4 w-4" />,
      active: activeSection === "profile",
    },
  ];

  const handleToggleSave = (id: string) => {
    const saved = toggleSaveProperty(id);
    pushToast({
      title: saved ? "Saved to Favourites" : "Removed from Favourites",
      variant: saved ? "success" : "default",
    });
  };

  const visitColumns: DataTableColumn<SiteVisitRequest>[] = [
    {
      key: "property",
      header: "Property",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/properties/${row.propertyId}`)}
          className="font-semibold text-navy hover:underline"
        >
          {row.propertyTitle}
        </button>
      ),
    },
    {
      key: "schedule",
      header: "Date & Time",
      render: (row) => (
        <span>
          {row.date} • {row.timeSlot}
        </span>
      ),
    },
    {
      key: "type",
      header: "Format",
      render: (row) => <Badge variant="secondary">{row.visitType}</Badge>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <Badge variant={statusBadgeVariant(row.status)}>{row.status}</Badge>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) =>
        row.status !== "Cancelled" ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              updateVisitStatus(row.id, "Cancelled", "buyer");
              pushToast({ title: "Site Visit Cancelled", variant: "warning" });
            }}
          >
            Cancel
          </Button>
        ) : (
          <span className="text-xs text-[#94A3B8]">Closed</span>
        ),
    },
  ];

  const offerColumns: DataTableColumn<PropertyOffer>[] = [
    {
      key: "property",
      header: "Property",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/properties/${row.propertyId}`)}
          className="font-semibold text-navy hover:underline"
        >
          {row.propertyTitle}
        </button>
      ),
    },
    {
      key: "offer",
      header: "Your Offer",
      render: (row) => (
        <span className="font-display font-bold">
          ${row.offerAmount.toLocaleString()}
        </span>
      ),
    },
    {
      key: "counter",
      header: "Seller Counter",
      render: (row) =>
        row.counterAmount ? (
          <span className="font-display font-semibold text-gold-dark">
            ${row.counterAmount.toLocaleString()}
          </span>
        ) : (
          <span className="text-[#94A3B8]">—</span>
        ),
    },
    {
      key: "financing",
      header: "Financing",
      render: (row) => <span className="text-xs text-[#64748B]">{row.financingType}</span>,
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <Badge variant={statusBadgeVariant(row.status)}>{row.status}</Badge>,
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (row) =>
        row.status === "Pending" || row.status === "Countered" ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              updateOfferStatus(row.id, "Withdrawn", "buyer");
              pushToast({ title: "Offer Withdrawn", variant: "warning" });
            }}
          >
            Withdraw
          </Button>
        ) : (
          <span className="text-xs text-[#94A3B8]">—</span>
        ),
    },
  ];

  const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: { displayName?: string; preferredMarkets?: string } = {};
    if (profileForm.displayName.trim().length < 2) {
      errs.displayName = "Display name is required.";
    }
    if (!profileForm.preferredMarkets.trim()) {
      errs.preferredMarkets = "Enter at least one preferred market.";
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    updateBuyerProfile(profileForm);
    pushToast({
      title: "Buyer Preferences Updated",
      description: "Saved in Phase 2 in-memory preview state.",
      variant: "success",
    });
  };

  return (
    <DashboardLayout
      portalLabel="Buyer Dashboard"
      portalSubtitle="Mock Buyer Preview"
      items={sidebarItems}
      activeId={activeSection}
      onSelect={(id) => navigate(id === "overview" ? "/dashboard/buyer" : `/dashboard/buyer/${id}`)}
      switchPortalHref="/dashboard/seller"
      switchPortalLabel="Switch to Seller Hub"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#172033]">
              {BUYER_SECTION_TITLES[activeSection]}
            </h1>
            <p className="text-sm text-[#64748B]">
              Manage saved homes, tour schedule, seller conversations, and submitted offers.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setIsLoading(true);
                window.setTimeout(() => setIsLoading(false), 500);
              }}
            >
              Preview Loading
            </Button>
            <Button variant="gold" size="sm" onClick={() => navigate("/search")}>
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Browse Homes</span>
            </Button>
          </div>
        </div>

        {activeSection === "overview" ? (
          <div className="space-y-6">
            {isLoading ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
                <StatCardSkeleton />
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Saved Homes"
                  value={String(favouriteProperties.length)}
                  helperText="In favourites"
                  icon={<Heart className="h-5 w-5" />}
                />
                <StatCard
                  label="Scheduled Visits"
                  value={String(buyerVisits.filter((v) => v.status !== "Cancelled").length)}
                  helperText="Upcoming tours"
                  icon={<Calendar className="h-5 w-5" />}
                />
                <StatCard
                  label="Active Offers"
                  value={String(buyerOffers.filter((o) => o.status !== "Withdrawn").length)}
                  delta="1 Countered"
                  trend="up"
                  icon={<DollarSign className="h-5 w-5" />}
                />
                <StatCard
                  label="Unread Messages"
                  value={String(unreadCount)}
                  helperText="Direct seller threads"
                  icon={<MessageSquare className="h-5 w-5" />}
                />
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Upcoming Site Visits</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/dashboard/buyer/visits")}
                  >
                    View all
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {buyerVisits.slice(0, 2).map((visit) => (
                    <div
                      key={visit.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#172033]">
                          {visit.propertyTitle}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          {visit.date} at {visit.timeSlot} • {visit.visitType}
                        </p>
                      </div>
                      <Badge variant={statusBadgeVariant(visit.status)}>{visit.status}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recent Offers</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate("/dashboard/buyer/offers")}
                  >
                    View all
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {buyerOffers.slice(0, 2).map((offer) => (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-bold text-[#172033]">
                          {offer.propertyTitle}
                        </p>
                        <p className="text-xs text-[#64748B]">
                          Offered ${offer.offerAmount.toLocaleString()} • {offer.financingType}
                        </p>
                      </div>
                      <Badge variant={statusBadgeVariant(offer.status)}>{offer.status}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        ) : null}

        {activeSection === "favourites" ? (
          favouriteProperties.length === 0 ? (
            <EmptyState
              icon={<Heart className="h-6 w-6" aria-hidden="true" />}
              title="No saved properties yet"
              description="Click the heart icon on any listing in Property Search to bookmark homes here."
              action={<Button onClick={() => navigate("/search")}>Explore Listings</Button>}
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {favouriteProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  isSaved
                  onToggleSave={handleToggleSave}
                  onSelect={(id) => navigate(`/properties/${id}`)}
                />
              ))}
            </div>
          )
        ) : null}

        {activeSection === "recently-viewed" ? (
          <div className="space-y-4">
            {recentProperties.length > 0 ? (
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={clearRecentlyViewed}>
                  Clear Viewing History
                </Button>
              </div>
            ) : null}
            {recentProperties.length === 0 ? (
              <EmptyState
                icon={<Clock className="h-6 w-6" aria-hidden="true" />}
                title="No recently viewed listings"
                description="Properties you inspect on the Property Details page appear here automatically."
                action={<Button onClick={() => navigate("/search")}>Browse Properties</Button>}
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {recentProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isSaved={savedIds.includes(property.id)}
                    onToggleSave={handleToggleSave}
                    onSelect={(id) => navigate(`/properties/${id}`)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : null}

        {activeSection === "messages" ? (
          <MessagesInbox
            threads={buyerThreads}
            onSendMessage={(id, text) => replyToThread(id, text, "buyer")}
            onSelectProperty={(id) => navigate(`/properties/${id}`)}
            emptyTitle="No seller conversations yet"
            emptyDescription="Use Contact Seller on any property details page to start a direct inquiry."
          />
        ) : null}

        {activeSection === "visits" ? (
          <DataTable
            columns={visitColumns}
            rows={buyerVisits}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No site visits scheduled"
            emptyDescription="Request an in-person or live 3D virtual tour from any Property Details page."
          />
        ) : null}

        {activeSection === "offers" ? (
          <DataTable
            columns={offerColumns}
            rows={buyerOffers}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No offers submitted"
            emptyDescription="Use Make an Offer on a Property Details page to submit a structured offer."
          />
        ) : null}

        {activeSection === "profile" ? (
          <Card>
            <CardHeader>
              <CardTitle>Buyer Profile &amp; Search Preferences</CardTitle>
              <p className="text-xs text-[#64748B]">
                Mock visual profile — Clerk manages real identity credentials and email addresses.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Display Name"
                    value={profileForm.displayName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, displayName: e.target.value }))
                    }
                    error={profileErrors.displayName}
                  />
                  <Input
                    label="Clerk Account Email (Masked)"
                    value={profileForm.contactEmailMasked}
                    disabled
                    helperText="Managed by Clerk Identity Provider"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Preferred Markets"
                    value={profileForm.preferredMarkets}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, preferredMarkets: e.target.value }))
                    }
                    error={profileErrors.preferredMarkets}
                  />
                  <Input
                    label="Target Budget"
                    value={profileForm.targetBudget}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, targetBudget: e.target.value }))
                    }
                  />
                </div>
                <Input
                  label="Preferred Property Types"
                  value={profileForm.preferredPropertyTypes}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, preferredPropertyTypes: e.target.value }))
                  }
                />

                <div className="flex flex-wrap gap-6 pt-2 text-sm">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={profileForm.emailAlerts}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, emailAlerts: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-navy"
                    />
                    <span>New verified listing alerts</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={profileForm.visitReminders}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, visitReminders: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-300 text-navy"
                    />
                    <span>Site visit reminders</span>
                  </label>
                </div>

                <div className="flex justify-end pt-2">
                  <Button type="submit">Save Preferences</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </div>
    </DashboardLayout>
  );
}
