# PrepPilot — Security Baseline

## Authentication & Sessions (Phase 02)

- **Password hashing:** `bcryptjs` with work factor `12`. Password hashes are stored with `select: false` and never returned in API responses or logs.
- **Access tokens:** Short-lived JWT (`ACCESS_TOKEN_TTL=15m`) containing minimal claims (`sub`, `wid`, `role`). Stored **only in browser memory** (Zustand) — never `localStorage` or `sessionStorage`.
- **Refresh tokens:** 48-byte cryptographically random opaque tokens stored **hashed (SHA-256)** in MongoDB `refreshTokens` with a TTL index on `expiresAt`.
  - Delivered via `HttpOnly`, `SameSite=Lax`, `Path=/api/v1/auth` cookies (`Secure: true` in production).
  - Rotated on every `/auth/refresh` call.
  - **Reuse detection:** Replaying an already-revoked token immediately revokes the entire `familyId`.
- **CSRF defense:** Cookie-authenticated auth mutations (`POST /auth/refresh`, `POST /auth/logout`) require the custom header `X-Requested-With: PrepPilot` and validate `Origin` against `CLIENT_URL`.
- **Disabled accounts:** `requireAuth` checks `user.status === 'active'` and workspace membership in MongoDB on every protected request.
- **Rate limiting:** `express-rate-limit` limits login and registration attempts (20 requests / 15 min window per IP).
- **Log redaction:** Pino redacts `authorization`, `cookie`, `set-cookie`, passwords, tokens, and API keys.

## Data Isolation

- Every user gets a private personal workspace created on registration.
- Private API reads/updates/deletes must scope queries by `userId` and `workspaceId` (never by `_id` alone).

## Environment Secrets

- Commit `.env.example` only — never commit real `.env` files.
- `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` must be at least 32 characters long; validated at startup.
