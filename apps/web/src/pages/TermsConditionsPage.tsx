import { FileCheck2, Scale } from "lucide-react";

import { Badge, Card, CardContent } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";

const TERMS = [
  {
    title: "1. Marketplace Scope",
    body: "EstatesConnect provides a digital real estate discovery, verification, and communication platform connecting buyers and property sellers. Property listings shown in Phase 2 visual preview use mock sample data.",
  },
  {
    title: "2. Account Eligibility & Roles",
    body: "Public onboarding supports Buyer and Seller roles only via Clerk authentication. Administrative roles are strictly provisioned internally and cannot be self-registered.",
  },
  {
    title: "3. Listing Accuracy & Verification",
    body: "Verified badges indicate that seller identity and title documentation passed platform review criteria at the time of audit. Buyers should still perform independent legal and structural due diligence prior to closing.",
  },
  {
    title: "4. Non-Binding Digital Offers & Visits",
    body: "Site visit requests and preliminary offers submitted through the platform serve as structured communication records and do not replace formal jurisdiction-specific real estate purchase contracts.",
  },
  {
    title: "5. Acceptable Use & Media Rights",
    body: "Sellers represent that uploaded photography, video walkthroughs, 360° panoramas, and 3D models accurately depict the listed property and do not infringe third-party intellectual property.",
  },
];

export function TermsConditionsPage() {
  return (
    <SiteLayout>
      <section className="bg-navy py-12 text-white sm:py-14">
        <div className="mx-auto max-w-4xl space-y-3 px-4 sm:px-6 lg:px-8">
          <Badge variant="gold" className="border-gold/40 bg-navy-secondary text-gold">
            Legal Agreement
          </Badge>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-slate-300">
            Last updated: December 2026 • EstatesConnect Platform Terms
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Card className="border-gold/30 bg-gold-soft/60 p-5">
          <div className="flex items-start gap-3">
            <Scale className="mt-0.5 h-5 w-5 shrink-0 text-gold-dark" aria-hidden="true" />
            <p className="text-sm leading-relaxed text-[#172033]">
              By accessing EstatesConnect, you agree to use the marketplace responsibly and respect
              verified ownership, privacy, and non-binding preview boundaries.
            </p>
          </div>
        </Card>

        <Card>
          <CardContent className="space-y-6 p-6 sm:p-8">
            {TERMS.map((item) => (
              <section key={item.title} className="space-y-2 border-b border-slate-100 pb-5 last:border-b-0 last:pb-0">
                <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#172033]">
                  <FileCheck2 className="h-4 w-4 text-navy" aria-hidden="true" />
                  <span>{item.title}</span>
                </h2>
                <p className="text-sm leading-relaxed text-[#64748B]">{item.body}</p>
              </section>
            ))}
          </CardContent>
        </Card>
      </section>
    </SiteLayout>
  );
}
