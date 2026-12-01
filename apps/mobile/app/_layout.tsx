import { ClerkLoaded, ClerkProvider } from "@clerk/clerk-expo";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { isMobileClerkConfigured, mobileEnv } from "@/config/env";
import { clerkTokenCache } from "@/services/tokenCache";

export default function RootLayout() {
  if (!isMobileClerkConfigured()) {
    return (
      <>
        <StatusBar style="auto" />
        <Slot />
      </>
    );
  }

  return (
    <ClerkProvider
      publishableKey={mobileEnv.clerkPublishableKey}
      tokenCache={clerkTokenCache}
    >
      <ClerkLoaded>
        <StatusBar style="auto" />
        <Slot />
      </ClerkLoaded>
    </ClerkProvider>
  );
}
