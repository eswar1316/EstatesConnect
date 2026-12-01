# EstatesConnect

EstatesConnect is a verified real estate marketplace connecting buyers and sellers directly with immersive 3D and 360-degree property viewing.

## Technology Stack

- **Web (`apps/web`)**: React, Vite, TypeScript, Tailwind CSS, shadcn/ui, Clerk React, Leaflet + Geoapify, Three.js + GLTFLoader, Pannellum
- **Mobile (`apps/mobile`)**: React Native, Expo, TypeScript, Expo Router, Clerk Expo, Expo Notifications
- **Backend (`backend`)**: Python, FastAPI, SQLAlchemy 2.0, Pydantic, Alembic, FastAPI WebSockets
- **Database & Auth**: PostgreSQL (Supabase, UUID primary keys) + Clerk JWT verification
- **Storage**: Cloudinary (property media & 3D/360 assets) + Supabase Private Storage (verification documents)

## Repository Structure

```text
estatesconnect/
  apps/
    web/            # Responsive React + Vite web application
    mobile/         # Expo Router Android & iOS mobile application
  backend/
    app/
      api/          # Versioned REST & WebSocket routers and dependencies
      core/         # Config, Clerk JWT verification, logging, exceptions
      database/     # SQLAlchemy 2.0 async engine, Base, UUID/timestamp mixins
      models/       # ORM models
      schemas/      # Pydantic request/response schemas
      services/     # Business logic & storage boundaries
      repositories/ # Database access layer
      middleware/   # Request ID correlation middleware
      utils/        # Shared utilities
    migrations/     # Alembic async migrations
    tests/          # Pytest async test suite
  packages/
    shared/         # Shared TypeScript types, roles, and API constants
  docs/             # Architecture & development documentation
  .env.example      # Environment variable template
  .gitignore
  PROGRESS.md       # Phase-by-phase build tracker
```

## Quick Start

See [docs/development.md](docs/development.md) for setup instructions and [docs/architecture.md](docs/architecture.md) for the system architecture.
