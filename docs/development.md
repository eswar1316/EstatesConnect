# EstatesConnect Development Guide

## Prerequisites

- **Node.js** >= 20 and **npm** >= 10
- **Python** >= 3.11 (recommended package manager: `uv`)
- **PostgreSQL / Supabase** connection string (`DATABASE_URL`)
- **Clerk** application (Publishable Key, Secret Key, JWKS URL, Issuer)
- **Cloudinary**, **Geoapify**, and **Expo** credentials (when testing media, maps, and push notifications)

## 1. Environment Setup

Copy the root environment template and fill in your credentials:

```bash
cp .env.example .env
```

Never commit `.env` or any real keys.

## 2. Install Monorepo Dependencies (Web, Mobile, Shared)

From the repository root:

```bash
npm install
```

Run TypeScript strict checks across all JS/TS workspaces:

```bash
npm run typecheck
```

## 3. Backend Setup (FastAPI + Alembic)

Create a virtual environment and install backend + dev dependencies inside `backend/`:

```bash
cd backend
uv venv
uv pip install -e ".[dev]"
```

Run the FastAPI development server:

```bash
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Run backend tests:

```bash
uv run pytest
```

Run Alembic migrations (requires `DATABASE_URL` configured in `.env`):

```bash
uv run alembic upgrade head
```

## 4. Web App (React + Vite)

From the repository root:

```bash
npm run dev:web
```

Build the production web bundle:

```bash
npm run build:web
```

## 5. Mobile App (Expo + React Native)

From the repository root:

```bash
npm run dev:mobile
```

Use Expo Go or an Android/iOS emulator/simulator. When testing against a local backend from a physical device, update `EXPO_PUBLIC_API_BASE_URL` and `EXPO_PUBLIC_WS_BASE_URL` to your machine's LAN IP address.
