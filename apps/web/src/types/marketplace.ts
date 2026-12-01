import type { PropertyCardData } from "@/components";

export type PropertyCategory = "Villa" | "Penthouse" | "Townhouse" | "Condo";
export type ListingStatus = "published" | "pending_review" | "draft" | "paused";
export type VerificationStatus = "verified" | "pending" | "flagged";
export type KycStepStatus = "verified" | "pending" | "action_required";

export interface PropertySpecification {
  label: string;
  value: string;
}

export interface PropertyAmenityGroup {
  category: string;
  items: string[];
}

export interface PropertyLegalSummary {
  titleStatus: string;
  ownershipType: string;
  zoningClass: string;
  yearBuilt: number;
  disclosureStatus: string;
  privateDeedVaultNote: string;
}

export interface PropertyRoomPanorama {
  id: string;
  roomName: string;
  caption: string;
  previewImageUrl: string;
}

export interface PropertyListing extends PropertyCardData {
  priceValue: number;
  city: string;
  state: string;
  neighborhood: string;
  propertyType: PropertyCategory;
  coordinates: [number, number];
  headline: string;
  description: string;
  gallery: Array<{ url: string; alt: string; caption: string }>;
  specifications: PropertySpecification[];
  amenities: PropertyAmenityGroup[];
  legal: PropertyLegalSummary;
  verificationStatus: VerificationStatus;
  sellerVerifiedKyc: boolean;
  sellerResponseSla: string;
  hasVideoTour: boolean;
  videoTourTitle: string;
  videoDuration: string;
  panoramas: PropertyRoomPanorama[];
  model3DLabel: string;
  listingStatus: ListingStatus;
  viewsCount: number;
  enquiriesCount: number;
  createdAtLabel: string;
}

export interface SiteVisitRequest {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation: string;
  buyerLabel: string;
  sellerName: string;
  date: string;
  timeSlot: string;
  visitType: "In-Person" | "Live Virtual 3D";
  status: "Confirmed" | "Pending" | "Rescheduled" | "Cancelled";
  notes: string;
}

export interface PropertyOffer {
  id: string;
  propertyId: string;
  propertyTitle: string;
  askingPrice: number;
  offerAmount: number;
  earnestDeposit: number;
  financingType: "Cash" | "Conventional Mortgage" | "Pre-Approved Jumbo";
  closingWindow: string;
  buyerLabel: string;
  sellerName: string;
  submittedAt: string;
  status: "Pending" | "Countered" | "Accepted" | "Declined" | "Withdrawn";
  counterAmount?: number;
  notes: string;
}

export interface ConversationThread {
  id: string;
  propertyId: string;
  propertyTitle: string;
  counterpartName: string;
  counterpartRole: "Verified Seller" | "Interested Buyer";
  lastUpdated: string;
  unreadCount: number;
  messages: Array<{
    id: string;
    sender: "me" | "them";
    text: string;
    timestamp: string;
  }>;
}

export interface SellerMediaAsset {
  id: string;
  propertyId: string;
  propertyTitle: string;
  assetType: "Photo Gallery" | "360° Panorama" | "3D GLTF Model" | "Video Walkthrough";
  fileName: string;
  storageTier: "Cloudinary CDN";
  status: "Published" | "Processing" | "Ready";
  uploadedAt: string;
}

export interface SellerKycStep {
  id: string;
  title: string;
  description: string;
  storageBucket: "Supabase Private Storage";
  status: KycStepStatus;
  updatedAt: string;
}

export interface BuyerProfilePreferences {
  displayName: string;
  contactEmailMasked: string;
  preferredMarkets: string;
  targetBudget: string;
  preferredPropertyTypes: string;
  emailAlerts: boolean;
  visitReminders: boolean;
}

export interface SellerProfileDetails {
  displayName: string;
  organizationName: string;
  contactEmailMasked: string;
  operatingMarkets: string;
  responseSla: string;
  publicBio: string;
  instantTourBooking: boolean;
}
