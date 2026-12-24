# PetWorld Architecture — Milestone 1 (Foundation)

## Overview

PetWorld is an independent multi-vendor animal marketplace monorepo managed with **pnpm** workspaces and **Turborepo**.

## Applications

| App | Package Name | Stack | Default Dev Port |
| --- | --- | --- | --- |
| Customer Web | `@petworld/web` | React 19, Vite 8, TypeScript, Tailwind CSS v4 | `5173` |
| Admin Panel | `@petworld/admin` | React 19, Vite 8, TypeScript, Tailwind CSS v4 | `5174` |
| Seller Dashboard | `@petworld/seller` | React 19, Vite 8, TypeScript, Tailwind CSS v4 | `5175` |
| Mobile App | `@petworld/mobile` | React Native, Expo, TypeScript, NativeWind v4 | `8081` |
| Backend API | `@petworld/api` | Node.js, Express 5, TypeScript, Mongoose 9, Zod 4 | `5000` |

## Shared Packages

- `@petworld/config`: Base, Node, React, and Expo TypeScript configs.
- `@petworld/types`: Shared API envelopes, roles, status enums, and health contract.
- `@petworld/validators`: Shared Zod schemas.
- `@petworld/api-client`: Minimal fetch-based API client pointing at `/api/v1`.
- `@petworld/ui`: Shared web React primitives (`Card`, `StatusBadge`, `cn`).

## Milestone Status

- **Milestone 1 (Current):** Monorepo foundation, TypeScript configs, 5 initialized apps, Express server, MongoDB connection module, Zod env validation, CORS, Helmet, centralized error handling, `GET /api/v1/health`.
- **Upcoming:** Auth (JWT + bcrypt + refresh tokens) & User/Seller/Shelter RBAC, Mongoose domain models, Marketplace APIs, and Frontend feature pages.
