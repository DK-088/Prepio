# Phase 06 — Monaco IDE and Secure JavaScript Execution

- **Release Target:** MVP
- **Prerequisites:** [Phase 02](./phase-02-auth-shell.md), [Phase 03](./phase-03-learning-catalogue-dsa.md)
- **Status:** Not Started
- **Blueprint Ref:** §4.3, §5.1, §9.14, §12.4–§12.5, §14, §19.3, §21 (Phase 6), §23

---

## 1. Objective

Build the browser-based **Monaco Editor** workspace (`/ide`) with JavaScript support, custom stdin/stdout/stderr panels, saved code snippets, and a **pluggable, isolated code-execution adapter** (`CodeExecutionProvider`) with strict size, timeout, and rate limits. **Never execute arbitrary user code inside the Express process.**

## 2. Scope & Non-Goals

- **In scope:** Monaco IDE layout, JS starter template, stdin/output/error/metrics panels, reset code, `codeSnippets` CRUD, `codeRuns` persistence for polling, `CodeExecutionProvider` interface, Judge0 HTTP adapter, rate limiting, source/stdin limits, timeout normalization.
- **Out of scope:** Coding problem grading / hidden test cases (Phase 07), multi-language execution beyond JavaScript (Python is V2), custom sandbox/compiler infrastructure, collaborative live coding.

## 3. Key Design Decisions

- **No in-process execution (hard rule):** Never use `eval`, `new Function`, `vm`, `worker_threads`, or `child_process` on user code in `apps/api`.
- **Execution provider strategy (addresses Windows local dev):**
  - `EXECUTION_PROVIDER=judge0` — uses Judge0 REST API (`JUDGE0_BASE_URL`, optional `JUDGE0_API_KEY` / RapidAPI header config) behind `Judge0ExecutionProvider`. Supports server-side polling (no public webhook/ngrok required for localhost).
  - `EXECUTION_PROVIDER=disabled` — returns explicit `503 EXECUTION_PROVIDER_ERROR` ("Code execution is not configured") so the IDE and snippet editor remain usable without faking execution.
  - `EXECUTION_PROVIDER=mock` *(optional test/dev-only adapter, strictly rejected by `config/env.ts` when `NODE_ENV=production`)* — for automated integration tests and offline UI development, clearly flagged in the UI response banner as simulated output.
- **`codeRuns` collection (resolves Blueprint §12.5 gap without Redis):**
  Store run status and normalized output in MongoDB with a short TTL (e.g., 24h) so `GET /api/v1/code/runs/:runId` survives retries/reloads without requiring Redis.
- **Limits & security:**
  - Max source code size: `32 KB` (configurable via env).
  - Max stdin size: `16 KB`.
  - Max returned stdout/stderr display size: `64 KB` (truncated with flag).
  - Per-user rate limit on `POST /code/run` (e.g., 10–15 runs / minute).
  - Provider HTTP timeout (e.g., 10s) and normalized error messages (never leak API keys, URLs, or stack traces).
  - Render stdout/stderr strictly as plain text (`<pre>`), never HTML.

## 4. Data Models & Indexes

### `codeRuns` *(added to resolve Blueprint §12.5 gap)*
- `userId`, `workspaceId`, `language`, `sourceCode`, `stdin?`, `executionProvider`, `providerRunId?`, `status: "queued" | "processing" | "completed" | "runtime_error" | "time_limit_exceeded" | "compile_error" | "internal_error"`, `stdout?`, `stderr?`, `compileOutput?`, `exitCode?`, `runtimeMs?`, `memoryKb?`, `truncated?`, `expiresAt` (TTL +24h), timestamps.
- Indexes: `{ userId: 1, createdAt: -1 }`, TTL `{ expiresAt: 1 }` (`expireAfterSeconds: 0`).

### `codeSnippets`
- `userId`, `workspaceId`, `title`, `language`, `sourceCode`, `topicId?`, `problemId?`, timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, updatedAt: -1 }`, `{ userId: 1, topicId: 1 }`.

## 5. API Endpoints

All require `requireAuth` and ownership scoping.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/code/run` | Rate-limited; validates language/size, creates `codeRuns` record, calls adapter, returns `{ runId, status, ... }` (`200` if sync completed or `202` if polling) |
| `GET` | `/api/v1/code/runs/:runId` | Fetches owned run; polls provider if still `queued`/`processing`, persists terminal result |
| `GET` | `/api/v1/code-snippets` | Paginated list of owned snippets (`?topicId=`, `?language=`) |
| `POST` | `/api/v1/code-snippets` | Save new snippet |
| `PATCH` | `/api/v1/code-snippets/:id` | Update owned snippet |
| `DELETE` | `/api/v1/code-snippets/:id` | Delete owned snippet |

