import * as React from "react";
import { PlusCircle } from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components";
import { useMarketplace } from "@/context/MarketplaceContext";
import type { PropertyCategory, PropertyListing } from "@/types/marketplace";

interface AddPropertyErrors {
  title?: string;
  price?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
  sqft?: string;
  description?: string;
}

const PROPERTY_TYPE_OPTIONS = [
  { value: "Villa", label: "Villa" },
  { value: "Penthouse", label: "Penthouse" },
  { value: "Townhouse", label: "Townhouse" },
  { value: "Condo", label: "Condo" },
] as const;

export function AddPropertyForm({ onCreated }: { onCreated: () => void }) {
  const { addSellerProperty, sellerProfile } = useMarketplace();
  const { pushToast } = useToast();

  const [title, setTitle] = React.useState("");
  const [propertyType, setPropertyType] = React.useState<PropertyCategory>("Villa");
  const [price, setPrice] = React.useState("");
  const [city, setCity] = React.useState("");
  const [state, setState] = React.useState("");
  const [neighborhood, setNeighborhood] = React.useState("");
  const [beds, setBeds] = React.useState("3");
  const [baths, setBaths] = React.useState("2.5");
  const [sqft, setSqft] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [has3DTour, setHas3DTour] = React.useState(true);
  const [has360Tour, setHas360Tour] = React.useState(true);
  const [errors, setErrors] = React.useState<AddPropertyErrors>({});

  const validate = (): AddPropertyErrors => {
    const next: AddPropertyErrors = {};
    if (title.trim().length < 5) next.title = "Enter a listing title (at least 5 characters).";
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice < 50000) {
      next.price = "Enter a valid asking price (minimum $50,000).";
    }
    if (!city.trim()) next.city = "City is required.";
    if (!state.trim()) next.state = "State / Region is required.";
    if (!neighborhood.trim()) next.neighborhood = "Neighborhood is required.";
    const numSqft = Number(sqft);
    if (!Number.isFinite(numSqft) || numSqft < 300) {
      next.sqft = "Enter square footage (minimum 300 sq ft).";
    }
    if (description.trim().length < 25) {
      next.description = "Provide at least 25 characters describing the property.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const priceValue = Number(price);
    const sqftValue = Number(sqft);
    const newId = `prop-${Date.now()}`;
    const defaultImg =
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80";

    const listing: PropertyListing = {
      id: newId,
      title: title.trim(),
      priceFormatted: `$${priceValue.toLocaleString()}`,
      priceValue,
      location: `${city.trim()}, ${state.trim()} • ${neighborhood.trim()}`,
      city: city.trim(),
      state: state.trim(),
      neighborhood: neighborhood.trim(),
      coordinates: [37.7749, -122.4194],
      imageUrl: defaultImg,
      imageAlt: `${title.trim()} exterior preview`,
      beds: Number(beds) || 3,
      baths: Number(baths) || 2,
      sqft: sqftValue,
      propertyType,
      isVerified: false,
      has3DTour,
      has360Tour,
      sellerName: sellerProfile.organizationName,
      sellerVerifiedKyc: true,
      sellerResponseSla: sellerProfile.responseSla,
      verificationStatus: "pending",
      headline: `${propertyType} listing submitted for Phase 2 visual preview.`,
      description: description.trim(),
      gallery: [{ url: defaultImg, alt: title.trim(), caption: "Primary Preview Photo" }],
      specifications: [
        { label: "Living Area", value: `${sqftValue.toLocaleString()} sq ft` },
        { label: "Bedrooms", value: String(beds) },
        { label: "Bathrooms", value: String(baths) },
        { label: "Property Type", value: propertyType },
      ],
      amenities: [
        {
          category: "Listing Highlights",
          items: ["Submitted via Seller Hub", "Awaiting Deed Review"],
        },
      ],
      legal: {
        titleStatus: "Pending Verification Review",
        ownershipType: "Fee Simple",
        zoningClass: "Residential",
        yearBuilt: 2024,
        disclosureStatus: "Submitted in Preview Mode",
        privateDeedVaultNote:
          "Deed files upload exclusively to Supabase Private Storage during KYC verification.",
      },
      hasVideoTour: false,
      videoTourTitle: "Video tour optional",
      videoDuration: "—",
      panoramas: [],
      model3DLabel: has3DTour ? "3D GLTF slot reserved" : "Not enabled",
      listingStatus: "pending_review",
      viewsCount: 0,
      enquiriesCount: 0,
      createdAtLabel: "Just added (Mock Preview)",
    };

    addSellerProperty(listing);
    pushToast({
      title: "Property Added to Preview Catalog",
      description: `"${listing.title}" is now visible in My Properties and Property Search.`,
      variant: "success",
    });
    onCreated();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create New Property Listing (Mock Preview)</CardTitle>
        <p className="text-xs text-[#64748B]">
          New listings enter Pending Review until deed and media assets are verified.
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Listing Title"
              placeholder="e.g. Laurel Canyon Modern Retreat"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              error={errors.title}
              required
            />
            <Select
              label="Property Type"
              options={PROPERTY_TYPE_OPTIONS}
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value as PropertyCategory)}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Asking Price (USD)"
              type="number"
              placeholder="2450000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              error={errors.price}
              required
            />
            <Input
              label="Square Footage"
              type="number"
              placeholder="3200"
              value={sqft}
              onChange={(e) => setSqft(e.target.value)}
              error={errors.sqft}
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                label="Beds"
                type="number"
                value={beds}
                onChange={(e) => setBeds(e.target.value)}
              />
              <Input
                label="Baths"
                type="number"
                step="0.5"
                value={baths}
                onChange={(e) => setBaths(e.target.value)}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="City"
              placeholder="Los Angeles"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              error={errors.city}
              required
            />
            <Input
              label="State"
              placeholder="CA"
              value={state}
              onChange={(e) => setState(e.target.value)}
              error={errors.state}
              required
            />
            <Input
              label="Neighborhood"
              placeholder="Laurel Canyon"
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              error={errors.neighborhood}
              required
            />
          </div>

          <Textarea
            label="Architectural Description"
            placeholder="Describe natural light, layout, upgrades, and neighborhood highlights..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            error={errors.description}
            required
          />

          <div className="flex flex-wrap gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={has3DTour}
                onChange={(e) => setHas3DTour(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-navy"
              />
              <span>Include 3D GLTF Twin Placeholder</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={has360Tour}
                onChange={(e) => setHas360Tour(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-navy"
              />
              <span>Include 360° Room Panorama Placeholder</span>
            </label>
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="gold">
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              <span>Publish Listing Preview</span>
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
