# PrepPilot — Phase Plan Index

> Source of truth: [PrepPilot_Coding_Agent_Blueprint.md](../../PrepPilot_Coding_Agent_Blueprint.md)  
> UI Design System: [ui-consistency.md](../ui-consistency.md)  
> Architecture: Modular monolith (`Express` + `TypeScript` + `Mongoose` + `MongoDB`) and `React` + `Vite` + `TypeScript` + `MUI` in an `npm` workspaces monorepo.

This directory breaks the PrepPilot blueprint into **10 actionable, sequential implementation phases**. Each phase ends with a runnable, tested increment and clear acceptance criteria.

---

## Phase Roadmap

| Phase | File | Goal | Release | Depends On |
|---|---|---|---|---|
| 01 | [phase-01-foundation.md](./phase-01-foundation.md) | Monorepo, tooling, env validation, MongoDB, health endpoint, shared packages | MVP | — |
| 02 | [phase-02-auth-shell.md](./phase-02-auth-shell.md) | Auth, refresh rotation, personal workspace, protected app shell, theme | MVP | Phase 01 |
| 03 | [phase-03-learning-catalogue-dsa.md](./phase-03-learning-catalogue-dsa.md) | Learning path/module/topic/lesson models, idempotent seed, roadmap & lesson UI | MVP | Phase 02 |
| 04 | [phase-04-learning-progress.md](./phase-04-learning-progress.md) | Enrollments, server-calculated topic progress, roadmap/topic indicators | MVP | Phase 03 |
| 05 | [phase-05-notes-notebooks.md](./phase-05-notes-notebooks.md) | Notebooks, TipTap rich-text notes, debounced autosave, search, topic linking | MVP | Phase 02, 03 |
| 06 | [phase-06-monaco-ide-execution.md](./phase-06-monaco-ide-execution.md) | Monaco IDE, execution adapter, isolated runner, snippets, rate limits | MVP | Phase 02, 03 |
| 07 | [phase-07-problems-submissions.md](./phase-07-problems-submissions.md) | Problems, protected hidden test cases, submit flow, submission history | MVP | Phase 04, 06 |
| 08 | [phase-08-calendar-study-sessions.md](./phase-08-calendar-study-sessions.md) | FullCalendar tasks, drag/drop rescheduling, timezone handling, study timer | MVP | Phase 03, 04 |
| 09 | [phase-09-revision-dashboard.md](./phase-09-revision-dashboard.md) | Spaced revision queue/history, dashboard summary, basic analytics, global search | MVP | Phase 04, 07, 08 |
| 10 | [phase-10-interviews-production.md](./phase-10-interviews-production.md) | Interview question bank, MCQ/timed quizzes, mock tracking, security & deployment | V2 / Prod | Phase 09 |

---

## Dependency Graph

```mermaid
flowchart LR
    P1["Phase 1: Foundation"] --> P2["Phase 2: Auth & Shell"]
    P2 --> P3["Phase 3: Learning & DSA"]
    P3 --> P4["Phase 4: Progress"]
    P3 --> P5["Phase 5: Notes"]
    P3 --> P6["Phase 6: Monaco IDE"]
    P4 --> P7["Phase 7: Problems & Judge"]
    P6 --> P7
    P4 --> P8["Phase 8: Calendar & Sessions"]
    P4 --> P9["Phase 9: Revision & Dashboard"]
    P7 --> P9
    P8 --> P9
    P9 --> P10["Phase 10: Interviews & Prod"]
```

---

## Sprint 1 Vertical Slice (Start Here)

Per Blueprint §22, **do not implement every collection or screen up front.** Deliver the first end-to-end slice across Phases 1–3:

1. Phase 01: Monorepo, Express, React/Vite, MongoDB, `/api/v1/health`, env validation.
2. Phase 02: Register, Login, personal workspace, protected sidebar/dashboard shell.
3. Phase 03: LearningPath/Module/Topic/Lesson models, idempotent seed (7 paths + DSA structure + initial Arrays lesson), Roadmap & Lesson pages.

**Sprint 1 Definition of Done:**  
`Register → Login → Dashboard → DSA Roadmap → Arrays → Lesson loaded from MongoDB`

---

## Blueprint Clarifications Applied Across Phase Plans

These decisions resolve minor gaps/ambiguities found in the base blueprint (confirm before coding if you prefer alternatives):

| Topic | Clarification Adopted in Phase Plans |
|---|---|
| **Package manager** | `npm` workspaces (matches Blueprint §24 commands) with `tsx` for API dev. |
| **MongoDB transactions** | Local Docker Compose uses a single-node replica set (`rs0`) so multi-doc transactions work in dev/tests (standalone MongoDB does not support transactions). |
| **Password hashing** | `bcrypt` (or `bcryptjs` on Windows if native build tools are unavailable). |
| **Auth token pattern** | Short-lived JWT access token in memory (JSON response) + `HttpOnly`, `SameSite=Lax` refresh cookie (`Secure` in production) + `Origin`/custom-header CSRF check. |
| **Missing collection schemas** | Added explicit schemas for `refreshTokens` (Phase 02), `codeRuns` (Phase 06), and `hiddenTestCaseSets` (Phase 07). |
| **Topic slug routing** | Route standardized to `/learn/:pathSlug/:topicSlug` (with optional redirect/alias only if slugs are globally unique) and API `GET /learning-paths/:pathSlug/topics/:topicSlug`. |
| **Progress weights (6 vs. 5)** | Reconciled `learningProgress.activities`: `concept` 20%, `examples` 15%, `coding` 20%, `problems` 30%, `notes` 10%, `revision` 5% (total 100%). |
| **`needs_revision` vs. completion** | Revision dues never revert `completionPercentage` or `completedAt`; `needsRevision` is derived from pending `revisionTasks` rather than resetting `status: "completed"`. |
| **Notes optimistic concurrency** | Added integer `version` field on `notes` checked on `PATCH /notes/:id`. |
| **Active study session guard** | Partial unique index `{ userId: 1 }` with `{ status: "active" }` + `GET /study-sessions/active`. |
| **Judge0 on Windows dev** | Keep Judge0 behind `CodeExecutionProvider`; allow hosted Judge0 API or an explicit dev-only stub (`EXECUTION_PROVIDER=mock`, blocked in production) when Linux `isolate` containers aren't available locally. |
| **Seed target** | Start with 7 path shells, DSA roadmap hierarchy, and 2–3 complete lessons in Phase 03; 10–15 curated original problems in Phase 07 (scale toward 100 incrementally). |
| **Single master color file** | All Light & Dark raw hex/`rgba` colors live exclusively in `apps/web/src/styles/colors.ts` (`COLOR_PALETTE`, `MONACO_COLORS`, `FULLCALENDAR_COLORS`). |
| **Global validation snackbar** | All form validations, API errors, and user feedback use `apps/web/src/app/store/snackbarStore.ts` (`snackbar.*`) + `GlobalSnackbar.tsx` mounted once in `AppProviders`. |

---

## Standard Workflow Per Phase

For every phase:
1. Inspect the existing repository and report relevant structure before editing.
2. Confirm exact files to create/modify.
3. Implement backend + shared types/validation + frontend as a complete vertical slice.
4. Run `npm run typecheck`, `npm run lint`, `npm run test`, and `npm run build` (as available).
5. Update `docs/implementation-status.md` with completed work, open issues, and test results.
6. Verify every acceptance criterion before moving to the next phase.
