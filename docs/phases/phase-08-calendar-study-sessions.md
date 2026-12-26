# Phase 08 — Calendar and Study Sessions

- **Release Target:** MVP
- **Prerequisites:** [Phase 03](./phase-03-learning-catalogue-dsa.md), [Phase 04](./phase-04-learning-progress.md)
- **Status:** Not Started
- **Blueprint Ref:** §2.4, §7.1, §9.17–§9.18, §12.7, §13.1–§13.4, §21 (Phase 8)

---

## 1. Objective

Implement the flexible study calendar powered by **FullCalendar** (`/calendar`) with month, week, day, and agenda views, task creation/editing/rescheduling/cancellation, strict UTC-to-timezone handling, and server-validated study session timer tracking.

## 2. Scope & Non-Goals

- **In scope:** `calendarTasks`, `studySessions`, calendar CRUD + complete/cancel endpoints, active session resume endpoint, FullCalendar drag/drop rescheduling, overdue task visibility, linking tasks to paths/topics/problems, "Schedule Study" shortcut from Topic Learning page, study session start/stop/discard timer.
- **Out of scope:** External calendar sync (Google/Outlook), recurring CRON-generated task series, auto-completing overdue tasks, team shared calendars, push notifications/emails.

## 3. Key Design Decisions

- **UTC storage + user timezone display:** Store all `scheduledStart`, `scheduledEnd`, `startedAt`, `endedAt`, and `completedAt` as BSON `Date` (UTC). Format and select dates in the user's configured `userProfiles.timezone` (e.g., `Asia/Kolkata`), handling DST transitions cleanly.
- **Never auto-complete or auto-delete overdue tasks:** Tasks with `status` in `["pending", "in_progress"]` and `scheduledStart < now` remain visible and are surfaced as overdue.
- **Single active study session guard (resolves Blueprint §9.18):**
  Enforce with a **partial unique index**:
  `{ userId: 1 }` with `{ unique: true, partialFilterExpression: { status: "active" } }`.
  Also add `GET /api/v1/study-sessions/active` so the UI timer restores seamlessly after page reload.
- **Server-calculated session duration:** On `POST /study-sessions/:id/stop`, compute `durationMinutes` from `(endedAt - startedAt)` on the server, clamping unreasonable orphaned durations (e.g., cap or flag > 12h sessions for user review/discard).
- **Duplicate scheduling protection:** Support optional `clientRequestId` / idempotency header on `POST /calendar/tasks` so double-clicks or retries don't create duplicate tasks.
- **Invalid range validation:** Reject `scheduledEnd <= scheduledStart` and non-positive `estimatedMinutes`.

## 4. Data Models & Indexes

### `calendarTasks`
- `userId`, `workspaceId`, `title`, `description?`, `taskType: "learn" | "read" | "coding" | "notes" | "revision" | "mock_interview" | "custom"`, `learningPathId?`, `topicId?`, `problemId?`, `scheduledStart: Date`, `scheduledEnd?: Date`, `estimatedMinutes: number`, `actualMinutes: number` (default `0`), `priority: "low" | "medium" | "high"`, `status: "pending" | "in_progress" | "completed" | "cancelled"`, `completedAt?`, `clientRequestId?`, timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, scheduledStart: 1 }`, `{ userId: 1, status: 1, scheduledStart: 1 }`, `{ userId: 1, topicId: 1 }`, unique sparse `{ userId: 1, clientRequestId: 1 }`.

### `studySessions`
- `userId`, `workspaceId`, `learningPathId?`, `topicId?`, `calendarTaskId?`, `startedAt: Date`, `endedAt?: Date`, `durationMinutes?: number`, `notes?`, `status: "active" | "completed" | "discarded"`, timestamps.
- Indexes: unique partial `{ userId: 1 }` (`status: "active"`), `{ userId: 1, startedAt: -1 }`, `{ userId: 1, calendarTaskId: 1 }`.

## 5. API Endpoints

All require `requireAuth` and owner/workspace filtering.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/calendar/tasks` | List tasks in date range (`?start=`, `?end=`, `?learningPathId=`, `?topicId=`, `?taskType=`, `?status=`, `?overdue=true`) |
| `POST` | `/api/v1/calendar/tasks` | Create task (validates dates, durations, optional referenced IDs) |
| `GET` | `/api/v1/calendar/tasks/:id` | Get owned task |
| `PATCH` | `/api/v1/calendar/tasks/:id` | Edit or reschedule task |
| `POST` | `/api/v1/calendar/tasks/:id/complete` | Mark task completed (records `completedAt`) |
| `POST` | `/api/v1/calendar/tasks/:id/cancel` | Cancel task (does not delete history) |
| `GET` | `/api/v1/study-sessions/active` | *(Added)* Return current active session if any |
| `POST` | `/api/v1/study-sessions/start` | Start session (returns `409` if one is already active) |
| `POST` | `/api/v1/study-sessions/:id/stop` | Stop session, compute `durationMinutes`, increment linked task `actualMinutes` atomically |
| `POST` | `/api/v1/study-sessions/:id/discard` | Discard accidental/abandoned active session |

