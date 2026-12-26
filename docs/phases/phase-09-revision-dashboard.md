# Phase 09 — Revision Engine, Dashboard, and Basic Analytics

- **Release Target:** MVP
- **Prerequisites:** [Phase 04](./phase-04-learning-progress.md), [Phase 07](./phase-07-problems-submissions.md), [Phase 08](./phase-08-calendar-study-sessions.md)
- **Status:** Not Started
- **Blueprint Ref:** §7.1–§7.3, §9.19, §9.21, §12.8–§12.9, §13.6, §18, §21 (Phase 9)

---

## 1. Objective

Complete the MVP learning loop by delivering the **spaced revision engine** (`/revision`), **real server-derived Dashboard** (`/dashboard`), **basic Analytics charts** (`/analytics`) powered by Recharts, and the **top-bar global search** endpoint (`GET /api/v1/search`) — ensuring **zero fabricated statistics**.

## 2. Scope & Non-Goals

- **In scope:** `revisionTasks`, `revisionHistory`, `userActivities`, revision interval scheduling (`1 / 3 / 7 / 14 / 30+` days), auto-generation of initial revision task on topic completion (idempotent), Revision Center UI, Dashboard summary API + widgets, basic Analytics overview/activity/path charts, global search endpoint.
- **Out of scope:** Complex ML/SM-2 adaptive recommender, email/SMS revision reminders, team analytics, exportable PDF reports.

## 3. Key Design Decisions

- **Revision interval calculator (pure server function):**
  - `difficult` → `1 day`
  - `medium` → `3 days`
  - `easy` → `7 days`
  - `very_easy` → `14 days`
  - Repeated consecutive successful revisions (`easy`/`very_easy`) progressively extend intervals (e.g., `14 → 30 → 45 → 60` days, capped reasonably).
- **Never reset original topic completion:** Completing or having an overdue revision task does **not** reset `learningProgress.status` or `completedAt`.
- **Add `workspaceId` & timestamps to `revisionHistory` (resolves Blueprint §9.19 gap):** Keeps ownership consistent across all private collections.
- **Duplicate-free revision generation:** Prevent duplicate `pending` revision tasks for the same `(userId, topicId)` or `(userId, problemId)` using a partial unique index or transactional upsert.
- **Timezone-accurate metric definitions (Blueprint §18.2):**
  - **Problems solved:** Distinct `problemId` with ≥1 `accepted` submission by the user.
  - **Study minutes today / this week:** Sum of `durationMinutes` from `status: "completed"` `studySessions` grouped in `userProfiles.timezone` local calendar dates.
  - **Streak:** Consecutive local calendar days (ending today or yesterday if today isn't over yet) with ≥1 qualifying activity (completed calendar task **or** ≥15 min completed study session **or** accepted submission). Clearly document rule in UI tooltip.
  - **Active learning paths:** Count of `learningEnrollments` with `status: "active"`.
- **Top-bar Search (`GET /api/v1/search`):** Searches owned notes + published topics/paths/problems with ownership/publication filters (resolves Blueprint §7.2 gap).

## 4. Data Models & Indexes

### `revisionTasks`
- `userId`, `workspaceId`, `topicId?`, `problemId?`, `sourceProgressId?`, `dueAt: Date`, `status: "pending" | "completed" | "skipped"`, `intervalDays: number`, `repetitionCount: number` (default `0`), timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, status: 1, dueAt: 1 }`, `{ userId: 1, topicId: 1, dueAt: 1 }`, partial unique `{ userId: 1, topicId: 1 }` where `{ status: "pending", topicId: { $exists: true } }`.

### `revisionHistory` *(updated with `workspaceId` + timestamps)*
- `userId`, `workspaceId`, `revisionTaskId`, `difficultyRating: "difficult" | "medium" | "easy" | "very_easy"`, `completedAt: Date`, `nextDueAt?: Date`, `notes?`, timestamps.
- Indexes: `{ userId: 1, revisionTaskId: 1, completedAt: -1 }`.

### `userActivities`
- `userId`, `workspaceId`, `activityType`, `referenceType?`, `referenceId?`, `metadata?` (never source code or note contents), `createdAt: Date`.
- Indexes: `{ userId: 1, createdAt: -1 }`, `{ userId: 1, activityType: 1, createdAt: -1 }`.

## 5. API Endpoints

All require `requireAuth` and owner/workspace scoping.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/revision/tasks` | List due/overdue/upcoming/completed revision tasks (`?status=`, `?bucket=due\|upcoming\|all`) |
| `POST` | `/api/v1/revision/tasks` | Manually schedule revision task (idempotent if pending task exists for same topic/problem) |
| `POST` | `/api/v1/revision/tasks/:id/complete` | Record rating in `revisionHistory`, mark current task completed, schedule next due task |
| `POST` | `/api/v1/revision/tasks/:id/skip` | Mark task skipped (does not break history) |
| `GET` | `/api/v1/dashboard/summary` | All Dashboard widgets in one response (real DB aggregations) |
| `GET` | `/api/v1/analytics/overview` | Totals, streaks, difficulty breakdown of solved problems |
| `GET` | `/api/v1/analytics/activity` | Daily study minutes & completed counts series (`?days=7\|30\|90`, timezone-grouped) |
| `GET` | `/api/v1/analytics/learning-paths` | Completion % and topic counts per enrolled/published path |
| `GET` | `/api/v1/search` | *(Added)* Global quick search (`?q=`, max 5 results per group: paths, topics, problems, notes) |

