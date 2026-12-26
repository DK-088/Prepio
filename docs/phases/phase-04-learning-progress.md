# Phase 04 — Learning Progress and Enrollments

- **Release Target:** MVP
- **Prerequisites:** [Phase 03](./phase-03-learning-catalogue-dsa.md)
- **Status:** Not Started
- **Blueprint Ref:** §2.4, §9.10–§9.11, §10.5, §12.3, §13.5, §21 (Phase 4)

---

## 1. Objective

Enable users to enroll in learning paths and track topic-level learning activities with **strictly server-calculated completion percentages**. Ensure progress is private per user/workspace and reflected across Roadmaps, Path Detail, and Topic Learning pages.

## 2. Scope & Non-Goals

- **In scope:** `learningEnrollments`, `learningProgress`, server-side progress calculation policy, enrollment endpoint, progress read/update endpoints, activity checklist UI on Topic page, progress bars on Roadmaps & Path Detail pages, `userActivities` lightweight event logging (or minimal helper shared with later phases).
- **Out of scope:** Automatic completion from merely opening a lesson (§2.4), client-submitted `completionPercentage`, automatic problem-based `problems` gating until Phase 07 (hook the policy cleanly so Phase 07 plugs in), spaced revision scheduling (Phase 09).

## 3. Key Design Decisions

- **Reconciled activity weights (resolves Blueprint §9.11 vs. §13.5 mismatch):**
  Total = **100%** across all 6 boolean fields in `learningProgress.activities`:

  | Activity | Weight |
  |---|---|
  | `concept` | 20% |
  | `examples` | 15% |
  | `coding` | 20% |
  | `problems` | 30% |
  | `notes` | 10% |
  | `revision` | 5% |

  Store weights in a single server configuration constant (`PROGRESS_ACTIVITY_WEIGHTS`) so future changes stay centralized.
- **No reset on revision due:** Topic `status` transitions are:
  - `not_started` (0% completed activities)
  - `in_progress` (>0% and <100%)
  - `completed` (100% — or meets configured completion policy; records `completedAt` once)
  - *(Do **not** overwrite `completed` with `needs_revision` when a revision task becomes due; expose revision-due status separately from `revisionTasks` in Phase 09 per Blueprint §13.6.)*
- **Server-only calculation:** `PUT /topics/:topicId/progress` accepts **only** `{ activities: Partial<Record<ActivityKey, boolean>> }` (Zod `.strict()` rejects `completionPercentage`, `status`, `userId`, `workspaceId`).
- **Auto-enrollment option:** Explicitly enrolling via `POST /learning-paths/:pathId/enroll` creates/activates `learningEnrollments`; updating progress on a topic also ensures the parent path enrollment exists if desired (or keeps explicit enrollment button clear in UI).
- **Opening a lesson never marks it complete.** It may optionally leave status untouched until the learner explicitly toggles an activity.

## 4. Data Models & Indexes

### `learningEnrollments`
- `userId`, `workspaceId`, `learningPathId`, `status: "active" | "paused" | "completed" | "archived"`, `startedAt`, `completedAt?`, timestamps.
- Indexes: unique `{ userId: 1, learningPathId: 1 }`, `{ workspaceId: 1, userId: 1, status: 1 }`.

