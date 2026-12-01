export const webEnv = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1",
  wsBaseUrl: import.meta.env.VITE_WS_BASE_URL ?? "ws://localhost:8000/api/v1/ws",
  clerkPublishableKey: import.meta.env.VITE_CLERK_PUBLISHABLE_KEY ?? "",
  geoapifyApiKey: import.meta.env.VITE_GEOAPIFY_API_KEY ?? "",
} as const;

export function isClerkConfigured(): boolean {
  return (
    webEnv.clerkPublishableKey.length > 0 &&
    !webEnv.clerkPublishableKey.includes("replace_me")
  );
}
