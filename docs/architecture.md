# EstatesConnect System Architecture

## 1. Platform Overview

EstatesConnect is a verified real estate marketplace connecting buyers and sellers directly with immersive 3D and 360-degree property viewing across three client surfaces backed by a single shared API:

- **Web App (`apps/web`)**: React, Vite, TypeScript (strict), Tailwind CSS, shadcn/ui, Clerk React, Leaflet + Geoapify, Three.js + GLTFLoader, Pannellum.
- **Mobile App (`apps/mobile`)**: React Native, Expo, TypeScript (strict), Expo Router, Clerk Expo, Expo Notifications.
- **Shared Package (`packages/shared`)**: Cross-platform TypeScript constants, role definitions, API endpoint paths, and API contract types.
- **Backend API (`backend`)**: Python, FastAPI, SQLAlchemy 2.0 (async), Pydantic v2, Alembic, FastAPI WebSockets, PyJWT/JWKS verification.

## 2. High-Level Architecture

```mermaid
flowchart LR
  Web["Web App (React + Vite)"] -->|"HTTPS + Clerk JWT"| API["FastAPI Backend"]
  Mobile["Mobile App (Expo Android/iOS)"] -->|"HTTPS + Clerk JWT"| API
  Web -->|"WSS + Clerk JWT"| WS["FastAPI WebSockets"]
  Mobile -->|"WSS + Clerk JWT"| WS
  Web -->|"Auth UI & Session"| Clerk["Clerk Identity Provider"]
  Mobile -->|"Auth UI & Session"| Clerk
  API -->|"JWKS RS256 Verify"| Clerk
  API -->|"SQLAlchemy 2.0 Async (UUID)"| PG["PostgreSQL (Supabase)"]
  API -->|"Private Docs / Signed URLs"| SupaStore["Supabase Private Storage"]
  API -->|"Property Media / 3D Assets"| Cloud["Cloudinary"]
  Web -->|"Tiles & Geocoding"| Geo["Geoapify + Leaflet"]
  API -->|"Push Delivery"| ExpoPush["Expo Notifications"]
```

## 3. Authentication & RBAC Boundary

1. **Identity Provider**: Clerk handles sign-up, sign-in, MFA, and session issuance on Web (`@clerk/clerk-react`) and Mobile (`@clerk/clerk-expo` + `expo-secure-store`).
2. **Backend Token Verification**: Every protected HTTP request (`Authorization: Bearer <jwt>`) and WebSocket handshake passes through `ClerkTokenVerifier` (`backend/app/core/security.py`), which validates RS256 signatures against `CLERK_JWKS_URL`, issuer, expiration, and optional `azp` claims.
3. **PostgreSQL Business Profiles & Roles**: Application roles (`buyer`, `seller`, `admin`) and business profiles are stored in PostgreSQL (`users` table with UUID primary keys).
4. **No Public Admin Registration**: `POST /api/v1/auth/onboarding` only accepts `PublicRegistrationRole` (`buyer` or `seller`), enforced both at Pydantic schema validation and in `UserService`. Admin accounts must be provisioned through privileged backend administration or database migrations.

## 4. Storage Separation

- **Cloudinary**: Public/CDN-optimized property photography, equirectangular 360° panoramas, and `.glb`/`.gltf` 3D models.
- **Supabase Private Storage**: Sensitive ownership deeds, seller KYC/identity documents, and verification records behind private bucket access and backend-controlled signed URLs.

## 5. Backend Layered Design

```text
backend/app/
  api/          # Route handlers, FastAPI dependencies, WebSocket endpoints
  core/         # Settings, Clerk JWT verification, logging, exception handlers
  database/     # SQLAlchemy 2.0 DeclarativeBase, UUID/Timestamp mixins, async session
  models/       # ORM models (UUID PKs)
  schemas/      # Pydantic v2 request/response contracts
  services/     # Business logic and external provider facades
  repositories/ # Data access queries encapsulating SQLAlchemy
  middleware/   # Request correlation ID and cross-cutting HTTP middleware
  utils/        # Shared backend helpers
```

## 6. Frontend & Mobile Standards

- **Centralized Configuration**: All API URLs, WebSocket URLs, Clerk publishable keys, and Geoapify keys are read through `src/config/env.ts` in each client app.
- **No Local Storage as Primary Database**: Browser/device storage is used only for ephemeral UI state or Clerk session token caching (`expo-secure-store`); all persistent domain state lives in PostgreSQL via FastAPI.
- **Strict TypeScript**: Both `apps/web`, `apps/mobile`, and `packages/shared` inherit `tsconfig.base.json` with `strict: true`, `noUncheckedIndexedAccess: true`, and `exactOptionalPropertyTypes: true`.
