import * as React from "react";
import { UserButton, useUser } from "@clerk/clerk-react";

import { Button, Footer, Navbar, type FooterColumn, type NavLinkItem } from "@/components";
import { isClerkConfigured } from "@/config/env";
import { useRouter } from "@/router/RouterContext";

const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Marketplace",
    links: [
      { label: "Home", href: "/" },
      { label: "Property Search", href: "/search" },
      { label: "How It Works", href: "/how-it-works" },
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    heading: "Portals & Access",
    links: [
      { label: "Buyer Dashboard", href: "/dashboard/buyer" },
      { label: "Seller Dashboard", href: "/dashboard/seller" },
      { label: "Sign In", href: "/sign-in" },
      { label: "Sign Up", href: "/sign-up" },
    ],
  },
  {
    heading: "Trust & Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms & Conditions", href: "/terms" },
      { label: "Email Verification", href: "/verify-email" },
      { label: "Forgot Password", href: "/forgot-password" },
    ],
  },
];

function ClerkHeaderActions({
  onNavigate,
  pathname,
}: {
  onNavigate: (to: string) => void;
  pathname: string;
}) {
  const { isSignedIn } = useUser();

  return (
    <>
      <Button
        variant={pathname.startsWith("/dashboard/buyer") ? "secondary" : "ghost"}
        size="sm"
        onClick={() => onNavigate("/dashboard/buyer")}
      >
        Buyer Hub
      </Button>
      <Button
        variant={pathname.startsWith("/dashboard/seller") ? "secondary" : "ghost"}
        size="sm"
        onClick={() => onNavigate("/dashboard/seller")}
      >
        Seller Hub
      </Button>
      {isSignedIn ? (
        <UserButton />
      ) : (
        <>
          <Button variant="outline" size="sm" onClick={() => onNavigate("/sign-in")}>
            Sign In
          </Button>
          <Button variant="gold" size="sm" onClick={() => onNavigate("/sign-up")}>
            Sign Up
          </Button>
        </>
      )}
    </>
  );
}

export function SiteLayout({
  children,
  showFooter = true,
}: {
  children: React.ReactNode;
  showFooter?: boolean;
}) {
  const { pathname, navigate } = useRouter();
  const clerkReady = isClerkConfigured();

  const navLinks: NavLinkItem[] = [
    { label: "Home", href: "/", active: pathname === "/" },
    {
      label: "Properties",
      href: "/search",
      active: pathname === "/search" || pathname.startsWith("/properties"),
    },
    {
      label: "How It Works",
      href: "/how-it-works",
      active: pathname === "/how-it-works",
    },
    { label: "About", href: "/about", active: pathname === "/about" },
    { label: "Contact", href: "/contact", active: pathname === "/contact" },
  ];

  const handleLinkClick = (href: string, event: React.MouseEvent<HTMLAnchorElement>) => {
    if (href.startsWith("/")) {
      event.preventDefault();
      navigate(href);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <Navbar
        brandHref="/"
        onBrandClick={(e) => {
          e.preventDefault();
          navigate("/");
        }}
        links={navLinks}
        onLinkClick={handleLinkClick}
        actions={
          clerkReady ? (
            <ClerkHeaderActions onNavigate={navigate} pathname={pathname} />
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant={pathname.startsWith("/dashboard/buyer") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => navigate("/dashboard/buyer")}
              >
                Buyer Hub
              </Button>
              <Button
                variant={pathname.startsWith("/dashboard/seller") ? "secondary" : "ghost"}
                size="sm"
                onClick={() => navigate("/dashboard/seller")}
              >
                Seller Hub
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("/sign-in")}>
                Sign In
              </Button>
              <Button variant="gold" size="sm" onClick={() => navigate("/sign-up")}>
                Sign Up
              </Button>
            </div>
          )
        }
      />

      <main className="flex-1">{children}</main>

      {showFooter ? (
        <Footer columns={FOOTER_COLUMNS} onLinkClick={handleLinkClick} />
      ) : null}
    </div>
  );
}
