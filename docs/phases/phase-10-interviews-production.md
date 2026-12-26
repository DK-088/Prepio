# Phase 10 — Interview Preparation and Production Readiness

- **Release Target:** Version 2 & Production Launch
- **Prerequisites:** [Phase 09](./phase-09-revision-dashboard.md)
- **Status:** Not Started
- **Blueprint Ref:** §3.2, §7.1, §9.20, §12.10, §20.4, §21 (Phase 10), §25, §28

---

## 1. Objective

Expand PrepPilot with **interview preparation modules** (question bank, MCQ quizzes, timed assessments, mock interview tracking), run the **full end-to-end test suite** and **security review**, and prepare **production deployment, backups, monitoring, and operational documentation**.

## 2. Scope & Non-Goals

- **In scope:** `interviewQuestions`, `quizAttempts`, topic-linked question bank UI, MCQ/timed assessment flow, server-side quiz grading (no answer-key leaks), mock interview tracking log, Playwright E2E critical flow, security hardening checklist, deployment configs, backup & restore runbook, operational docs.
- **Out of scope:** SaaS billing/subscriptions, team workspaces, public social profiles, AI mock interviewer (§27). *(Python execution may be evaluated separately as a V2 follow-up behind `CodeExecutionProvider`.)*

## 3. Key Design Decisions

- **Answer-key protection:**
  - `GET /interview-questions` and active `GET /quiz-attempts/:id` **never** return `correctOption`, `answer`, or `explanation` while `status === "in_progress"` (for quiz mode).
  - Study/flashcard mode may reveal answer on explicit user request (`GET /interview-questions/:id/answer`) separate from quiz attempts.
- **Server-side timed quiz enforcement:**
  - Store `startedAt` and `expiresAt` on `quizAttempts`. Reject submissions after `expiresAt + graceWindow` (or auto-finalize with recorded answers).
  - Compute `score` and `isCorrect` exclusively on the server.
- **Separate backup & rollback documentation:** Document MongoDB Atlas scheduled snapshots (or `mongodump`/`mongorestore`) and verify restore procedure against a staging DB.

## 4. Data Models & Indexes

### `interviewQuestions`
- `learningPathId?`, `topicId?`, `question`, `questionType: "technical" | "behavioral" | "mcq" | "coding"`, `difficulty: "easy" | "medium" | "hard"`, `answer?`, `explanation?`, `options?: Array<{ label, text }>`, `correctOption?`, `status: "draft" | "published"`, timestamps.
- Indexes: `{ learningPathId: 1, topicId: 1, questionType: 1, difficulty: 1, status: 1 }`.

