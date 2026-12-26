# PrepPilot — Production Deployment & Operations Runbook

## 1. Environment Separation

Maintain **separate** databases, JWT secrets, and hosting configs for:
- `development`
- `staging`
- `production`

Never commit real `.env` files. Use your hosting provider's secret manager.

## 2. Required Production Environment Variables

### Backend (`apps/api`)
- `NODE_ENV=production`
- `PORT=5000` (or platform-assigned)
- `MONGODB_URI=mongodb+srv://...` (MongoDB Atlas or managed replica set — **required** for multi-document transactions)
- `CLIENT_URL=https://app.yourdomain.com` (strict CORS origin)
- `JWT_ACCESS_SECRET` (random, min 32 chars)
- `JWT_REFRESH_SECRET` (different random secret, min 32 chars)
- `ACCESS_TOKEN_TTL=15m`
- `REFRESH_TOKEN_TTL_DAYS=7`
- `EXECUTION_PROVIDER=judge0` (Note: `mock` is **strictly blocked** at startup in production)
- `JUDGE0_BASE_URL=https://...`
- `JUDGE0_API_KEY=...`
- `LOG_LEVEL=info`

### Frontend (`apps/web`)
- `VITE_API_BASE_URL=https://api.yourdomain.com/api/v1`

*(Only public configuration belongs in `VITE_*` variables.)*

## 3. Build & Release Steps

1. Run verification pipeline:
   ```bash
   npm ci
   npm run typecheck
   npm run lint
   npm run test
   npm run build
   ```
2. Deploy `apps/web/dist` as static assets to your web host / CDN (HTTPS enforced).
3. Deploy `apps/api` (`node dist/server.js`) behind HTTPS.
4. Run idempotent content seed deliberately when releasing new catalogue content:
   ```bash
   npm run seed
   ```

## 4. Health Monitoring

- **Liveness:** `GET /api/v1/health` → `200 OK`
- **Readiness:** `GET /api/v1/health/ready` → `200 OK` when MongoDB is connected, `503` otherwise

Configure uptime alerting against `/api/v1/health/ready`.

## 5. Backup & Restore Runbook

- **MongoDB Atlas:** Enable continuous/scheduled daily snapshots with at least 14–30 day retention.
- **Self-managed backup (`mongodump`):**
  ```bash
  mongodump --uri="$MONGODB_URI" --archive=preppilot-backup-$(date +%F).gz --gzip
  ```
- **Restore verification (test periodically against staging, never prod first):**
  ```bash
  mongorestore --uri="$STAGING_MONGODB_URI" --archive=preppilot-backup-YYYY-MM-DD.gz --gzip --drop
  ```

## 6. Security Checklist Before Go-Live

- [ ] HTTPS enabled on both web and API origins.
- [ ] `Secure` + `HttpOnly` + `SameSite=Lax` refresh cookies verified.
- [ ] `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET` rotated per environment.
- [ ] `EXECUTION_PROVIDER` is `judge0` or `disabled` (never `mock`).
- [ ] Zero `eval`, `new Function`, `vm`, or `child_process` calls in `apps/api`.
- [ ] Hidden test cases (`hiddenTestCaseSets`) and quiz answer keys (`correctOption`) never exposed before submission.
- [ ] Logs never contain passwords, JWTs, cookies, note bodies, or full submitted source code.