## 6. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/calendar.ts` — `CalendarTaskDTO`, `TaskType`, `TaskStatus`, `TaskPriority`, `StudySessionDTO`.
- `packages/validation/src/calendar.ts` — `createTaskSchema`, `updateTaskSchema`, `taskQuerySchema`, `startSessionSchema`, `stopSessionSchema`.

### Backend (`apps/api/src/`)
- `utils/dateUtils.ts` — timezone-aware local-day bounds helper (using `date-fns-tz` or native `Intl.DateTimeFormat`).
- `modules/calendar/` — `calendarTask.model.ts`, `studySession.model.ts`, `calendar.service.ts`, `calendar.controller.ts`, `calendar.routes.ts`, `calendar.test.ts`.

### Frontend (`apps/web/src/`)
- `services/calendarApi.ts` — task range queries, create/update/reschedule/complete/cancel mutations (with optimistic rollback on drag failure), study session hooks.
- `components/calendar/` — `StudyCalendar.tsx` (FullCalendar wrapper: month/week/day/agenda), `TaskModal.tsx` (create/edit/complete/cancel), `TaskFilters.tsx`, `OverdueTasksDrawer.tsx`, `StudyTimerWidget.tsx` (compact floating or top-bar active timer).
- `pages/calendar/CalendarPage.tsx`.
- Add "Schedule on Calendar" action button on `TopicLearningPage.tsx`.

## 7. Ordered Task Checklist

- [ ] Install FullCalendar packages (`@fullcalendar/react`, `@fullcalendar/daygrid`, `@fullcalendar/timegrid`, `@fullcalendar/list`, `@fullcalendar/interaction`) and timezone helper.
- [ ] Add shared calendar/study-session types and Zod validation (enforce `scheduledEnd > scheduledStart`).
- [ ] Create `calendarTasks` and `studySessions` Mongoose models with partial unique active-session index.
- [ ] Implement calendar task CRUD, complete, cancel, and overdue filter APIs.
- [ ] Implement study session `active`, `start`, `stop` (updates task `actualMinutes`), and `discard` APIs.
- [ ] Build `CalendarPage` with FullCalendar month/week/day/agenda views configured to user timezone.
- [ ] Implement drag/drop & resize rescheduling with rollback toast on API error.
- [ ] Build `TaskModal` and `TaskFilters` (path, topic, type, status) plus overdue list panel.
- [ ] Build `StudyTimerWidget` syncing with `/study-sessions/active` across reloads.
- [ ] Wire "Add to Calendar" button on `TopicLearningPage`.
- [ ] Write unit tests (date validation, timezone helper) and integration tests (single active session, cross-user isolation, idempotent task create, duration calc).
- [ ] Update `docs/implementation-status.md`.

## 8. Verification Plan

- **Integration tests:**
  - `scheduledEnd <= scheduledStart` returns `400 VALIDATION_ERROR`.
  - Starting a second study session while one is active returns `409 CONFLICT`.
  - Stopping a session computes `durationMinutes` server-side and increments linked task `actualMinutes`.
  - User A cannot read, reschedule, complete, or cancel User B's task or session.
  - Retrying `POST /calendar/tasks` with same `clientRequestId` does not create a duplicate.
- **Manual timezone check:** Switch user timezone between `Asia/Kolkata` and `UTC` (and a DST zone like `America/New_York`); verify stored UTC timestamps render at expected local times.

## 9. Acceptance Criteria (Definition of Done)

- [ ] Month, week, day, and agenda views display real tasks from MongoDB.
- [ ] Creating, editing, drag/drop rescheduling, completing, and cancelling persist across refresh.
- [ ] Overdue incomplete tasks stay visible and are never silently marked complete.
- [ ] Only one active study session exists per user and survives page reload.
- [ ] Invalid date ranges and cross-user requests are rejected.

## 10. Handoff to Phase 09

Next: [phase-09-revision-dashboard.md](./phase-09-revision-dashboard.md) — Spaced revision queue/history, dashboard summary metrics, basic analytics charts, and global search.