## 6. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/ide.ts` — `ExecutionLanguage`, `CodeRunDTO`, `CodeRunStatus`, `CodeSnippetDTO`.
- `packages/validation/src/ide.ts` — `runCodeSchema`, `createSnippetSchema`, `updateSnippetSchema`, `snippetsQuerySchema`.

### Backend (`apps/api/src/`)
- `config/env.ts` — add `EXECUTION_PROVIDER` (`"judge0" | "disabled" | "mock"`), `JUDGE0_BASE_URL`, `JUDGE0_API_KEY`, `JUDGE0_LANGUAGE_JS_ID` (verify against target Judge0 instance `/languages`), `MAX_SOURCE_BYTES`, `MAX_STDIN_BYTES`.
- `services/execution/` — `CodeExecutionProvider.ts` (interface), `Judge0ExecutionProvider.ts`, `DisabledExecutionProvider.ts`, `MockExecutionProvider.ts` (dev/test only), `executionFactory.ts`.
- `modules/ide/` — `codeRun.model.ts`, `codeSnippet.model.ts`, `ide.service.ts`, `ide.controller.ts`, `ide.routes.ts`, `ide.test.ts`.
- `middleware/rateLimit.ts` — add `codeExecutionRateLimiter` keyed by `req.user.id`.

### Frontend (`apps/web/src/`)
- `services/ideApi.ts` — run mutation, run polling query (`refetchInterval` stops on terminal state / max attempts), snippet CRUD hooks.
- `components/editor/` — `CodeEditorPanel.tsx` (`@monaco-editor/react`, synced dark/light theme, font size, tab size, word wrap), `ExecutionInputPanel.tsx`, `ExecutionOutputPanel.tsx`, `SnippetDrawer.tsx`, `EditorToolbar.tsx` (`Run`, `Reset`, `Save`, `Load`, `Settings`).
- `pages/ide/IdePage.tsx` — responsive split-pane workspace.

## 7. Ordered Task Checklist

- [ ] Install `@monaco-editor/react` (web) and add env config (api).
- [ ] Add `ide.ts` shared types and Zod validation with byte-size limits.
- [ ] Create `CodeExecutionProvider` interface + `Judge0ExecutionProvider` + `DisabledExecutionProvider` + test-only `MockExecutionProvider`.
- [ ] Block `EXECUTION_PROVIDER=mock` in production startup check (`config/env.ts`).
- [ ] Create `codeRuns` (with TTL) and `codeSnippets` Mongoose models and indexes.
- [ ] Implement `/code/run`, `/code/runs/:runId`, and `/code-snippets` CRUD APIs with per-user rate limiting.
- [ ] Verify structured logs never log full `sourceCode`, `stdin`, or `JUDGE0_API_KEY`.
- [ ] Build `IdePage` with Monaco editor, JS starter template, stdin, stdout/stderr/metrics tabs, reset confirmation, and snippet save/load drawer.
- [ ] Handle provider timeout, rate-limit (`429`), and unconfigured (`503`) states gracefully.
- [ ] Write unit tests (adapter status mapping, env guard, output truncation) and integration tests (limits, rate limit, ownership).
- [ ] Update `docs/implementation-status.md`.

## 8. Verification Plan

- **Integration tests:**
  - Source code exceeding `32 KB` or stdin exceeding `16 KB` returns `400 VALIDATION_ERROR`.
  - Rapid calls exceeding rate limit return `429 RATE_LIMITED`.
  - User A cannot read User B's `codeRun` or `codeSnippet`.
  - Provider timeout/5xx returns normalized `EXECUTION_PROVIDER_ERROR` without exposing credentials.
  - `NODE_ENV=production` + `EXECUTION_PROVIDER=mock` fails startup validation.
- **Manual/provider check:**
  - Run `console.log("Hello PrepPilot")` and a stdin-reading JS program via configured Judge0 instance; confirm output, runtime, and memory metrics render as plain text.

## 9. Acceptance Criteria (Definition of Done)

- [ ] Monaco IDE loads reliably with JS highlighting and theme sync.
- [ ] Code executes **only** through the isolated provider adapter (never in Express).
- [ ] Custom stdin, stdout, compile/runtime errors, and timeouts render clearly.
- [ ] Execution is rate-limited and size-bounded; credentials stay strictly server-side.
- [ ] Snippets save, load, update, and delete privately per user.

## 10. Handoff to Phase 07

Next: [phase-07-problems-submissions.md](./phase-07-problems-submissions.md) — Coding problems, protected hidden test cases, automated grading harness, submissions history, and solved-status integration.