### `learningProgress`
- `userId`, `workspaceId`, `learningPathId`, `topicId`, `status: "not_started" | "in_progress" | "completed"`, `activities: { concept, examples, coding, problems, notes, revision }` (all booleans, default `false`), `completionPercentage` (0–100), `startedAt?`, `completedAt?`, `lastStudiedAt?`, timestamps.
- Indexes: unique `{ userId: 1, topicId: 1 }`, `{ userId: 1, workspaceId: 1, status: 1 }`, `{ userId: 1, learningPathId: 1 }`.

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/v1/learning-paths/:pathId/enroll` | Create or reactivate enrollment for current user/workspace |
| `PATCH` | `/api/v1/learning-paths/:pathId/enrollment` | Optional: pause/archive enrollment |
| `GET` | `/api/v1/learning/progress` | Current user's progress summaries (filterable by `?learningPathId=` / `?status=`) |
| `GET` | `/api/v1/learning-paths/:slug/progress` | Aggregated path progress + per-module/topic completion for current user |
| `PUT` | `/api/v1/topics/:topicId/progress` | Toggle activity booleans; server recomputes `completionPercentage`, `status`, `startedAt`, `completedAt`, `lastStudiedAt` |

*(Also accept slug lookup on `POST /learning-paths/:pathId/enroll` cleanly or ensure frontend always passes `path.id` from path detail DTO.)*

## 6. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/progress.ts` — `TopicActivityKey`, `TopicActivities`, `LearningProgressDTO`, `PathProgressSummaryDTO`, `EnrollmentDTO`, `PROGRESS_ACTIVITY_WEIGHTS`.
- `packages/validation/src/progress.ts` — strict `updateTopicProgressSchema`, `progressQuerySchema`.

### Backend (`apps/api/src/`)
- `modules/learning/` (or `modules/progress/`):
  - `learningEnrollment.model.ts`
  - `learningProgress.model.ts`
  - `progressCalculator.ts` — pure function computing percentage & status from activities + weights.
  - `progress.service.ts`, `progress.controller.ts`, `progress.routes.ts`, `progress.test.ts`.
- Enrich learning path/topic read responses or compose via dedicated progress queries on the frontend with TanStack Query.

### Frontend (`apps/web/src/`)
- `services/progressApi.ts` — hooks for enroll, path progress, topic progress update (with optimistic UI rollback on error).
- `components/learning/TopicProgressCard.tsx` — interactive activity checklist with server weight labels, overall progress bar, save/error state.
- `components/roadmap/ProgressBar.tsx` — accessible linear progress indicator (uses text % + label, not color alone).
- Update `RoadmapsPage.tsx`, `LearningPathDetailPage.tsx`, and `TopicLearningPage.tsx` to show live progress and "Enroll / Continue" actions.

## 7. Ordered Task Checklist

- [ ] Add `PROGRESS_ACTIVITY_WEIGHTS` and progress DTOs/schemas to shared packages.
- [ ] Create `learningEnrollments` and `learningProgress` Mongoose models with unique compound indexes.
- [ ] Implement pure `progressCalculator.ts` (server-side calculation + unit tests).
- [ ] Implement enroll, list progress, path summary, and topic activity update APIs with ownership filters.
- [ ] Reject unknown/forbidden fields (like client-supplied `completionPercentage` or `userId`) via strict Zod schema.
- [ ] Integrate Enroll button and path/module progress bars in Roadmaps and Path Detail UI.
- [ ] Add interactive `TopicProgressCard` checklist on `TopicLearningPage`.
- [ ] Verify opening a lesson page does **not** mutate progress.
- [ ] Add unit & integration tests (including cross-user isolation).
- [ ] Update `docs/implementation-status.md`.

## 8. Verification Plan

- **Unit tests:** `progressCalculator` for 0%, partial, 100%, idempotent `completedAt`, toggling back from 100% to partial.
- **Integration tests:**
  - Client sending `{ completionPercentage: 100 }` gets `400 VALIDATION_ERROR` (or strictly stripped/rejected).
  - User A's progress update does not affect User B's progress on the same topic.
  - Duplicate enrollment calls are idempotent (unique index safe).
  - Unpublished/nonexistent `topicId` returns `404`.
  - Progress persists across page refresh.

## 9. Acceptance Criteria (Definition of Done)

- [ ] User can enroll in DSA and see path/module/topic progress bars.
- [ ] Server owns and computes `completionPercentage` from the 6 activity weights.
- [ ] Toggling activities persists across refresh and updates parent path summary.
- [ ] User progress is completely isolated per user/workspace.
- [ ] Opening a lesson alone does not mark any activity complete.

## 10. Handoff to Phase 05

Next: [phase-05-notes-notebooks.md](./phase-05-notes-notebooks.md) — Personal notebooks and TipTap notes with debounced autosave and topic linking.
