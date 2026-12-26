# PrepPilot — Implementation Status

> Updated after every completed phase. See [docs/phases/README.md](./phases/README.md) for the full roadmap.

---

## Environment Snapshot

- **OS:** Windows
- **Node.js:** `v22.14.0`
- **npm:** `11.3.0`
- **Git:** `2.49.0.windows.1`
- **MongoDB:** `v7.0.34` running locally on `127.0.0.1:27017` (**standalone**, `setName: null`)
- **Docker:** Not installed (`docker-compose.yml` provided for optional replica set usage)

---

## Phase Progress

| Phase | Title | Status | Notes |
|---|---|---|---|
| 01 | Repository and Infrastructure Foundation | Completed | `typecheck`, `lint`, `test` (9/9), `build` all green; live MongoDB connectivity verified |
| 02 | Authentication and Application Shell | Completed | Auth, refresh rotation (+ reuse detection), CSRF, personal workspace, forest-green sidebar, Settings, master `colors.ts`, global `snackbarStore` + `GlobalSnackbar`, `typecheck`/`lint`/`test`/`build` green |
| 03 | Learning Catalogue and DSA Roadmap | Completed | 7 paths seeded (DSA published, 14 modules, 29 topics, 3 full lessons), idempotent `npm run seed` verified twice, Roadmaps / Path Detail / Topic Lesson UI, Sprint 1 vertical slice green |
| 04 | Learning Progress | Completed | Enrollments, 6-activity server calculator (`concept` 20%, `examples` 15%, `coding` 20%, `problems` 30%, `notes` 10%, `revision` 5%), strict Zod rejection of client percentages, progress UI, `typecheck`/`lint`/`test` (24/24)/`build` green |
| 05 | Notes and Notebooks | Completed | Notebooks & notes CRUD, TipTap editor (safe links + 512 KB limit), server-extracted `plainText` search, `version` optimistic concurrency (`409`), debounced autosave, topic links, `typecheck`/`lint`/`test` (25/25)/`build` green |
| 06 | Monaco IDE and JavaScript Execution | Completed | Monaco IDE (`MONACO_COLORS`), `CodeExecutionProvider` (Judge0 + `disabled`/`mock` dev-only guard), `codeRuns` TTL, snippets CRUD, rate limits, `typecheck`/`lint`/`test` (27/27)/`build` green |
| 07 | Coding Problems and Submissions | Completed | `problems`, protected `hiddenTestCaseSets`, `submissions`, 10 original DSA problems seeded idempotently, Practice table & Problem workspace, accepted updates progress, `typecheck`/`lint`/`test` (28/28)/`build` green |
| 08 | Calendar and Study Sessions | Completed | FullCalendar v7 (`FULLCALENDAR_COLORS`), drag/drop reschedule, overdue tasks, partial unique active-session index, study timer, `vitest.config.ts`, `typecheck`/`lint`/`test` (29/29)/`build` green |
| 09 | Revision Engine and Dashboard | Completed | Spaced revision queue & history, auto-schedule on topic completion, reference-matched Dashboard (5 KPIs + 2 Recharts + table + spotlight), Analytics, `Ctrl+K` Global Search, `typecheck`/`lint`/`test` (31/31)/`build` green |
| 10 | Interview Preparation and Production Readiness | Completed | Question bank (answer-key protected), timed MCQ quizzes, mock interview log, 10 seeded questions, `docs/deployment.md`, `typecheck`/`lint`/`test` (32/32)/`build` green |

---

## Known Notes / Deferred Items

- Local MongoDB runs in standalone mode (`setName: null`). In Phase 02, account registration will document single-node replica set setup for transactions or handle standalone fallback explicitly until a replica set / Atlas URI is used.
- `npm run seed` will be added in Phase 03.
