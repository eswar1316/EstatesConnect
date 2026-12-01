import * as React from "react";

import {
  INITIAL_BUYER_PROFILE,
  INITIAL_BUYER_THREADS,
  INITIAL_KYC_STEPS,
  INITIAL_OFFERS,
  INITIAL_SELLER_MEDIA,
  INITIAL_SELLER_PROFILE,
  INITIAL_SELLER_THREADS,
  INITIAL_VISITS,
  MOCK_PROPERTIES,
} from "@/data/mockMarketplace";
import type {
  BuyerProfilePreferences,
  ConversationThread,
  PropertyListing,
  PropertyOffer,
  SellerKycStep,
  SellerMediaAsset,
  SellerProfileDetails,
  SiteVisitRequest,
} from "@/types/marketplace";

interface MarketplaceContextValue {
  properties: PropertyListing[];
  savedIds: string[];
  recentlyViewedIds: string[];
  buyerVisits: SiteVisitRequest[];
  buyerOffers: PropertyOffer[];
  buyerThreads: ConversationThread[];
  buyerProfile: BuyerProfilePreferences;
  sellerVisits: SiteVisitRequest[];
  sellerOffers: PropertyOffer[];
  sellerThreads: ConversationThread[];
  sellerMedia: SellerMediaAsset[];
  kycSteps: SellerKycStep[];
  sellerProfile: SellerProfileDetails;
  toggleSaveProperty: (id: string) => boolean;
  recordPropertyView: (id: string) => void;
  clearRecentlyViewed: () => void;
  submitVisitRequest: (
    visit: Omit<SiteVisitRequest, "id" | "status" | "buyerLabel">,
  ) => void;
  updateVisitStatus: (
    id: string,
    status: SiteVisitRequest["status"],
    scope: "buyer" | "seller",
  ) => void;
  submitOffer: (
    offer: Omit<PropertyOffer, "id" | "status" | "submittedAt" | "buyerLabel">,
  ) => void;
  updateOfferStatus: (
    id: string,
    status: PropertyOffer["status"],
    scope: "buyer" | "seller",
    counterAmount?: number,
  ) => void;
  sendMessageToSeller: (
    propertyId: string,
    propertyTitle: string,
    sellerName: string,
    text: string,
  ) => void;
  replyToThread: (threadId: string, text: string, scope: "buyer" | "seller") => void;
  addSellerProperty: (listing: PropertyListing) => void;
  addSellerMediaAsset: (asset: Omit<SellerMediaAsset, "id" | "uploadedAt" | "storageTier" | "status">) => void;
  submitKycDocumentMock: (stepId: string) => void;
  updateBuyerProfile: (next: BuyerProfilePreferences) => void;
  updateSellerProfile: (next: SellerProfileDetails) => void;
}

