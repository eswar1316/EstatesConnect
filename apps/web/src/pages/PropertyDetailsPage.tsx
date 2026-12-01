import * as React from "react";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Box,
  Calendar,
  CheckCircle2,
  Compass,
  DollarSign,
  Expand,
  FileLock2,
  Film,
  Heart,
  Image as ImageIcon,
  MapPin,
  Maximize2,
  MessageSquare,
  Play,
  ShieldCheck,
} from "lucide-react";

import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ErrorState,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea,
  useToast,
  VerificationBadge,
} from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { webEnv } from "@/config/env";
import { useMarketplace } from "@/context/MarketplaceContext";
import { GeoapifyLeafletMap } from "@/features/maps/GeoapifyLeafletMap";
import { Panorama360Viewer } from "@/features/viewer3d/Panorama360Viewer";
import { Property3DViewer } from "@/features/viewer3d/Property3DViewer";
import { useRouter } from "@/router/RouterContext";
import { cn } from "@/lib/utils";

type MediaTab = "gallery" | "360" | "3d" | "video";

export function PropertyDetailsPage({ propertyId }: { propertyId: string }) {
  const { navigate } = useRouter();
  const {
    properties,
    savedIds,
    toggleSaveProperty,
    recordPropertyView,
    submitVisitRequest,
    submitOffer,
    sendMessageToSeller,
  } = useMarketplace();
  const { pushToast } = useToast();

  const property = properties.find((item) => item.id === propertyId);

  const [isLoading, setIsLoading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState<MediaTab>("gallery");
  const [activePhotoIndex, setActivePhotoIndex] = React.useState(0);
  const [activeRoomId, setActiveRoomId] = React.useState<string>("");
  const [videoPlaying, setVideoPlaying] = React.useState(false);
  const [lightboxOpen, setLightboxOpen] = React.useState(false);

  // Action modals
  const [contactOpen, setContactOpen] = React.useState(false);
  const [visitOpen, setVisitOpen] = React.useState(false);
  const [offerOpen, setOfferOpen] = React.useState(false);

  // Contact form
  const [contactMsg, setContactMsg] = React.useState("");
  const [contactError, setContactError] = React.useState<string | undefined>(undefined);

  // Visit form
  const [visitDate, setVisitDate] = React.useState("2026-12-12");
  const [visitSlot, setVisitSlot] = React.useState("10:30 AM");
  const [visitType, setVisitType] = React.useState<"In-Person" | "Live Virtual 3D">("In-Person");
  const [visitNotes, setVisitNotes] = React.useState("");
  const [visitError, setVisitError] = React.useState<string | undefined>(undefined);

  // Offer form
  const [offerAmount, setOfferAmount] = React.useState("");
  const [earnestDeposit, setEarnestDeposit] = React.useState("100000");
  const [financingType, setFinancingType] = React.useState<
    "Cash" | "Conventional Mortgage" | "Pre-Approved Jumbo"
  >("Pre-Approved Jumbo");
  const [closingWindow, setClosingWindow] = React.useState("30 Days");
  const [offerNotes, setOfferNotes] = React.useState("");
  const [offerErrors, setOfferErrors] = React.useState<{
    offerAmount?: string;
    earnestDeposit?: string;
  }>({});

  React.useEffect(() => {
    if (property) {
      recordPropertyView(property.id);
      setActivePhotoIndex(0);
      setActiveRoomId(property.panoramas[0]?.id ?? "");
      setOfferAmount(String(Math.round(property.priceValue * 0.97)));
    }
  }, [property, recordPropertyView]);

  if (!property) {
    return (
      <SiteLayout>
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <ErrorState
            title="Property Listing Not Found"
            description={`No property matching ID "${propertyId}" was found in the mock catalog.`}
            action={<Button onClick={() => navigate("/search")}>Back to Property Search</Button>}
          />
        </div>
      </SiteLayout>
    );
  }

  const isSaved = savedIds.includes(property.id);
  const activePhoto = property.gallery[activePhotoIndex] ?? property.gallery[0];
  const activePanorama =
    property.panoramas.find((p) => p.id === activeRoomId) ?? property.panoramas[0];
  const hasGeoapifyKey =
    Boolean(webEnv.geoapifyApiKey) && !webEnv.geoapifyApiKey.includes("your-");

  const handleToggleSave = () => {
    const saved = toggleSaveProperty(property.id);
    pushToast({
      title: saved ? "Saved to Favourites" : "Removed from Favourites",
      variant: saved ? "success" : "default",
    });
  };

  const handleContactSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (contactMsg.trim().length < 10) {
      setContactError("Please enter a message of at least 10 characters.");
      return;
    }
    setContactError(undefined);
    sendMessageToSeller(property.id, property.title, property.sellerName ?? "Verified Seller", contactMsg.trim());
    setContactMsg("");
    setContactOpen(false);
    pushToast({
      title: "Message Sent (Mock Preview)",
      description: "Added to your Buyer Dashboard message threads.",
      variant: "success",
    });
  };

  const handleVisitSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!visitDate) {
      setVisitError("Please select a preferred visit date.");
      return;
    }
    setVisitError(undefined);
    submitVisitRequest({
      propertyId: property.id,
      propertyTitle: property.title,
      propertyLocation: property.location,
      sellerName: property.sellerName ?? "Verified Seller",
      date: visitDate,
      timeSlot: visitSlot,
      visitType,
      notes: visitNotes.trim() || "Standard property walkthrough request.",
    });
    setVisitNotes("");
    setVisitOpen(false);
    pushToast({
      title: "Visit Request Scheduled",
      description: `${visitType} visit on ${visitDate} at ${visitSlot} added to Buyer Hub.`,
      variant: "success",
    });
  };

  const handleOfferSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericOffer = Number(offerAmount);
    const numericEarnest = Number(earnestDeposit);
    const errs: { offerAmount?: string; earnestDeposit?: string } = {};

    if (!Number.isFinite(numericOffer) || numericOffer <= 0) {
      errs.offerAmount = "Enter a valid positive offer amount.";
    }
    if (!Number.isFinite(numericEarnest) || numericEarnest < 5000) {
      errs.earnestDeposit = "Earnest deposit must be at least $5,000.";
    }

    setOfferErrors(errs);
    if (Object.keys(errs).length > 0) return;

    submitOffer({
      propertyId: property.id,
      propertyTitle: property.title,
      askingPrice: property.priceValue,
      offerAmount: numericOffer,
      earnestDeposit: numericEarnest,
      financingType,
      closingWindow,
      sellerName: property.sellerName ?? "Verified Seller",
      notes: offerNotes.trim() || "Structured offer submitted via Phase 2 preview.",
    });
    setOfferNotes("");
    setOfferOpen(false);
    pushToast({
      title: "Offer Submitted (Preview Mode)",
      description: "Tracked in your Buyer & Seller Offer dashboards.",
      variant: "success",
    });
  };

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Top Breadcrumb & Quick Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/search")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Property Search</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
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
            <Button variant="outline" size="sm" onClick={handleToggleSave}>
              <Heart
                className={cn(
                  "h-4 w-4",
                  isSaved ? "fill-[#DC2626] text-[#DC2626]" : "text-[#172033]",
                )}
                aria-hidden="true"
              />
              <span>{isSaved ? "Saved" : "Save Listing"}</span>
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-96 w-full rounded-2xl" />
            <div className="grid gap-6 lg:grid-cols-12">
              <Skeleton className="h-72 rounded-2xl lg:col-span-8" />
              <Skeleton className="h-72 rounded-2xl lg:col-span-4" />
            </div>
          </div>
        ) : (
          <>
            {/* Header & Verification Status */}
            <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end">
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <VerificationBadge type={property.verificationStatus} />
                  {property.sellerVerifiedKyc ? <VerificationBadge type="kyc" /> : null}
                  {property.has3DTour ? <VerificationBadge type="tour-3d" /> : null}
                  {property.has360Tour ? <VerificationBadge type="tour-360" /> : null}
                  <Badge variant="outline">Mock Listing</Badge>
                </div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#172033] sm:text-4xl">
                  {property.title}
                </h1>
                <p className="flex items-center gap-1.5 text-sm text-[#64748B]">
                  <MapPin className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  <span>{property.location}</span>
                  <span>•</span>
                  <span>{property.createdAtLabel}</span>
                </p>
              </div>

              <div className="space-y-1 lg:text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                  Asking Price
                </p>
                <p className="font-display text-3xl font-extrabold text-navy">
                  {property.priceFormatted}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#64748B] lg:justify-end">
                  <span className="inline-flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
                    {property.beds} Beds
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Bath className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
                    {property.baths} Baths
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Maximize2 className="h-3.5 w-3.5 text-navy" aria-hidden="true" />
                    {property.sqft.toLocaleString()} sq ft
                  </span>
                </div>
              </div>
            </div>

            {/* Immersive Media Showcase: Gallery / 360° / 3D / Video */}
            <Card className="overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                <div role="tablist" aria-label="Property media views" className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "gallery", label: "Photo Gallery", icon: ImageIcon },
                      { id: "360", label: "360° Tour Placeholder", icon: Compass },
                      { id: "3d", label: "3D Model Placeholder", icon: Box },
                      { id: "video", label: "Video Tour", icon: Film },
                    ] as const
                  ).map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={cn(
                          "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors",
                          activeTab === tab.id
                            ? "bg-navy text-white shadow-ec-xs"
                            : "bg-white text-[#64748B] hover:bg-slate-100 hover:text-[#172033]",
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {activeTab === "gallery" && activePhoto ? (
                  <Button variant="outline" size="sm" onClick={() => setLightboxOpen(true)}>
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Expand Photo</span>
                  </Button>
                ) : null}
              </div>

              <div className="p-4 sm:p-5">
                {activeTab === "gallery" && activePhoto ? (
                  <div className="space-y-4">
                    <div className="relative aspect-[16/9] max-h-[480px] w-full overflow-hidden rounded-xl bg-slate-100">
                      <img
                        src={activePhoto.url}
                        alt={activePhoto.alt}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute bottom-3 left-3 rounded-lg bg-navy/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
                        {activePhoto.caption}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {property.gallery.map((img, idx) => (
                        <button
                          key={img.url + idx}
                          type="button"
                          onClick={() => setActivePhotoIndex(idx)}
                          className={cn(
                            "group relative aspect-[16/10] overflow-hidden rounded-lg border-2 transition-all",
                            idx === activePhotoIndex
                              ? "border-navy ring-2 ring-gold/60"
                              : "border-transparent opacity-75 hover:opacity-100",
                          )}
                        >
                          <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                ) : null}

                {activeTab === "360" ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#172033]">
                          360° Equirectangular Room Tour Placeholder
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          Phase 3 binds live Cloudinary equirectangular assets into Pannellum.
                        </p>
                      </div>
                      <VerificationBadge type="tour-360" label="Pannellum Shell Ready" />
                    </div>

                    <Panorama360Viewer className="h-72 w-full rounded-xl border border-slate-800 bg-slate-900" />

                    {property.panoramas.length > 0 ? (
                      <div className="grid gap-3 sm:grid-cols-3">
                        {property.panoramas.map((room) => (
                          <button
                            key={room.id}
                            type="button"
                            onClick={() => setActiveRoomId(room.id)}
                            className={cn(
                              "flex items-center gap-3 rounded-xl border p-2.5 text-left transition-colors",
                              activePanorama?.id === room.id
                                ? "border-navy bg-navy-50"
                                : "border-slate-200 hover:bg-slate-50",
                            )}
                          >
                            <img
                              src={room.previewImageUrl}
                              alt={room.roomName}
                              className="h-12 w-16 rounded-lg object-cover"
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-[#172033]">
                                {room.roomName}
                              </p>
                              <p className="truncate text-[11px] text-[#64748B]">{room.caption}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-[#64748B]">
                        No 360° room panoramas have been uploaded for this listing yet.
                      </p>
                    )}
                  </div>
                ) : null}

                {activeTab === "3d" ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#172033]">
                          3D Architectural Walkthrough Placeholder
                        </h2>
                        <p className="text-xs text-[#64748B]">{property.model3DLabel}</p>
                      </div>
                      <VerificationBadge type="tour-3d" label="Three.js + GLTFLoader Shell" />
                    </div>

                    <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                      <Property3DViewer className="h-72 w-full bg-slate-950" />
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                        <div className="rounded-xl border border-white/15 bg-navy/80 px-4 py-3 text-white backdrop-blur-sm">
                          <p className="font-display text-sm font-bold">
                            3D Structural Model Viewport (Phase 3 GLTF Binding)
                          </p>
                          <p className="mt-1 text-xs text-slate-300">
                            Three.js canvas initialized for {property.title}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === "video" ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-bold text-[#172033]">
                          {property.videoTourTitle}
                        </h2>
                        <p className="text-xs text-[#64748B]">
                          Duration: {property.videoDuration} • Cloudinary HD Stream Placeholder
                        </p>
                      </div>
                      <Badge variant={property.hasVideoTour ? "success" : "outline"}>
                        {property.hasVideoTour ? "Video Ready" : "Upload Pending"}
                      </Badge>
                    </div>

                    <div className="relative flex aspect-[16/9] max-h-[400px] w-full items-center justify-center overflow-hidden rounded-xl bg-slate-900">
                      <img
                        src={property.imageUrl}
                        alt={property.title}
                        className={cn(
                          "h-full w-full object-cover transition-opacity",
                          videoPlaying ? "opacity-75" : "opacity-45",
                        )}
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-4 text-center text-white">
                        <Button
                          variant="gold"
                          size="lg"
                          onClick={() => {
                            setVideoPlaying((prev) => !prev);
                            pushToast({
                              title: videoPlaying ? "Video Preview Paused" : "Video Preview Playing",
                              description: "Simulated walkthrough playback for Phase 2 preview.",
                            });
                          }}
                        >
                          <Play className="h-4 w-4" aria-hidden="true" />
                          <span>{videoPlaying ? "Pause Walkthrough" : "Play Video Walkthrough"}</span>
                        </Button>
                        <p className="text-xs text-slate-200">
                          Chapters: Exterior Arrival • Living Pavilion • Kitchen • Primary Suite
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </Card>

            {/* Main Content + Sticky Seller / Action Rail */}
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-8">
                {/* Overview */}
                <Card>
                  <CardHeader>
                    <CardTitle>Property Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="font-medium text-[#172033]">{property.headline}</p>
                    <p className="text-sm leading-relaxed text-[#64748B]">{property.description}</p>
                  </CardContent>
                </Card>

                {/* Specifications */}
                <Card>
                  <CardHeader>
                    <CardTitle>Specifications</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="grid gap-4 sm:grid-cols-2 md:grid-cols-4">
                      {property.specifications.map((spec) => (
                        <div
                          key={spec.label}
                          className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                        >
                          <dt className="text-xs font-medium text-[#64748B]">{spec.label}</dt>
                          <dd className="mt-1 font-display text-sm font-bold text-[#172033]">
                            {spec.value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>

                {/* Amenities */}
                <Card>
                  <CardHeader>
                    <CardTitle>Amenities &amp; Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3">
                      {property.amenities.map((group) => (
                        <div key={group.category} className="space-y-2.5">
                          <h3 className="text-xs font-bold uppercase tracking-wider text-navy">
                            {group.category}
                          </h3>
                          <ul className="space-y-2 text-sm text-[#64748B]">
                            {group.items.map((amenity) => (
                              <li key={amenity} className="flex items-start gap-2">
                                <CheckCircle2
                                  className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                                  aria-hidden="true"
                                />
                                <span>{amenity}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Verification Status & Legal Information */}
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle>Verification Status &amp; Legal Information</CardTitle>
                      <VerificationBadge type={property.verificationStatus} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-5">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-xs font-medium text-[#64748B]">Title Deed Status</p>
                        <p className="mt-1 text-sm font-bold text-[#172033]">
                          {property.legal.titleStatus}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-xs font-medium text-[#64748B]">Ownership &amp; Zoning</p>
                        <p className="mt-1 text-sm font-bold text-[#172033]">
                          {property.legal.ownershipType} • {property.legal.zoningClass}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-xs font-medium text-[#64748B]">Disclosures</p>
                        <p className="mt-1 text-sm font-bold text-[#172033]">
                          {property.legal.disclosureStatus}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-4">
                        <p className="text-xs font-medium text-[#64748B]">Year Built</p>
                        <p className="mt-1 text-sm font-bold text-[#172033]">
                          {property.legal.yearBuilt}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl border border-navy/20 bg-navy-50/70 p-4 text-xs leading-relaxed text-[#172033]">
                      <FileLock2 className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
                      <p>{property.legal.privateDeedVaultNote}</p>
                    </div>
                  </CardContent>
                </Card>

                {/* Map */}
                <Card>
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle>Neighborhood &amp; Location Map</CardTitle>
                      <span className="text-xs font-medium text-[#64748B]">
                        {property.coordinates[0].toFixed(4)}, {property.coordinates[1].toFixed(4)}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <GeoapifyLeafletMap
                      center={property.coordinates}
                      zoom={13}
                      className="h-72 w-full rounded-xl border border-slate-200 bg-slate-100"
                    />
                    <p className="text-xs text-[#64748B]">
                      {hasGeoapifyKey
                        ? `Centered on ${property.neighborhood}, ${property.city}.`
                        : "Geoapify tile API key not configured in local environment — displaying Leaflet map shell for visual development."}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Action Sidebar */}
              <div className="lg:col-span-4">
                <div className="sticky top-24 space-y-5">
                  <Card className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B]">
                            Listed By
                          </p>
                          <p className="font-display text-lg font-bold text-[#172033]">
                            {property.sellerName ?? "Verified Seller"}
                          </p>
                          <p className="text-xs text-[#64748B]">{property.sellerResponseSla}</p>
                        </div>
                        {property.sellerVerifiedKyc ? (
                          <ShieldCheck className="h-6 w-6 shrink-0 text-gold-dark" aria-hidden="true" />
                        ) : null}
                      </div>

                      <div className="space-y-2.5 pt-2">
                        <Button className="w-full" size="lg" onClick={() => setOfferOpen(true)}>
                          <DollarSign className="h-4 w-4" aria-hidden="true" />
                          <span>Make an Offer</span>
                        </Button>
                        <Button
                          variant="gold"
                          className="w-full"
                          size="lg"
                          onClick={() => setVisitOpen(true)}
                        >
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          <span>Request Site Visit</span>
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={() => setContactOpen(true)}
                        >
                          <MessageSquare className="h-4 w-4" aria-hidden="true" />
                          <span>Contact Seller</span>
                        </Button>
                      </div>

                      <p className="border-t border-slate-100 pt-3 text-[11px] leading-relaxed text-[#64748B]">
                        Phase 2 preview actions update in-session mock state visible inside your Buyer
                        and Seller dashboards.
                      </p>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Lightbox Modal */}
      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={activePhoto?.caption ?? property.title}
        size="lg"
      >
        {activePhoto ? (
          <img
            src={activePhoto.url}
            alt={activePhoto.alt}
            className="max-h-[60vh] w-full rounded-xl object-cover"
          />
        ) : null}
      </Modal>

      {/* Contact Seller Modal */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title={`Contact ${property.sellerName ?? "Seller"}`}
        description={`Send an enquiry regarding ${property.title}.`}
      >
        <form onSubmit={handleContactSubmit} className="space-y-4">
          <Textarea
            label="Your Message"
            placeholder="Ask about inspection reports, HOA rules, or property inclusions..."
            value={contactMsg}
            onChange={(e) => setContactMsg(e.target.value)}
            error={contactError}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setContactOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Send Message</Button>
          </div>
        </form>
      </Modal>

      {/* Request Visit Modal */}
      <Modal
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        title="Request Site Visit"
        description={`Schedule an in-person or live 3D virtual tour for ${property.title}.`}
      >
        <form onSubmit={handleVisitSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Preferred Date"
              type="date"
              value={visitDate}
              onChange={(e) => setVisitDate(e.target.value)}
              error={visitError}
              required
            />
            <Select
              label="Time Slot"
              value={visitSlot}
              onChange={(e) => setVisitSlot(e.target.value)}
              options={[
                { value: "10:30 AM", label: "10:30 AM" },
                { value: "01:00 PM", label: "01:00 PM" },
                { value: "03:30 PM", label: "03:30 PM" },
                { value: "05:00 PM", label: "05:00 PM" },
              ]}
            />
          </div>
          <Select
            label="Tour Format"
            value={visitType}
            onChange={(e) => setVisitType(e.target.value as "In-Person" | "Live Virtual 3D")}
            options={[
              { value: "In-Person", label: "In-Person Guided Visit" },
              { value: "Live Virtual 3D", label: "Live Virtual 3D Walkthrough" },
            ]}
          />
          <Textarea
            label="Notes for Seller (Optional)"
            placeholder="Any specific rooms or disclosures you would like to review..."
            value={visitNotes}
            onChange={(e) => setVisitNotes(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setVisitOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              Confirm Visit Request
            </Button>
          </div>
        </form>
      </Modal>

      {/* Make Offer Modal */}
      <Modal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title="Submit Structured Offer"
        description={`Asking price: ${property.priceFormatted}. Non-binding Phase 2 preview record.`}
      >
        <form onSubmit={handleOfferSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Offer Amount (USD)"
              type="number"
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              error={offerErrors.offerAmount}
              required
            />
            <Input
              label="Earnest Deposit (USD)"
              type="number"
              value={earnestDeposit}
              onChange={(e) => setEarnestDeposit(e.target.value)}
              error={offerErrors.earnestDeposit}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Financing Type"
              value={financingType}
              onChange={(e) =>
                setFinancingType(
                  e.target.value as "Cash" | "Conventional Mortgage" | "Pre-Approved Jumbo",
                )
              }
              options={[
                { value: "Pre-Approved Jumbo", label: "Pre-Approved Jumbo" },
                { value: "Conventional Mortgage", label: "Conventional Mortgage" },
                { value: "Cash", label: "All Cash" },
              ]}
            />
            <Select
              label="Target Closing Window"
              value={closingWindow}
              onChange={(e) => setClosingWindow(e.target.value)}
              options={[
                { value: "21 Days", label: "21 Days" },
                { value: "30 Days", label: "30 Days" },
                { value: "45 Days", label: "45 Days" },
                { value: "60 Days", label: "60 Days" },
              ]}
            />
          </div>
          <Textarea
            label="Offer Conditions & Notes"
            placeholder="Inspection timeline, appraisal terms, or seller credits..."
            value={offerNotes}
            onChange={(e) => setOfferNotes(e.target.value)}
            rows={3}
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOfferOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Submit Offer Preview</Button>
          </div>
        </form>
      </Modal>
    </SiteLayout>
  );
}
