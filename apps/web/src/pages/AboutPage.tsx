import { Building2, CheckCircle2, Globe2, Lock, ShieldCheck, Sparkles } from "lucide-react";

import { Badge, Button, Card, CardContent } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { useRouter } from "@/router/RouterContext";

const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: "Verification First",
    description:
      "Public marketplace trust starts with verified identities and authenticated deed status before listings go live.",
  },
  {
    icon: Lock,
    title: "Strict Document Privacy",
    description:
      "Ownership deeds and seller KYC records remain isolated in private storage, never exposed on public endpoints.",
  },
  {
    icon: Sparkles,
    title: "Immersive Spatial Media",
    description:
      "High-resolution photography, 360° room panoramas, and 3D GLTF models reduce guesswork for remote and local buyers.",
  },
  {
    icon: Globe2,
    title: "Cross-Platform Continuity",
    description:
      "Built on a shared contract across Web and Expo mobile apps backed by a unified FastAPI and PostgreSQL architecture.",
  },
];

export function AboutPage() {
  const { navigate } = useRouter();

  return (
    <SiteLayout>
      <section className="bg-navy py-14 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Badge variant="gold" className="border-gold/40 bg-navy-secondary text-gold">
              About EstatesConnect
            </Badge>
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
              Bringing Institutional Trust &amp; 3D Clarity to Direct Real Estate
            </h1>
            <p className="text-base leading-relaxed text-slate-200">
              EstatesConnect was architected to eliminate opaque property listings, unverified
              brokers, and flat photo galleries—replacing them with verified ownership standards and
              interactive digital property walkthroughs.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="font-display text-2xl font-bold text-[#172033]">
              Our Marketplace Mission
            </h2>
            <p className="text-sm leading-relaxed text-[#64748B]">
              Buying or selling a home is one of the highest-stakes financial decisions people make.
              Yet traditional portals still rely on unverified submissions and limited static photos.
            </p>
            <p className="text-sm leading-relaxed text-[#64748B]">
              By combining Clerk identity verification, private document vaults, Geoapify spatial
              mapping, and WebGL 3D/360° viewers, EstatesConnect empowers buyers and sellers to
              transact with confidence.
            </p>
            <ul className="space-y-2 pt-2 text-sm text-[#172033]">
              {[
                "Role-scoped onboarding for verified Buyers and Sellers",
                "Zero public exposure of confidential title deeds or identity proofs",
                "Unified experience across desktop web and iOS/Android mobile",
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-ec-md">
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80"
                alt="Architectural interior showcasing EstatesConnect visual standards"
                className="aspect-[16/10] w-full rounded-xl object-cover"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#172033]">Core Platform Pillars</h2>
            <p className="text-sm text-[#64748B]">
              Designed from Phase 0 onward with strict security boundaries and modern web standards.
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PRINCIPLES.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-5">
                  <CardContent className="space-y-3 p-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-50 text-navy">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#172033]">{item.title}</h3>
                    <p className="text-xs leading-relaxed text-[#64748B]">{item.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <Card className="bg-navy-50/70 p-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-navy">
                <Building2 className="h-5 w-5 text-gold-dark" aria-hidden="true" />
                <span className="font-display text-lg font-bold">Ready to explore verified homes?</span>
              </div>
              <p className="text-sm text-[#64748B]">
                Browse our interactive search portal or reach out to our team with marketplace questions.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => navigate("/search")}>Explore Listings</Button>
              <Button variant="outline" onClick={() => navigate("/contact")}>
                Contact Us
              </Button>
            </div>
          </div>
        </Card>
      </section>
    </SiteLayout>
  );
}