## 6. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/revision.ts`, `analytics.ts`, `search.ts`.
- `packages/validation/src/revision.ts`, `analytics.ts`, `search.ts`.

### Backend (`apps/api/src/`)
- `modules/revision/` — `revisionTask.model.ts`, `revisionHistory.model.ts`, `revisionScheduler.ts` (pure interval logic), `revision.service.ts`, `revision.controller.ts`, `revision.routes.ts`, `revision.test.ts`.
- `modules/dashboard/` — `dashboard.service.ts`, `dashboard.controller.ts`, `dashboard.routes.ts`.
- `modules/analytics/` — `userActivity.model.ts`, `analytics.service.ts`, `analytics.controller.ts`, `analytics.routes.ts`, `analytics.test.ts`.
- `modules/search/` — `search.service.ts`, `search.controller.ts`, `search.routes.ts`.
- Hook Phase 04 `progress.service.ts` to auto-create initial `revisionTask` (idempotent, due +1 day or +3 days) when a topic reaches `completed`.

### Frontend (`apps/web/src/`)
- `services/revisionApi.ts`, `analyticsApi.ts`, `searchApi.ts`.
- `components/revision/` — `RevisionQueueList.tsx`, `RevisionRatingDialog.tsx`.
- `components/dashboard/` — `ContinueLearningCard.tsx`, `MetricCard.tsx`, `TodayTasksCard.tsx`, `OverdueTasksCard.tsx`, `WeeklyActivityChart.tsx` (Recharts).
- `components/analytics/` — `StudyMinutesChart.tsx`, `PathProgressChart.tsx`, `ProblemDifficultyChart.tsx`.
- `components/layout/GlobalSearchDialog.tsx` (`Ctrl+K` / `Cmd+K` accessible search wired to TopBar).
- `pages/revision/RevisionPage.tsx`.
- `pages/dashboard/DashboardPage.tsx` (replaces Phase 02 shell).
- `pages/analytics/AnalyticsPage.tsx`.

## 7. Ordered Task Checklist

- [ ] Install `recharts` in `apps/web`.
- [ ] Add shared revision, analytics, dashboard, and search DTOs/schemas.
- [ ] Create `revisionTasks`, `revisionHistory`, and `userActivities` models + indexes.
- [ ] Implement `revisionScheduler.ts` pure function and unit tests.
- [ ] Implement revision CRUD/complete/skip APIs (transactional complete + next task creation).
- [ ] Wire idempotent initial revision task generation when a topic reaches `completed`.
- [ ] Implement `dashboard/summary` and `analytics/*` MongoDB aggregations respecting `userProfiles.timezone`.
- [ ] Implement `GET /api/v1/search` and TopBar `GlobalSearchDialog` (`Ctrl+K`).
- [ ] Build `RevisionPage` with due/upcoming/history tabs and rating modal.
- [ ] Build `DashboardPage` with all 9 Blueprint §7.3 widgets and clean first-use empty states.
- [ ] Build `AnalyticsPage` with responsive Recharts visualizations (with accessible empty states/tables).
- [ ] Write unit tests (revision intervals, streak calculation across DST/midnight boundaries) and integration tests (no duplicate revision tasks, accurate dashboard metrics, search isolation).
- [ ] Update `docs/implementation-status.md`.

## 8. Verification Plan

- **Unit tests:**
  - `revisionScheduler`: difficult/medium/easy/very_easy + progressive extension + cap.
  - Streak calculator: midnight boundary in `Asia/Kolkata` vs. `UTC`, gap day breaks streak, active today keeps streak.
- **Integration tests:**
  - Completing the same topic twice does not create duplicate pending revision tasks.
  - Completing a revision task records `revisionHistory`, schedules the next task, and keeps `learningProgress.status === "completed"`.
  - Dashboard metrics exactly match seeded test DB records (`problems solved`, `study minutes`, `overdue tasks`, `revision due`).
  - Global search never returns another user's notes or draft content.

## 9. Acceptance Criteria (Definition of Done)

- [ ] Revision tasks generate without duplicates and reschedule based on user rating.
- [ ] Revision dues never undo original topic completion.
- [ ] Every Dashboard widget and Analytics chart displays real server-computed data (zero hardcoded stats).
- [ ] Timezone-sensitive metrics (today, week, streak) use `userProfiles.timezone`.
- [ ] First-use empty states guide new users cleanly to enroll in DSA / create their first task.
- [ ] Global search works across paths, topics, problems, and owned notes.

## 10. Handoff to Phase 10

Next: [phase-10-interviews-production.md](./phase-10-interviews-production.md) — Interview question bank, MCQ/timed assessments, mock interview tracking, security audit, backups, and production deployment.
