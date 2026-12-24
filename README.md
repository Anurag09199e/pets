# PetWorld

Production-ready multi-vendor animal marketplace monorepo built with **Turborepo** and **pnpm**.

## Structure

```text
apps/
  web/       Customer website (React + Vite + TypeScript + Tailwind CSS) — port 5173
  admin/     Super admin panel (React + Vite + TypeScript + Tailwind CSS) — port 5174
  seller/    Seller dashboard (React + Vite + TypeScript + Tailwind CSS) — port 5175
  mobile/    Customer mobile app (React Native + Expo + NativeWind)
  api/       Backend REST API (Node.js + Express + TypeScript + Mongoose) — port 5000

packages/
  config/      Shared TypeScript configurations
  types/       Shared TypeScript types and enums
  validators/  Shared Zod validation schemas
  api-client/  Shared API client wrapper
  ui/          Shared React UI components

infrastructure/
  docker/      Container configurations (upcoming milestone)
  deployment/  Deployment guides and configs (upcoming milestone)

docs/          Architecture and milestone documentation
```

## Quick Start

1. Install dependencies:
   ```bash
   pnpm install
   ```
2. Copy environment templates:
   - `apps/api/.env.example` -> `apps/api/.env`
   - `apps/web/.env.example` -> `apps/web/.env`
   - `apps/admin/.env.example` -> `apps/admin/.env`
   - `apps/seller/.env.example` -> `apps/seller/.env`
   - `apps/mobile/.env.example` -> `apps/mobile/.env`
3. Build shared packages and verify types:
   ```bash
   pnpm build:packages
   pnpm typecheck
   ```
4. Start apps:
   ```bash
   pnpm dev
   ```
   Or individually: `pnpm dev:api`, `pnpm dev:web`, `pnpm dev:admin`, `pnpm dev:seller`, `pnpm dev:mobile`.

## Health Check

- `GET http://localhost:5000/api/v1/health`