### `quizAttempts`
- `userId`, `workspaceId`, `title?`, `questionIds: ObjectId[]`, `responses: Array<{ questionId, selectedOption?, answerText?, isCorrect? }>`, `score?`, `maxScore`, `timeLimitSeconds?`, `startedAt: Date`, `expiresAt?: Date`, `completedAt?: Date`, `status: "in_progress" | "completed" | "abandoned"`, timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, createdAt: -1 }`, `{ userId: 1, status: 1 }`.

### `mockInterviews` *(minimal tracker for §3.2 / Phase 10)*
- `userId`, `workspaceId`, `title`, `interviewType: "dsa" | "system_design" | "frontend" | "backend" | "behavioral"`, `scheduledAt?`, `durationMinutes?`, `selfRating?` (1–5), `strengths?`, `areasToImprove?`, `notes?`, `status: "planned" | "completed" | "cancelled"`, timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, scheduledAt: -1 }`.

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/interview-questions` | Filtered/paginated published question bank (no answer keys / `correctOption` in list) |
| `GET` | `/api/v1/interview-questions/:id/answer` | Explicit reveal of answer/explanation for study mode |
| `POST` | `/api/v1/quiz-attempts` | Start quiz from selected path/topic/difficulty/count/optional time limit |
| `GET` | `/api/v1/quiz-attempts/:id` | Resume owned attempt (strips answer keys while `in_progress`) |
| `POST` | `/api/v1/quiz-attempts/:id/submit` | Submit responses; server grades, calculates score, locks attempt |
| `GET` | `/api/v1/quiz-attempts/:id/result` | Full graded review with correct options & explanations (only when `completed`) |
| `GET` / `POST` / `PATCH` / `DELETE` | `/api/v1/mock-interviews` | Owned mock interview session log |

## 6. Files to Create / Modify

### Shared Packages & Backend
- `packages/shared-types/src/interviews.ts` & `packages/validation/src/interviews.ts`.
- `apps/api/src/modules/interviews/` — models, repository, service, controller, routes, tests.
- `content/dsa/interview-questions.json` — initial curated original question bank (technical + MCQ).
- Extend `scripts/seed.ts` for idempotent interview question import.

### Frontend (`apps/web/src/`)
- `services/interviewsApi.ts`.
- `components/interviews/` — `QuestionBankList.tsx`, `QuizRunner.tsx` (countdown timer, keyboard navigation), `QuizResultReview.tsx`, `MockInterviewLog.tsx`.
- `pages/interviews/InterviewsPage.tsx` (tabs: Question Bank, Quizzes, Mock Interviews).

### Testing, Security & Ops
- `e2e/mvp-flow.spec.ts` (Playwright) covering Blueprint §20.4 steps 1–13:
  1. Register → 2. Dashboard → 3. DSA Roadmap → 4. Arrays → 5. Open lesson → 6. Mark concept complete → 7. Create note → 8. Open practice problem → 9. Run JS → 10. Submit solution → 11. Create calendar task → 12. Complete task → 13. Confirm dashboard & progress update.
- `docs/` — finalize `requirements.md`, `architecture.md`, `database.md`, `api.md` (with Swagger/OpenAPI spec at `/api/v1/docs` in non-prod or protected prod), `security.md`, and `deployment.md` (backup/restore runbook).

## 7. Ordered Task Checklist

### Interview Module
- [ ] Add shared interview/quiz/mock types and Zod validation.
- [ ] Create `interviewQuestions`, `quizAttempts`, and `mockInterviews` models + indexes.
- [ ] Seed initial original DSA technical + MCQ interview questions idempotently.
- [ ] Implement question bank, quiz lifecycle, server grading, and mock interview CRUD APIs.
- [ ] Build `InterviewsPage` with Question Bank, Timed Quiz Runner, Result Review, and Mock Interview tracker.
- [ ] Add unit & integration tests (no answer leak before submit, timer expiry, ownership).

### Quality & Security Hardening
- [ ] Set up Playwright and automate Blueprint §20.4 critical MVP E2E flow.
- [ ] Verify OpenAPI / Swagger documentation accurately matches implemented routes.
- [ ] Security audit pass:
  - `npm audit` clean of high/critical vulnerabilities (or documented mitigations).
  - CORS locked to production frontend origin; HTTPS enforced; `Secure` + `HttpOnly` cookies verified.
  - Rate limiting verified on auth, code run, and submit routes.
  - No secrets, passwords, tokens, note bodies, or source code in logs or git history.
  - Every private query audited for `userId` + `workspaceId` scoping.
  - No `eval`/`Function`/`vm`/child processes anywhere in `apps/api`.
- [ ] Accessibility pass: keyboard nav, focus trap in modals, contrast, `aria-label` on icon buttons, reduced-motion respect.

### Production Readiness
- [ ] Configure frontend static build + CDN deployment (e.g., Vercel / Netlify / Cloudflare Pages).
- [ ] Configure API deployment with managed secret store and separate dev/staging/prod DBs.
- [ ] Configure MongoDB Atlas (or managed replica set) automated backups and verify a test restore.
- [ ] Configure structured log aggregation, uptime health monitor (`/api/v1/health/ready`), and error alerting.
- [ ] Write `docs/deployment.md` covering env vars, migrations/seeding, backup/restore, and rollback steps.
- [ ] Complete final Blueprint §28 MVP Acceptance Checklist and update `docs/implementation-status.md`.

## 8. Acceptance Criteria (Definition of Done)

- [ ] Interview questions filter cleanly by learning path/topic/difficulty without leaking answers prematurely.
- [ ] Timed quizzes enforce server timestamps, grade accurately, and store history per user.
- [ ] Playwright E2E MVP flow passes end-to-end.
- [ ] Security checklist passes with zero unaddressed high-risk issues.
- [ ] Production environment uses isolated secrets, HTTPS, backups (tested restore), and monitoring.
- [ ] Operational runbook (`docs/deployment.md`) is complete and accurate.
