import * as React from "react";
import {
  Building2,
  Calendar,
  DollarSign,
  Eye,
  FileCheck2,
  LayoutDashboard,
  MessageSquare,
  PlusCircle,
  ShieldCheck,
  UploadCloud,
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
  Input,
  Modal,
  Select,
  StatCard,
  StatCardSkeleton,
  Textarea,
  useToast,
  VerificationBadge,
  type DataTableColumn,
  type SidebarItem,
} from "@/components";
import { MessagesInbox } from "@/components/dashboard/MessagesInbox";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { useMarketplace } from "@/context/MarketplaceContext";
import { AddPropertyForm } from "@/pages/seller/AddPropertyForm";
import { useRouter } from "@/router/RouterContext";
import type {
  PropertyListing,
  PropertyOffer,
  SellerMediaAsset,
  SiteVisitRequest,
} from "@/types/marketplace";

export type SellerSection =
  | "overview"
  | "properties"
  | "add-property"
  | "media"
  | "kyc"
  | "enquiries"
  | "visits"
  | "offers"
  | "profile";

const VALID_SECTIONS: readonly SellerSection[] = [
  "overview",
  "properties",
  "add-property",
  "media",
  "kyc",
  "enquiries",
  "visits",
  "offers",
  "profile",
];

const SELLER_SECTION_TITLES: Record<SellerSection, string> = {
  overview: "Overview",
  properties: "My Properties",
  "add-property": "Add Property",
  media: "Media Uploads",
  kyc: "KYC Status",
  enquiries: "Enquiries",
  visits: "Visits",
  offers: "Offers",
  profile: "Profile",
};

function offerStatusVariant(status: string): "success" | "gold" | "error" | "outline" {
  if (status === "Accepted" || status === "Confirmed") return "success";
  if (status === "Pending" || status === "Countered" || status === "Rescheduled") return "gold";
  if (status === "Declined" || status === "Cancelled" || status === "Withdrawn") return "error";
  return "outline";
}

