# PrepPilot

Personal, self-paced interview-preparation and developer-learning workspace built as an `npm` workspaces monorepo (`React` + `Vite` + `TypeScript` + `MUI` + `Express` + `Mongoose` + `MongoDB`).

## Documentation

- Blueprint: [PrepPilot_Coding_Agent_Blueprint.md](./PrepPilot_Coding_Agent_Blueprint.md)
- Phase Plans: [docs/phases/README.md](./docs/phases/README.md)
- UI Design System (Light & Dark): [docs/ui-consistency.md](./docs/ui-consistency.md)
- Implementation Status: [docs/implementation-status.md](./docs/implementation-status.md)

## Repository Structure

```text
preppilot/
├── apps/
│   ├── api/                 # Express + TypeScript + Mongoose REST API (/api/v1)
│   └── web/                 # React + Vite + TypeScript + MUI frontend
├── packages/
│   ├── shared-types/        # Shared DTOs, response envelopes, theme types
│   └── validation/          # Shared Zod schemas and validation helpers
├── docs/
│   ├── phases/              # Sequential 10-phase implementation plans
│   ├── ui-consistency.md    # Light & Dark forest-green design system
│   └── implementation-status.md
└── docker-compose.yml       # Optional local MongoDB single-node replica set
```

## Prerequisites

- **Node.js** `>= 20` (tested on `v22.14.0`)
- **npm** `>= 10`
- **MongoDB** `7.x` running locally on `127.0.0.1:27017` (or MongoDB Atlas / Docker Compose)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create local environment files from examples (if not already present):
   ```bash
   # API
   cp apps/api/.env.example apps/api/.env

   # Web
   cp apps/web/.env.example apps/web/.env
   ```

3. Optional — start MongoDB replica set via Docker Compose:
   ```bash
   docker compose up -d
   ```

4. Start both API (`http://localhost:5000`) and Web (`http://localhost:5173`):
   ```bash
   npm run dev
   ```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Build shared packages and start API + Web in watch mode |
| `npm run dev:api` | Start Express API only (`http://localhost:5000`) |
| `npm run dev:web` | Start React/Vite frontend only (`http://localhost:5173`) |
| `npm run typecheck` | Build shared packages and type-check all workspaces |
| `npm run lint` | Run ESLint across the repository |
| `npm run format` | Format code with Prettier |
| `npm run test` | Run Vitest unit & integration tests across workspaces |
| `npm run build` | Build shared packages, API, and Web production bundles |

## Health Endpoints

- `GET http://localhost:5000/api/v1/health` — API liveness check
- `GET http://localhost:5000/api/v1/health/ready` — MongoDB readiness check (`200` when connected, `503` otherwise)
