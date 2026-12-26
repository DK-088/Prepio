# Phase 02 — Authentication and Application Shell

- **Release Target:** MVP (Sprint 1)
- **Prerequisites:** [Phase 01](./phase-01-foundation.md)
- **Status:** Not Started
- **Blueprint Ref:** §7.1, §7.2, §9.3–§9.5, §11, §12.1–§12.2, §17, §21 (Phase 2)

---

## 1. Objective

Implement secure registration, login, access/refresh token rotation, logout/revocation, automatic personal workspace creation, user profile/preferences management, protected route guards, and the persistent responsive application layout (sidebar, top bar, theme toggle).

## 2. Scope & Non-Goals

- **In scope:** `users`, `userProfiles`, `refreshTokens`, `workspaces`, `workspaceMembers`, auth endpoints, `/users/me` endpoints, rate limiting, CSRF defense, Login/Register pages, Settings basics (profile + theme + daily study goal + timezone), AppShell layout.
- **Out of scope:** Email verification/password reset emails, OAuth, team invitations/collaboration UI, admin dashboard, billing/plans, populated dashboard metrics (dashboard uses clean empty/zero placeholder state only where explicitly labeled until Phase 09).

## 3. Key Design Decisions

- **Password hashing:** `bcryptjs` (cost factor 12) or `bcrypt` with async API; never store plaintext or log hashes.
- **Token lifecycle:**
  - **Access token:** Short-lived JWT (`15m`), signed with `JWT_ACCESS_SECRET`, minimal claims (`sub`, `wid`, `role`). Returned in JSON response and stored **in memory** (Zustand) — not `localStorage`.
  - **Refresh token:** Random opaque 64-byte token (or JWT signed with `JWT_REFRESH_SECRET`), hashed with SHA-256 before storing in `refreshTokens`. Sent via `HttpOnly`, `SameSite=Lax`, `Path=/api/v1/auth` cookie (`Secure: true` when `NODE_ENV=production`).
  - **Rotation & reuse detection:** `POST /auth/refresh` revokes the used token and issues a new one in the same `familyId`. If an already-revoked token is replayed, revoke the entire `familyId`.
- **CSRF protection:** Verify `Origin` matches `CLIENT_URL` on cookie-authenticated auth mutations (`POST /auth/refresh`, `POST /auth/logout`) and require a custom header (e.g., `X-Requested-With: PrepPilot`).
- **Disabled account enforcement:** Auth middleware loads user status (or validates against DB) so `status: "disabled"` blocks requests immediately, not after token TTL.
- **Transaction on register:** Create `user` + `userProfile` + personal `workspace` + `workspaceMember` (`role: "owner"`) inside a MongoDB transaction (uses the replica set from Phase 01).
- **Avoid email enumeration:** Return a generic message on invalid credentials (`INVALID_CREDENTIALS` / `401`). On duplicate registration return `409 CONFLICT` only if acceptable for private app, or clearly note policy in `docs/security.md`.

## 4. Data Models & Indexes

### `users`
- `name`, `email` (lowercase trimmed), `passwordHash` (`select: false`), `status: "active" | "disabled" | "pending"`, `role: "user" | "admin"`, timestamps.
- Indexes: unique `{ email: 1 }`.

### `userProfiles`
- `userId`, `displayName?`, `avatarUrl?`, `timezone` (default `"Asia/Kolkata"`), `preferences: { theme: "light"|"dark"|"system", dailyStudyGoalMinutes: number, preferredStudyDays?: number[], preferredStudyStart?: string, preferredStudyEnd?: string }`, timestamps.
- Indexes: unique `{ userId: 1 }`.

### `refreshTokens` *(added to resolve Blueprint §9 gap)*
- `userId`, `workspaceId`, `tokenHash` (`select: false`), `familyId`, `expiresAt`, `revokedAt?`, `replacedByTokenHash?`, `userAgent?`, timestamps.
- Indexes: unique `{ tokenHash: 1 }`, `{ familyId: 1 }`, TTL `{ expiresAt: 1 }` (`expireAfterSeconds: 0`).

### `workspaces`
- `name`, `slug`, `ownerUserId`, `type: "personal" | "team"`, timestamps.
- Indexes: unique `{ slug: 1 }`, `{ ownerUserId: 1 }`.

### `workspaceMembers`
- `workspaceId`, `userId`, `role: "owner" | "admin" | "member"`, `joinedAt`.
- Indexes: unique `{ workspaceId: 1, userId: 1 }`, `{ userId: 1 }`.

## 5. API Endpoints

| Method | Endpoint | Auth | Notes |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Public (rate-limited) | Creates user, profile, personal workspace, membership; sets refresh cookie; returns access token + user DTO |
| `POST` | `/api/v1/auth/login` | Public (rate-limited) | Validates credentials, checks `status === "active"`, rotates/issues refresh cookie + access token |
| `POST` | `/api/v1/auth/refresh` | Cookie + CSRF | Rotates refresh token; returns new access token |
| `POST` | `/api/v1/auth/logout` | Cookie + CSRF | Revokes refresh token family/session; clears cookie |
| `GET` | `/api/v1/auth/me` | Bearer JWT | Returns current user + active personal workspace DTO |
| `GET` | `/api/v1/users/me` | Bearer JWT | Returns profile DTO |
| `PATCH` | `/api/v1/users/me` | Bearer JWT | Updates `name`/`displayName`/`avatarUrl`/`timezone` |
| `GET` | `/api/v1/users/me/settings` | Bearer JWT | Returns preferences DTO |
| `PATCH` | `/api/v1/users/me/settings` | Bearer JWT | Updates theme, daily goal, study windows |

