import type * as React from "react";
import { Building2, Lock, ShieldCheck } from "lucide-react";

import { Badge, Card } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { isClerkConfigured } from "@/config/env";
import { Link } from "@/router/RouterContext";

export const CLERK_APPEARANCE = {
  variables: {
    colorPrimary: "#142B4A",
    colorText: "#172033",
    colorTextSecondary: "#64748B",
    colorBackground: "#FFFFFF",
    borderRadius: "0.75rem",
  },
};

export interface ClerkAuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function ClerkAuthShell({
  title,
  subtitle,
  children,
  footer,
}: ClerkAuthShellProps) {
  const clerkReady = isClerkConfigured();

  return (
    <SiteLayout showFooter={false}>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
        <div className="space-y-6 lg:col-span-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-navy/20 bg-navy-50 px-3 py-1 text-xs font-semibold text-navy">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
            <span>Clerk Identity &amp; RBAC Protected</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#172033]">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-[#64748B]">{subtitle}</p>
          </div>

          <Card className="border-slate-200 bg-white p-5">
            <div className="space-y-3 text-xs leading-relaxed text-[#64748B]">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-navy">
                <Building2 className="h-4 w-4 text-gold-dark" aria-hidden="true" />
                <span>EstatesConnect Auth Architecture</span>
              </div>
              <p>
                Authentication, MFA, email verification, and password recovery are powered by{" "}
                <strong className="text-[#172033]">Clerk</strong>—no custom password database or
                local fake auth tokens are used.
              </p>
              <p className="flex items-center gap-1.5 text-[#172033]">
                <Lock className="h-3.5 w-3.5 text-gold-dark" aria-hidden="true" />
                <span>Public registration permits Buyer &amp; Seller roles only.</span>
              </p>
            </div>
          </Card>

          <div className="flex flex-wrap gap-3 text-xs font-semibold text-navy">
            <Link to="/sign-in" className="hover:underline">
              Sign In
            </Link>
            <span className="text-slate-300">•</span>
            <Link to="/sign-up" className="hover:underline">
              Sign Up
            </Link>
            <span className="text-slate-300">•</span>
            <Link to="/verify-email" className="hover:underline">
              Email Verification
            </Link>
            <span className="text-slate-300">•</span>
            <Link to="/forgot-password" className="hover:underline">
              Forgot Password
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="mx-auto max-w-md space-y-4">
            {!clerkReady ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-gold/40 bg-gold-soft px-4 py-2.5 text-xs text-[#6B4F1D]">
                <span>
                  <strong>Clerk UI Preview:</strong> Configure{" "}
                  <code className="rounded bg-white/70 px-1">VITE_CLERK_PUBLISHABLE_KEY</code> for
                  live Clerk sessions.
                </span>
                <Badge variant="gold">Preview</Badge>
              </div>
            ) : null}

            {children}

            {footer ? <div className="text-center text-xs text-[#64748B]">{footer}</div> : null}
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
