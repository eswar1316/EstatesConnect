import type { ReactNode } from "react";
import { ClerkProvider } from "@clerk/clerk-react";

import { isClerkConfigured, webEnv } from "@/config/env";

export function AppProviders({ children }: { children: ReactNode }) {
  if (!isClerkConfigured()) {
    return <>{children}</>;
  }

  return (
    <ClerkProvider publishableKey={webEnv.clerkPublishableKey} afterSignOutUrl="/">
      {children}
    </ClerkProvider>
  );
}