## 6. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/auth.ts` — UserDTO, WorkspaceDTO, UserProfileDTO, UserPreferencesDTO, AuthResponse.
- `packages/validation/src/auth.ts` — registerSchema, loginSchema, updateProfileSchema, updateSettingsSchema.

### Backend (`apps/api/src/`)
- `config/env.ts` — add `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `ACCESS_TOKEN_TTL`, `REFRESH_TOKEN_TTL`.
- `middleware/auth.ts` — `requireAuth` (loads `req.user = { id, workspaceId, role }`), `requireRole`.
- `middleware/rateLimit.ts` — `authRateLimiter` (e.g., 10–20 req / 15 min on login/register).
- `middleware/csrf.ts` — `verifyOriginAndHeader`.
- `modules/auth/` — routes, controller, service, repository, validation, model (`refreshToken.model.ts`), tests.
- `modules/users/` — `user.model.ts`, `userProfile.model.ts`, routes, controller, service, tests.
- `modules/workspaces/` — `workspace.model.ts`, `workspaceMember.model.ts`, service.
- `app.ts` — mount `cookie-parser`, auth/users routes.

### Frontend (`apps/web/src/`)
- `app/store/authStore.ts` — in-memory access token, user, workspace, bootstrap status.
- `app/store/themeStore.ts` — light/dark/system mode synced with `userProfiles.preferences.theme`.
- `app/store/snackbarStore.ts` — global notification/validation queue + imperative `snackbar.*` helper.
- `styles/colors.ts` — single master file for all Light/Dark color tokens (`COLOR_PALETTE`, `MONACO_COLORS`, `FULLCALENDAR_COLORS`).
- `components/common/GlobalSnackbar.tsx` — single global Snackbar host mounted in `AppProviders`.
- `services/apiClient.ts` — Bearer injection + single-flight `401` refresh interceptor.
- `components/layout/` — `AppLayout.tsx`, `Sidebar.tsx`, `TopBar.tsx`, `Breadcrumbs.tsx`, `ProtectedRoute.tsx`.
- `pages/auth/` — `LoginPage.tsx`, `RegisterPage.tsx`.
- `pages/settings/SettingsPage.tsx` — profile, timezone, theme, daily study goal.
- `pages/dashboard/DashboardShellPage.tsx` — minimal authenticated landing shell (links to enabled routes; no fake metrics).
- `app/router/index.tsx` — route definitions matching Blueprint §7.1 (hide or clearly mark unbuilt items — no dead buttons).

## 7. Ordered Task Checklist

- [ ] Add JWT and cookie env vars to `apps/api/.env.example` and `config/env.ts`.
- [ ] Add shared auth/user types and Zod validation schemas.
- [ ] Create Mongoose models & indexes (`users`, `userProfiles`, `refreshTokens`, `workspaces`, `workspaceMembers`).
- [ ] Implement password hashing and token hashing/signing utilities.
- [ ] Implement transactional registration service creating user + profile + personal workspace.
- [ ] Implement login, refresh rotation (+ reuse detection), logout, and `/auth/me`.
- [ ] Implement `requireAuth`, `requireRole`, `authRateLimiter`, and CSRF guard.
- [ ] Implement `/users/me` and `/users/me/settings` endpoints.
- [ ] Build frontend `authStore`, Axios/fetch single-flight refresh client, and `ProtectedRoute`.
- [ ] Build Login and Register pages with inline validation, loading, and error states.
- [ ] Build responsive `AppLayout` (persistent desktop sidebar, mobile drawer, top bar, profile menu, theme toggle).
- [ ] Build Settings page (profile, timezone selector, theme, daily study goal).
- [ ] Write API integration tests + frontend protected route tests.
- [ ] Update `docs/implementation-status.md` and `docs/security.md`.

## 8. Verification Plan

- **Integration tests (Supertest + test DB):**
  - Register creates user, profile, workspace, and workspace member atomically.
  - Duplicate email rejected safely.
  - Login returns access token and sets HttpOnly refresh cookie.
  - Refresh rotates token; replaying the old refresh token revokes the token family and returns `401`.
  - Logout revokes token and clears cookie.
  - Disabled user is rejected by `requireAuth`.
  - Protected route rejects missing/expired/invalid JWT.
  - Cross-user `users/me` / workspace isolation check.
- **Frontend tests (RTL):**
  - Unauthenticated visit to `/dashboard` redirects to `/login`.
  - Login form submits and navigates to `/dashboard`.
  - Sidebar collapses cleanly on narrow viewport and has accessible labels.

## 9. Acceptance Criteria (Definition of Done)

- [ ] User can register, log in, refresh silently, and log out.
- [ ] Personal workspace is automatically created on registration.
- [ ] Refresh token is never exposed to JavaScript (`HttpOnly` cookie).
- [ ] Access token is kept in memory only (not `localStorage`).
- [ ] Protected API endpoints reject unauthenticated or disabled users.
- [ ] Responsive sidebar, top bar, theme toggle, and basic Settings persist across reload.
- [ ] Zero dead placeholder navigation buttons.

## 10. Handoff to Phase 03

Next: [phase-03-learning-catalogue-dsa.md](./phase-03-learning-catalogue-dsa.md) — Learning paths, modules, topics, structured lessons, idempotent DSA seed, and lesson reader UI (completes Sprint 1 vertical slice).
