export const mobileEnv = {
  apiBaseUrl:
    process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1",
  wsBaseUrl:
    process.env.EXPO_PUBLIC_WS_BASE_URL ?? "ws://localhost:8000/api/v1/ws",
  clerkPublishableKey: process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "",
  geoapifyApiKey: process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY ?? "",
} as const;

export function isMobileClerkConfigured(): boolean {
  return (
    mobileEnv.clerkPublishableKey.length > 0 &&
    !mobileEnv.clerkPublishableKey.includes("replace_me")
  );
}