export function SellerDashboardPage({ sectionParam }: { sectionParam?: string }) {
  const { navigate } = useRouter();
  const {
    properties,
    sellerVisits,
    sellerOffers,
    sellerThreads,
    sellerMedia,
    kycSteps,
    sellerProfile,
    updateVisitStatus,
    updateOfferStatus,
    replyToThread,
    addSellerMediaAsset,
    submitKycDocumentMock,
    updateSellerProfile,
  } = useMarketplace();
  const { pushToast } = useToast();

  const activeSection: SellerSection = VALID_SECTIONS.includes(sectionParam as SellerSection)
    ? (sectionParam as SellerSection)
    : "overview";

  const [isLoading, setIsLoading] = React.useState(false);

  // Media upload state
  const [mediaPropertyId, setMediaPropertyId] = React.useState(properties[0]?.id ?? "");
  const [mediaType, setMediaType] =
    React.useState<SellerMediaAsset["assetType"]>("360° Panorama");
  const [mediaFileName, setMediaFileName] = React.useState("");
  const [mediaError, setMediaError] = React.useState<string | undefined>(undefined);

  // Counter offer modal
  const [counterOfferTarget, setCounterOfferTarget] = React.useState<PropertyOffer | null>(null);
  const [counterValue, setCounterValue] = React.useState("");
  const [counterError, setCounterError] = React.useState<string | undefined>(undefined);

  // Seller profile state
  const [profileForm, setProfileForm] = React.useState(sellerProfile);
  const [profileErrors, setProfileErrors] = React.useState<{
    displayName?: string;
    organizationName?: string;
  }>({});

  React.useEffect(() => {
    setProfileForm(sellerProfile);
  }, [sellerProfile]);

  const totalViews = properties.reduce((sum, p) => sum + p.viewsCount, 0);
  const unreadEnquiries = sellerThreads.reduce((sum, t) => sum + t.unreadCount, 0);

  const sidebarItems: SidebarItem[] = [
    {
      id: "overview",
      label: "Overview",
      icon: <LayoutDashboard className="h-4 w-4" />,
      active: activeSection === "overview",
    },
    {
      id: "properties",
      label: "My Properties",
      icon: <Building2 className="h-4 w-4" />,
      badge: properties.length,
      active: activeSection === "properties",
    },
    {
      id: "add-property",
      label: "Add Property",
      icon: <PlusCircle className="h-4 w-4" />,
      active: activeSection === "add-property",
    },
    {
      id: "media",
      label: "Media Uploads",
      icon: <UploadCloud className="h-4 w-4" />,
      badge: sellerMedia.length,
      active: activeSection === "media",
    },
    {
      id: "kyc",
      label: "KYC Status",
      icon: <FileCheck2 className="h-4 w-4" />,
      active: activeSection === "kyc",
    },
    {
      id: "enquiries",
      label: "Enquiries",
      icon: <MessageSquare className="h-4 w-4" />,
      ...(unreadEnquiries > 0 ? { badge: unreadEnquiries } : {}),
      active: activeSection === "enquiries",
    },
    {
      id: "visits",
      label: "Visits",
      icon: <Calendar className="h-4 w-4" />,
      badge: sellerVisits.length,
      active: activeSection === "visits",
    },
    {
      id: "offers",
      label: "Offers",
      icon: <DollarSign className="h-4 w-4" />,
      badge: sellerOffers.length,
      active: activeSection === "offers",
    },
    {
      id: "profile",
      label: "Profile",
      icon: <User className="h-4 w-4" />,
      active: activeSection === "profile",
    },
  ];

  const propertyColumns: DataTableColumn<PropertyListing>[] = [
    {
      key: "title",
      header: "Property",
      render: (row) => (
        <button
          type="button"
          onClick={() => navigate(`/properties/${row.id}`)}
          className="font-semibold text-navy hover:underline"
        >
          {row.title}
        </button>
      ),
    },
    {
      key: "price",
      header: "Price",
      render: (row) => <span className="font-display font-bold">{row.priceFormatted}</span>,
    },
    {
      key: "verification",
      header: "Verification",
      render: (row) => <VerificationBadge type={row.verificationStatus} />,
    },
    {
      key: "views",
      header: "Views",
      render: (row) => <span className="text-[#64748B]">{row.viewsCount.toLocaleString()}</span>,
    },
    {
      key: "actions",
      header: "Preview",
      align: "right",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => navigate(`/properties/${row.id}`)}>
          Inspect
        </Button>
      ),
    },
  ];

  const visitColumns: DataTableColumn<SiteVisitRequest>[] = [
    {
      key: "property",
      header: "Property",
      render: (row) => <span className="font-semibold text-navy">{row.propertyTitle}</span>,
    },
    {
      key: "buyer",
      header: "Buyer",
      render: (row) => <span className="text-xs text-[#64748B]">{row.buyerLabel}</span>,
    },
    {
      key: "schedule",
      header: "Requested Slot",
      render: (row) => (
        <span>
          {row.date} • {row.timeSlot}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <Badge variant={offerStatusVariant(row.status)}>{row.status}</Badge>,
    },
    {
      key: "actions",
      header: "Decision",
      align: "right",
      render: (row) => (
        <div className="flex justify-end gap-1.5">
          {row.status !== "Confirmed" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                updateVisitStatus(row.id, "Confirmed", "seller");
                pushToast({ title: "Site Visit Confirmed", variant: "success" });
              }}
            >
              Confirm
            </Button>
          ) : null}
          {row.status !== "Cancelled" ? (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                updateVisitStatus(row.id, "Cancelled", "seller");
                pushToast({ title: "Site Visit Declined", variant: "warning" });
              }}
            >
              Decline
            </Button>
          ) : null}
        </div>
      ),
    },
  ];

  const offerColumns: DataTableColumn<PropertyOffer>[] = [
    {
      key: "property",
      header: "Property",
      render: (row) => <span className="font-semibold text-navy">{row.propertyTitle}</span>,
    },
    {
      key: "buyer",
      header: "Buyer",
      render: (row) => <span className="text-xs text-[#64748B]">{row.buyerLabel}</span>,
    },
    {
      key: "amount",
      header: "Offer Amount",
      render: (row) => (
        <span className="font-display font-bold">${row.offerAmount.toLocaleString()}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row) => <Badge variant={offerStatusVariant(row.status)}>{row.status}</Badge>,
    },
    {
      key: "actions",
      header: "Response",
      align: "right",
      render: (row) =>
        row.status === "Pending" || row.status === "Countered" ? (
          <div className="flex justify-end gap-1.5">
            <Button
              size="sm"
              onClick={() => {
                updateOfferStatus(row.id, "Accepted", "seller");
                pushToast({ title: "Offer Accepted (Mock Preview)", variant: "success" });
              }}
            >
              Accept
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCounterOfferTarget(row);
                setCounterValue(String(row.askingPrice));
                setCounterError(undefined);
              }}
            >
              Counter
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                updateOfferStatus(row.id, "Declined", "seller");
                pushToast({ title: "Offer Declined", variant: "warning" });
              }}
            >
              Decline
            </Button>
          </div>
        ) : (
          <span className="text-xs text-[#94A3B8]">Resolved</span>
        ),
    },
  ];

  const handleUploadMedia = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mediaFileName.trim().length < 4) {
      setMediaError("Provide a valid asset filename (e.g. penthouse-tour.glb).");
      return;
    }
    const targetProp = properties.find((p) => p.id === mediaPropertyId) ?? properties[0];
    if (!targetProp) return;

    setMediaError(undefined);
    addSellerMediaAsset({
      propertyId: targetProp.id,
      propertyTitle: targetProp.title,
      assetType: mediaType,
      fileName: mediaFileName.trim(),
    });
    setMediaFileName("");
    pushToast({
      title: "Media Asset Queued (Cloudinary Preview)",
      description: "Added to your listing media queue.",
      variant: "success",
    });
  };

  const handleCounterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!counterOfferTarget) return;
    const numeric = Number(counterValue);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setCounterError("Enter a valid positive counter offer amount.");
      return;
    }
    updateOfferStatus(counterOfferTarget.id, "Countered", "seller", numeric);
    setCounterOfferTarget(null);
    pushToast({
      title: "Counter Offer Sent",
      description: `Countered at $${numeric.toLocaleString()} (Mock Preview).`,
      variant: "success",
    });
  };

  const handleSaveProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs: { displayName?: string; organizationName?: string } = {};
    if (profileForm.displayName.trim().length < 2) errs.displayName = "Display name is required.";
    if (profileForm.organizationName.trim().length < 2) {
      errs.organizationName = "Organization / Seller name is required.";
    }
    setProfileErrors(errs);
    if (Object.keys(errs).length > 0) return;

    updateSellerProfile(profileForm);
    pushToast({
      title: "Seller Profile Updated",
      description: "Saved in Phase 2 in-memory preview state.",
      variant: "success",
    });
  };

  return (
    <DashboardLayout
      portalLabel="Seller Dashboard"
      portalSubtitle={sellerProfile.organizationName}
      items={sidebarItems}
      activeId={activeSection}
      onSelect={(id) => navigate(id === "overview" ? "/dashboard/seller" : `/dashboard/seller/${id}`)}
      switchPortalHref="/dashboard/buyer"
      switchPortalLabel="Switch to Buyer Hub"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-[#172033]">
              {SELLER_SECTION_TITLES[activeSection]}
            </h1>
            <p className="text-sm text-[#64748B]">
              Manage verified property listings, 3D/360° media assets, KYC status, visits, and offers.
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
            <Button
              variant="gold"
              size="sm"
              onClick={() => navigate("/dashboard/seller/add-property")}
            >
              <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Property</span>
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
                  label="Active Listings"
                  value={String(properties.length)}
                  helperText="Mock portfolio"
                  icon={<Building2 className="h-5 w-5" />}
                />
                <StatCard
                  label="Total Listing Views"
                  value={totalViews.toLocaleString()}
                  delta="+14%"
                  trend="up"
                  icon={<Eye className="h-5 w-5" />}
                />
                <StatCard
                  label="Pending Enquiries"
                  value={String(sellerThreads.length)}
                  helperText="Buyer threads"
                  icon={<MessageSquare className="h-5 w-5" />}
                />
                <StatCard
                  label="Active Offers"
                  value={String(sellerOffers.length)}
                  helperText="Awaiting review"
                  icon={<DollarSign className="h-5 w-5" />}
                />
              </div>
            )}

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Listing Verification Snapshot</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate("/dashboard/seller/kyc")}
                >
                  KYC Vault
                </Button>
              </CardHeader>
              <CardContent>
                <DataTable
                  columns={propertyColumns}
                  rows={properties.slice(0, 4)}
                  rowKey={(r) => r.id}
                />
              </CardContent>
            </Card>
          </div>
        ) : null}

        {activeSection === "properties" ? (
          <DataTable
            columns={propertyColumns}
            rows={properties}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No listings published yet"
            emptyDescription="Create your first verified property listing using Add Property."
          />
        ) : null}

        {activeSection === "add-property" ? (
          <AddPropertyForm onCreated={() => navigate("/dashboard/seller/properties")} />
        ) : null}

        {activeSection === "media" ? (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload Public Property Media (Cloudinary CDN)</CardTitle>
                <p className="text-xs text-[#64748B]">
                  Add photos, equirectangular 360° panoramas, 3D GLTF models, or walkthrough videos.
                </p>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleUploadMedia} className="grid gap-4 sm:grid-cols-3">
                  <Select
                    label="Target Property"
                    value={mediaPropertyId}
                    onChange={(e) => setMediaPropertyId(e.target.value)}
                    options={properties.map((p) => ({ value: p.id, label: p.title }))}
                  />
                  <Select
                    label="Asset Type"
                    value={mediaType}
                    onChange={(e) =>
                      setMediaType(e.target.value as SellerMediaAsset["assetType"])
                    }
                    options={[
                      { value: "Photo Gallery", label: "Photo Gallery" },
                      { value: "360° Panorama", label: "360° Panorama" },
                      { value: "3D GLTF Model", label: "3D GLTF Model (.glb)" },
                      { value: "Video Walkthrough", label: "Video Walkthrough (.mp4)" },
                    ]}
                  />
                  <Input
                    label="Asset Filename (Preview)"
                    placeholder="e.g. living-room-360.jpg"
                    value={mediaFileName}
                    onChange={(e) => setMediaFileName(e.target.value)}
                    error={mediaError}
                  />
                  <div className="sm:col-span-3 flex justify-end">
                    <Button type="submit">
                      <UploadCloud className="h-4 w-4" aria-hidden="true" />
                      <span>Queue Media Asset</span>
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <DataTable
              columns={[
                {
                  key: "property",
                  header: "Listing",
                  render: (r) => <span className="font-semibold text-navy">{r.propertyTitle}</span>,
                },
                {
                  key: "type",
                  header: "Media Type",
                  render: (r) => <Badge variant="secondary">{r.assetType}</Badge>,
                },
                {
                  key: "file",
                  header: "Asset File",
                  render: (r) => <span className="font-mono text-xs">{r.fileName}</span>,
                },
                {
                  key: "status",
                  header: "Status",
                  render: (r) => (
                    <Badge variant={r.status === "Processing" ? "gold" : "success"}>
                      {r.status}
                    </Badge>
                  ),
                },
              ]}
              rows={sellerMedia}
              rowKey={(r) => r.id}
            />
          </div>
        ) : null}

        {activeSection === "kyc" ? (
          <div className="space-y-5">
            <Card className="border-navy/20 bg-navy-50/70 p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
                <div className="space-y-1 text-xs leading-relaxed text-[#172033]">
                  <p className="font-display text-sm font-bold text-navy">
                    Private Verification Boundary (Supabase Private Storage)
                  </p>
                  <p>
                    Identity documents and recorded property deeds are never exposed in public UI or
                    unauthenticated URLs. Only verification status and audit timestamps are shown here.
                  </p>
                </div>
              </div>
            </Card>

            <div className="space-y-4">
              {kycSteps.map((step) => (
                <Card key={step.id} className="p-5">
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold text-[#172033]">
                          {step.title}
                        </h2>
                        <VerificationBadge
                          type={step.status === "verified" ? "verified" : "pending"}
                          label={step.status === "verified" ? "Verified" : "Pending Upload"}
                        />
                      </div>
                      <p className="text-sm text-[#64748B]">{step.description}</p>
                      <p className="text-xs text-[#94A3B8]">
                        Storage: {step.storageBucket} • Updated {step.updatedAt}
                      </p>
                    </div>
                    {step.status !== "verified" ? (
                      <Button
                        variant="gold"
                        size="sm"
                        onClick={() => {
                          submitKycDocumentMock(step.id);
                          pushToast({
                            title: "KYC Step Marked Verified (Mock)",
                            description: "Live private bucket upload activates in backend integration.",
                            variant: "success",
                          });
                        }}
                      >
                        Upload Mock Document
                      </Button>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        ) : null}

        {activeSection === "enquiries" ? (
          <MessagesInbox
            threads={sellerThreads}
            onSendMessage={(id, text) => replyToThread(id, text, "seller")}
            onSelectProperty={(id) => navigate(`/properties/${id}`)}
            emptyTitle="No buyer enquiries yet"
            emptyDescription="Questions submitted via Contact Seller on your listings will appear here."
          />
        ) : null}

        {activeSection === "visits" ? (
          <DataTable
            columns={visitColumns}
            rows={sellerVisits}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No site visit requests"
            emptyDescription="Buyer requests for in-person or virtual 3D tours will appear here."
          />
        ) : null}

        {activeSection === "offers" ? (
          <DataTable
            columns={offerColumns}
            rows={sellerOffers}
            rowKey={(r) => r.id}
            isLoading={isLoading}
            emptyTitle="No offers received"
            emptyDescription="Structured offers from verified buyers will appear here."
          />
        ) : null}

        {activeSection === "profile" ? (
          <Card>
            <CardHeader>
              <CardTitle>Seller Organization &amp; Public Profile</CardTitle>
              <p className="text-xs text-[#64748B]">
                Mock visual profile — sensitive verification credentials remain private.
              </p>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Primary Contact Display Name"
                    value={profileForm.displayName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, displayName: e.target.value }))
                    }
                    error={profileErrors.displayName}
                  />
                  <Input
                    label="Organization / Seller Name"
                    value={profileForm.organizationName}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, organizationName: e.target.value }))
                    }
                    error={profileErrors.organizationName}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="Operating Markets"
                    value={profileForm.operatingMarkets}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, operatingMarkets: e.target.value }))
                    }
                  />
                  <Input
                    label="Response SLA"
                    value={profileForm.responseSla}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, responseSla: e.target.value }))
                    }
                  />
                </div>
                <Textarea
                  label="Public Seller Bio"
                  value={profileForm.publicBio}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, publicBio: e.target.value }))
                  }
                />
                <div className="flex justify-end">
                  <Button type="submit">Save Seller Profile</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Counter Offer Modal */}
      <Modal
        open={Boolean(counterOfferTarget)}
        onClose={() => setCounterOfferTarget(null)}
        title="Send Counter Offer"
        description={
          counterOfferTarget
            ? `Original buyer offer: $${counterOfferTarget.offerAmount.toLocaleString()} for ${counterOfferTarget.propertyTitle}`
            : undefined
        }
      >
        <form onSubmit={handleCounterSubmit} className="space-y-4">
          <Input
            label="Counter Offer Amount (USD)"
            type="number"
            value={counterValue}
            onChange={(e) => setCounterValue(e.target.value)}
            error={counterError}
            required
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setCounterOfferTarget(null)}
            >
              Cancel
            </Button>
            <Button type="submit">Send Counter Offer</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
