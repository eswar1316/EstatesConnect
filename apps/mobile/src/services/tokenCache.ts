import type { ComponentProps } from "react";
import type { ClerkProvider } from "@clerk/clerk-expo";
import * as SecureStore from "expo-secure-store";

type ClerkTokenCache = NonNullable<
  ComponentProps<typeof ClerkProvider>["tokenCache"]
>;

export const clerkTokenCache: ClerkTokenCache = {
  async getToken(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Ignore secure store errors in unsupported web/preview runtimes
    }
  },
};
