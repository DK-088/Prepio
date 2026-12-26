# Phase 01 — Repository and Infrastructure Foundation

- **Release Target:** MVP (Sprint 1)
- **Prerequisites:** Node.js LTS, npm, Docker (or local/Atlas MongoDB)
- **Status:** Not Started
- **Blueprint Ref:** §4, §5, §6, §19, §21 (Phase 1), §23, §24

---

## 1. Objective

Establish a clean, type-safe `npm` workspaces monorepo with working frontend (`apps/web`), backend (`apps/api`), shared packages (`packages/shared-types`, `packages/validation`), validated environment configuration, MongoDB connectivity via Mongoose, structured logging, health checks, and baseline testing/linting tooling.

## 2. Scope & Non-Goals

- **In scope:** Monorepo setup, ESLint/Prettier, TypeScript configs, Express app/server split, Mongoose connection, Zod env validation, central error handler, request ID + Pino logging, `/api/v1/health`, React + Vite + MUI theme scaffold, Docker Compose for MongoDB, README.
- **Out of scope:** Auth, user models, learning models, UI screens beyond a clean connectivity status shell, Redis, Judge0 setup.

## 3. Key Design Decisions

- **Workspace manager:** `npm` workspaces (`apps/*`, `packages/*`).
- **Module style:** Consistent ESM (`"type": "module"`) or strict TypeScript project config across packages; `tsx watch` for API dev.
- **MongoDB Replica Set:** Configure `docker-compose.yml` with a single-node replica set (`rs0`) so Phase 02+ can use multi-document transactions locally.
- **Health endpoints:**
  - `GET /api/v1/health` — liveness (`200 OK`, uptime, version).
  - `GET /api/v1/health/ready` — readiness (checks Mongoose `readyState === 1`; returns `503` if disconnected).
- **Central response envelope** exported from `packages/shared-types`:
  - Success: `{ success: true, data, message?, meta? }`
  - Error: `{ success: false, error: { code, message, details? } }`
- **Standard error codes enum:** `VALIDATION_ERROR`, `AUTHENTICATION_REQUIRED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `EXECUTION_PROVIDER_ERROR`, `INTERNAL_SERVER_ERROR`.

## 4. Target Directory Structure

```text
preppilot/
├── apps/
│   ├── api/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── .env.example
│   │   └── src/
│   │       ├── config/          # env.ts, db.ts, logger.ts
│   │       ├── middleware/      # requestId.ts, errorHandler.ts, validate.ts, notFound.ts
│   │       ├── modules/
│   │       │   └── health/      # health.routes.ts, health.controller.ts, health.test.ts
│   │       ├── utils/           # AppError.ts, apiResponse.ts
│   │       ├── app.ts
│   │       └── server.ts
│   └── web/
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       ├── .env.example
│       └── src/
│           ├── app/providers/   # AppProviders.tsx (MUI Theme, QueryClient, Router)
│           ├── services/        # apiClient.ts (base URL, typed wrapper)
│           ├── styles/          # theme.ts (light & dark palettes)
│           ├── App.tsx
│           └── main.tsx
├── packages/
│   ├── shared-types/
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/index.ts         # ApiResponse, ApiError, ErrorCode, PaginationMeta
│   └── validation/
│       ├── package.json
│       ├── tsconfig.json
│       └── src/index.ts         # objectIdSchema, paginationQuerySchema
├── docs/
│   ├── implementation-status.md
│   └── phases/
├── docker-compose.yml           # MongoDB single-node replica set
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── tsconfig.base.json
├── package.json
└── README.md
```

## 5. Environment Variables

### `apps/api/.env.example`
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/preppilot?replicaSet=rs0
CLIENT_URL=http://localhost:5173
LOG_LEVEL=debug
```
*(Auth/JWT and Judge0 variables will be added in Phases 02 and 06 respectively so Phase 01 doesn't require unused secrets.)*

### `apps/web/.env.example`
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

## 6. Ordered Task Checklist

### Environment & Monorepo
- [ ] Inspect installed `node`, `npm`, `docker`, and MongoDB availability.
- [ ] Create root `package.json` with workspaces (`apps/*`, `packages/*`) and scripts: `dev`, `dev:web`, `dev:api`, `build`, `typecheck`, `lint`, `format`, `test`.
- [ ] Add `tsconfig.base.json`, `.gitignore` (ignore `.env`, `node_modules`, `dist`), ESLint, and Prettier configs.
- [ ] Add `docker-compose.yml` for local MongoDB with single-node replica set healthcheck.

### Shared Packages
- [ ] Scaffold `@preppilot/shared-types` with API envelope types, error codes, and pagination DTOs.
- [ ] Scaffold `@preppilot/validation` with Zod helpers (`objectIdSchema`, `paginationQuerySchema`, `slugSchema`).

### Backend (`apps/api`)
- [ ] Initialize Express + TypeScript with `helmet`, `cors` (locked to `CLIENT_URL`), JSON size limit, and Pino HTTP logging with request IDs.
- [ ] Implement Zod-based startup environment validation (`config/env.ts`) that fails fast on invalid config.
- [ ] Implement Mongoose connection manager (`config/db.ts`) with `strictQuery: true` and graceful shutdown (`SIGINT`/`SIGTERM`).
- [ ] Implement `AppError`, `apiResponse`, Zod `validate` middleware, `notFound`, and central `errorHandler` (no stack traces in production).
- [ ] Implement `/api/v1/health` and `/api/v1/health/ready` endpoints.

### Frontend (`apps/web`)
- [ ] Initialize React + Vite + TypeScript with MUI, React Router, TanStack Query, and Zustand installed.
- [ ] Configure light/dark MUI themes with accessible contrast and typography defaults.
- [ ] Create minimal typed API client reading `VITE_API_BASE_URL`.
- [ ] Render a minimal starter shell showing API/DB health check status (loading, connected, error states).

### Documentation & Tests
- [ ] Add Supertest integration test for `GET /api/v1/health` and `404` envelope.
- [ ] Add Vitest unit test for `@preppilot/validation` schemas.
- [ ] Write root `README.md` with exact setup commands (all verified to exist).
- [ ] Create `docs/implementation-status.md` tracking Phase 01 completion.

## 7. Verification Plan

```bash
npm install
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

Manual checks:
- `GET http://localhost:5000/api/v1/health` returns `200` with `{ success: true, ... }`.
- `GET http://localhost:5000/api/v1/health/ready` returns `200` when MongoDB is running, `503` when stopped.
- `http://localhost:5173` loads cleanly and displays live API health status with zero console/CORS errors.

## 8. Acceptance Criteria (Definition of Done)

- [ ] Frontend starts locally on `http://localhost:5173`.
- [ ] API starts locally on `http://localhost:5000` and reports healthy MongoDB connection.
- [ ] Missing/invalid API env vars abort startup with a clear error message.
- [ ] Type checking, linting, tests, and build pass across all workspaces.
- [ ] No real `.env` files or secrets are committed.
- [ ] `docs/implementation-status.md` is updated.

## 9. Handoff to Phase 02

Next: [phase-02-auth-shell.md](./phase-02-auth-shell.md) — User accounts, personal workspace, secure token lifecycle, protected routes, and main application layout.
