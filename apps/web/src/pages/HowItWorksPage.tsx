import * as React from "react";
import {
  Box,
  CalendarCheck2,
  FileCheck2,
  Handshake,
  Search,
  ShieldCheck,
  UploadCloud,
} from "lucide-react";

import { Badge, Button, Card, CardContent } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { useRouter } from "@/router/RouterContext";
import { cn } from "@/lib/utils";

const BUYER_STEPS = [
  {
    step: "01",
    icon: Search,
    title: "Search Verified Listings",
    description:
      "Filter by neighborhood, bedrooms, price range, verification status, and available 3D/360° tours.",
  },
  {
    step: "02",
    icon: Box,
    title: "Walk Through in 3D & 360°",
    description:
      "Inspect room proportions, lighting, and floorflow remotely via WebGL 3D models and equirectangular panoramas.",
  },
  {
    step: "03",
    icon: CalendarCheck2,
    title: "Message & Book a Site Visit",
    description:
      "Contact KYC-verified sellers directly and request either an in-person or live guided virtual visit.",
  },
  {
    step: "04",
    icon: Handshake,
    title: "Submit Structured Offers",
    description:
      "Propose transparent terms including financing type, earnest deposit, and closing timeline from your Buyer Hub.",
  },
];

const SELLER_STEPS = [
  {
    step: "01",
    icon: ShieldCheck,
    title: "Complete Clerk & KYC Verification",
    description:
      "Authenticate with Clerk and upload ownership deeds into encrypted private storage to earn the Verified Seller badge.",
  },
  {
    step: "02",
    icon: UploadCloud,
    title: "Publish Media, 3D & 360° Assets",
    description:
      "Upload photography, equirectangular panoramas, video reels, and GLTF models optimized for fast web & mobile delivery.",
  },
  {
    step: "03",
    icon: FileCheck2,
    title: "Respond to Qualified Enquiries",
    description:
      "Review incoming buyer questions, confirm visit windows, and maintain clear communication from the Seller Hub.",
  },
  {
    step: "04",
    icon: Handshake,
    title: "Review, Counter, or Accept Offers",
    description:
      "Compare offer terms side by side and manage negotiations transparently until closing.",
  },
];

export function HowItWorksPage() {
  const { navigate } = useRouter();
  const [roleTab, setRoleTab] = React.useState<"buyer" | "seller">("buyer");
  const steps = roleTab === "buyer" ? BUYER_STEPS : SELLER_STEPS;

  return (
    <SiteLayout>
      <section className="bg-navy py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Badge variant="gold" className="border-gold/40 bg-navy-secondary text-gold">
              How EstatesConnect Works
            </Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              From First 360° Tour to Verified Closing
            </h1>
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              Switch between Buyer and Seller workflows to see how verification, spatial media, and
              direct communication work together.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Workflow perspective"
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-ec-xs"
          >
            {(
              [
                { id: "buyer", label: "For Property Buyers" },
                { id: "seller", label: "For Verified Sellers" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={roleTab === tab.id}
                onClick={() => setRoleTab(tab.id)}
                className={cn(
                  "rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
                  roleTab === tab.id
                    ? "bg-navy text-white shadow-ec-xs"
                    : "text-[#64748B] hover:text-[#172033]",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Button
            variant="gold"
            onClick={() =>
              navigate(roleTab === "buyer" ? "/search" : "/dashboard/seller")
            }
          >
            {roleTab === "buyer" ? "Explore Verified Homes" : "Preview Seller Hub"}
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <Card key={item.step} className="p-6">
                <CardContent className="space-y-4 p-0">
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="font-display text-xl font-extrabold text-gold">
                      {item.step}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-[#172033]">
                    {item.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#64748B]">
                    {item.description}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card className="p-8">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-[#172033]">
                Storage &amp; Verification Separation
              </h3>
              <p className="text-sm leading-relaxed text-[#64748B]">
                Public property media (photos, 3D GLTF models, 360° panoramas) is served over CDN
                while sensitive title deeds and KYC identity records stay isolated in private
                authenticated storage—never exposed in public API responses.
              </p>
            </div>
            <div className="flex flex-wrap justify-start gap-3 md:justify-end">
              <Button variant="outline" onClick={() => navigate("/privacy")}>
                Read Privacy Policy
              </Button>
              <Button onClick={() => navigate("/sign-up")}>Create Clerk Account</Button>
            </div>
          </div>
        </Card>
      </section>
    </SiteLayout>
  );
}