const MarketplaceContext = React.createContext<MarketplaceContextValue | null>(null);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = React.useState<PropertyListing[]>(MOCK_PROPERTIES);
  const [savedIds, setSavedIds] = React.useState<string[]>(["prop-1", "prop-5"]);
  const [recentlyViewedIds, setRecentlyViewedIds] = React.useState<string[]>([
    "prop-1",
    "prop-2",
    "prop-3",
  ]);
  const [buyerVisits, setBuyerVisits] = React.useState<SiteVisitRequest[]>(INITIAL_VISITS);
  const [sellerVisits, setSellerVisits] = React.useState<SiteVisitRequest[]>(INITIAL_VISITS);
  const [buyerOffers, setBuyerOffers] = React.useState<PropertyOffer[]>(INITIAL_OFFERS);
  const [sellerOffers, setSellerOffers] = React.useState<PropertyOffer[]>(INITIAL_OFFERS);
  const [buyerThreads, setBuyerThreads] =
    React.useState<ConversationThread[]>(INITIAL_BUYER_THREADS);
  const [sellerThreads, setSellerThreads] =
    React.useState<ConversationThread[]>(INITIAL_SELLER_THREADS);
  const [sellerMedia, setSellerMedia] =
    React.useState<SellerMediaAsset[]>(INITIAL_SELLER_MEDIA);
  const [kycSteps, setKycSteps] = React.useState<SellerKycStep[]>(INITIAL_KYC_STEPS);
  const [buyerProfile, setBuyerProfile] =
    React.useState<BuyerProfilePreferences>(INITIAL_BUYER_PROFILE);
  const [sellerProfile, setSellerProfile] =
    React.useState<SellerProfileDetails>(INITIAL_SELLER_PROFILE);

  const toggleSaveProperty = React.useCallback(
    (id: string) => {
      let nextSaved = false;
      setSavedIds((prev) => {
        if (prev.includes(id)) {
          nextSaved = false;
          return prev.filter((item) => item !== id);
        }
        nextSaved = true;
        return [id, ...prev];
      });
      return nextSaved;
    },
    [],
  );

  const recordPropertyView = React.useCallback((id: string) => {
    setRecentlyViewedIds((prev) => [id, ...prev.filter((item) => item !== id)].slice(0, 8));
  }, []);

  const clearRecentlyViewed = React.useCallback(() => {
    setRecentlyViewedIds([]);
  }, []);

  const submitVisitRequest = React.useCallback(
    (visit: Omit<SiteVisitRequest, "id" | "status" | "buyerLabel">) => {
      const created: SiteVisitRequest = {
        ...visit,
        id: `visit-${Date.now()}`,
        buyerLabel: "Buyer Preview #104",
        status: "Pending",
      };
      setBuyerVisits((prev) => [created, ...prev]);
      setSellerVisits((prev) => [created, ...prev]);
    },
    [],
  );

  const updateVisitStatus = React.useCallback(
    (id: string, status: SiteVisitRequest["status"], scope: "buyer" | "seller") => {
      const updater = (prev: SiteVisitRequest[]) =>
        prev.map((visit) => (visit.id === id ? { ...visit, status } : visit));
      if (scope === "buyer") {
        setBuyerVisits(updater);
        setSellerVisits(updater);
      } else {
        setSellerVisits(updater);
        setBuyerVisits(updater);
      }
    },
    [],
  );

  const submitOffer = React.useCallback(
    (offer: Omit<PropertyOffer, "id" | "status" | "submittedAt" | "buyerLabel">) => {
      const created: PropertyOffer = {
        ...offer,
        id: `offer-${Date.now()}`,
        buyerLabel: "Buyer Preview #104",
        submittedAt: "2026-12-02",
        status: "Pending",
      };
      setBuyerOffers((prev) => [created, ...prev]);
      setSellerOffers((prev) => [created, ...prev]);
    },
    [],
  );

  const updateOfferStatus = React.useCallback(
    (
      id: string,
      status: PropertyOffer["status"],
      _scope: "buyer" | "seller",
      counterAmount?: number,
    ) => {
      const updater = (prev: PropertyOffer[]) =>
        prev.map((offer) => {
          if (offer.id !== id) return offer;
          if (counterAmount !== undefined) {
            return { ...offer, status, counterAmount };
          }
          return { ...offer, status };
        });
      setBuyerOffers(updater);
      setSellerOffers(updater);
    },
    [],
  );

  const sendMessageToSeller = React.useCallback(
    (propertyId: string, propertyTitle: string, sellerName: string, text: string) => {
      const nowLabel = "Just now";
      setBuyerThreads((prev) => {
        const existing = prev.find((t) => t.propertyId === propertyId);
        if (existing) {
          return prev.map((t) =>
            t.id === existing.id
              ? {
                  ...t,
                  lastUpdated: nowLabel,
                  messages: [
                    ...t.messages,
                    { id: `msg-${Date.now()}`, sender: "me", text, timestamp: nowLabel },
                  ],
                }
              : t,
          );
        }
        return [
          {
            id: `thread-${Date.now()}`,
            propertyId,
            propertyTitle,
            counterpartName: sellerName,
            counterpartRole: "Verified Seller",
            lastUpdated: nowLabel,
            unreadCount: 0,
            messages: [{ id: `msg-${Date.now()}`, sender: "me", text, timestamp: nowLabel }],
          },
          ...prev,
        ];
      });
    },
    [],
  );

  const replyToThread = React.useCallback(
    (threadId: string, text: string, scope: "buyer" | "seller") => {
      const nowLabel = "Just now";
      const updater = (prev: ConversationThread[]): ConversationThread[] =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                unreadCount: 0,
                lastUpdated: nowLabel,
                messages: [
                  ...t.messages,
                  { id: `msg-${Date.now()}`, sender: "me" as const, text, timestamp: nowLabel },
                ],
              }
            : t,
        );
      if (scope === "buyer") {
        setBuyerThreads(updater);
      } else {
        setSellerThreads(updater);
      }
    },
    [],
  );

  const addSellerProperty = React.useCallback((listing: PropertyListing) => {
    setProperties((prev) => [listing, ...prev]);
  }, []);

  const addSellerMediaAsset = React.useCallback(
    (asset: Omit<SellerMediaAsset, "id" | "uploadedAt" | "storageTier" | "status">) => {
      setSellerMedia((prev) => [
        {
          ...asset,
          id: `asset-${Date.now()}`,
          storageTier: "Cloudinary CDN",
          status: "Ready",
          uploadedAt: "Just now",
        },
        ...prev,
      ]);
    },
    [],
  );

  const submitKycDocumentMock = React.useCallback((stepId: string) => {
    setKycSteps((prev) =>
      prev.map((step) =>
        step.id === stepId
          ? { ...step, status: "verified", updatedAt: "Just now (Mock Preview)" }
          : step,
      ),
    );
  }, []);

  const value = React.useMemo<MarketplaceContextValue>(
    () => ({
      properties,
      savedIds,
      recentlyViewedIds,
      buyerVisits,
      buyerOffers,
      buyerThreads,
      buyerProfile,
      sellerVisits,
      sellerOffers,
      sellerThreads,
      sellerMedia,
      kycSteps,
      sellerProfile,
      toggleSaveProperty,
      recordPropertyView,
      clearRecentlyViewed,
      submitVisitRequest,
      updateVisitStatus,
      submitOffer,
      updateOfferStatus,
      sendMessageToSeller,
      replyToThread,
      addSellerProperty,
      addSellerMediaAsset,
      submitKycDocumentMock,
      updateBuyerProfile: setBuyerProfile,
      updateSellerProfile: setSellerProfile,
    }),
    [
      properties,
      savedIds,
      recentlyViewedIds,
      buyerVisits,
      buyerOffers,
      buyerThreads,
      buyerProfile,
      sellerVisits,
      sellerOffers,
      sellerThreads,
      sellerMedia,
      kycSteps,
      sellerProfile,
      toggleSaveProperty,
      recordPropertyView,
      clearRecentlyViewed,
      submitVisitRequest,
      updateVisitStatus,
      submitOffer,
      updateOfferStatus,
      sendMessageToSeller,
      replyToThread,
      addSellerProperty,
      addSellerMediaAsset,
      submitKycDocumentMock,
    ],
  );

  return (
    <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>
  );
}

export function useMarketplace(): MarketplaceContextValue {
  const ctx = React.useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error("useMarketplace must be used within a MarketplaceProvider.");
  }
  return ctx;
}
