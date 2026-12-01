import { Button, ErrorState, ToastProvider } from "@/components";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { MarketplaceProvider } from "@/context/MarketplaceContext";
import { AboutPage } from "@/pages/AboutPage";
import { EmailVerificationPage } from "@/pages/auth/EmailVerificationPage";
import { ForgotPasswordPage } from "@/pages/auth/ForgotPasswordPage";
import { SignInPage } from "@/pages/auth/SignInPage";
import { SignUpPage } from "@/pages/auth/SignUpPage";
import { BuyerDashboardPage } from "@/pages/buyer/BuyerDashboardPage";
import { ContactPage } from "@/pages/ContactPage";
import { DesignSystemShowcase } from "@/pages/DesignSystemShowcase";
import { HomePage } from "@/pages/HomePage";
import { HowItWorksPage } from "@/pages/HowItWorksPage";
import { PrivacyPolicyPage } from "@/pages/PrivacyPolicyPage";
import { PropertyDetailsPage } from "@/pages/PropertyDetailsPage";
import { PropertySearchPage } from "@/pages/PropertySearchPage";
import { SellerDashboardPage } from "@/pages/seller/SellerDashboardPage";
import { TermsConditionsPage } from "@/pages/TermsConditionsPage";
import { RouterProvider, useRouter } from "@/router/RouterContext";

function AppRoutes() {
  const { pathname, navigate } = useRouter();

  if (pathname === "/") return <HomePage />;
  if (pathname === "/about") return <AboutPage />;
  if (pathname === "/contact") return <ContactPage />;
  if (pathname === "/how-it-works") return <HowItWorksPage />;
  if (pathname === "/search" || pathname === "/properties") return <PropertySearchPage />;
  if (pathname === "/property-details") return <PropertyDetailsPage propertyId="prop-1" />;
  if (pathname.startsWith("/properties/")) {
    const id = decodeURIComponent(pathname.slice("/properties/".length));
    return <PropertyDetailsPage propertyId={id} />;
  }
  if (pathname === "/privacy") return <PrivacyPolicyPage />;
  if (pathname === "/terms") return <TermsConditionsPage />;
  if (pathname === "/design-system") return <DesignSystemShowcase />;

  // Clerk-compatible Authentication pages
  if (pathname === "/sign-in" || pathname.startsWith("/sign-in/")) return <SignInPage />;
  if (pathname === "/sign-up" || pathname.startsWith("/sign-up/")) return <SignUpPage />;
  if (pathname === "/verify-email") return <EmailVerificationPage />;
  if (pathname === "/forgot-password") return <ForgotPasswordPage />;

  // Buyer Dashboard
  if (pathname === "/dashboard/buyer") return <BuyerDashboardPage />;
  if (pathname.startsWith("/dashboard/buyer/")) {
    const section = pathname.slice("/dashboard/buyer/".length);
    return <BuyerDashboardPage sectionParam={section} />;
  }

  // Seller Dashboard
  if (pathname === "/dashboard/seller") return <SellerDashboardPage />;
  if (pathname.startsWith("/dashboard/seller/")) {
    const section = pathname.slice("/dashboard/seller/".length);
    return <SellerDashboardPage sectionParam={section} />;
  }

  return (
    <SiteLayout>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState
          title="Page Not Found (404)"
          description={`The requested route "${pathname}" does not exist on EstatesConnect.`}
          action={
            <div className="flex gap-2">
              <Button onClick={() => navigate("/")}>Go Home</Button>
              <Button variant="outline" onClick={() => navigate("/search")}>
                Search Properties
              </Button>
            </div>
          }
        />
      </div>
    </SiteLayout>
  );
}

export function App() {
  return (
    <ToastProvider>
      <RouterProvider>
        <MarketplaceProvider>
          <AppRoutes />
        </MarketplaceProvider>
      </RouterProvider>
    </ToastProvider>
  );
}

export default App;
