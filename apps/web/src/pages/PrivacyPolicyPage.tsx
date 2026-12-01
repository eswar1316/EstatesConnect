import { Lock, ShieldCheck } from "lucide-react";

import { Badge, Card, CardContent } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";

const SECTIONS = [
  {
    title: "1. Identity & Session Information",
    body: "Authentication, session tokens, and multi-factor verification are managed by Clerk. EstatesConnect stores only your application role (buyer, seller, or privileged admin) and non-sensitive business profile metadata in PostgreSQL.",
  },
  {
    title: "2. Private Verification Documents",
    body: "Ownership deeds, seller KYC proofs, and corporate authorizations are stored strictly in private storage buckets (Supabase Private Storage). These files are never exposed via public endpoints or unauthenticated URLs.",
  },
  {
    title: "3. Public Property Media & Telemetry",
    body: "Approved listing photography, 3D GLTF architectural twins, and 360° room panoramas are served over CDN for fast marketplace browsing. Browser local storage is never used as a primary database for property or identity records.",
  },
  {
    title: "4. Communication & Enquiry Records",
    body: "Messages, visit requests, and structured offer terms submitted on EstatesConnect are visible only to the participating buyer and verified seller parties.",
  },
  {
    title: "5. Your Privacy Controls",
    body: "You may update your public profile preferences, notification choices, or request account deletion through your Clerk-managed account settings and EstatesConnect support channels.",
  },
];

export function PrivacyPolicyPage() {
  return (
    <SiteLayout>
      <section className="bg-navy py-12 text-white sm:py-14">
        <div className="mx-auto max-w-4xl space-y-3 px-4 sm:px-6 lg:px-8">
          <Badge variant="gold" className="border-gold/40 bg-navy-secondary text-gold">
            Trust &amp; Legal
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-300">
            Last updated: December 2026 • EstatesConnect Marketplace Privacy Standard
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Card className="border-navy/20 bg-navy-50/60 p-5">
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0 text-navy" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-[#172033]">
              <strong>Zero Private Data Exposure:</strong> Phase 2 uses clearly identified mock
              visual development data only. Sensitive KYC documents and title deeds remain isolated
              in private authenticated storage in live deployments.
            </p>
          </div>
        </Card>

        <Card>
          <CardContent className="space-y-6 p-6 sm:p-8">
            {SECTIONS.map((section) => (
              <section key={section.title} className="space-y-2 border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172033]">
                  <ShieldCheck className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                  <span>{section.title}</span>
                </h2>
                <p className="text-sm leading-relaxed text-[#64748B]">{section.body}</p>
              </section>
            ))}
          </CardContent>
        </Card>
      </section>
    </SiteLayout>
  );
}
