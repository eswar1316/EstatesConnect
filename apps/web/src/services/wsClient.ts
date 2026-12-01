import { webEnv } from "@/config/env";

export function createRealtimeSocket(token: string): WebSocket {
  const url = new URL(webEnv.wsBaseUrl);
  url.searchParams.set("token", token);
  return new WebSocket(url.toString());
}
