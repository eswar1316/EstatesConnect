import { mobileEnv } from "@/config/env";

export function createMobileRealtimeSocket(token: string): WebSocket {
  const separator = mobileEnv.wsBaseUrl.includes("?") ? "&" : "?";
  const url = `${mobileEnv.wsBaseUrl}${separator}token=${encodeURIComponent(token)}`;
  return new WebSocket(url);
}
