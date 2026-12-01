export const API_ENDPOINTS = {
  health: "/health",
  auth: {
    me: "/auth/me",
    onboarding: "/auth/onboarding",
  },
  ws: "/ws",
} as const;

export const WS_EVENT_TYPES = {
  connected: "connection.established",
  ping: "ping",
  pong: "pong",
  error: "error",
} as const;

export type WsEventType = (typeof WS_EVENT_TYPES)[keyof typeof WS_EVENT_TYPES];
