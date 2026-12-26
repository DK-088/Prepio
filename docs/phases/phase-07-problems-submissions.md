# Phase 07 — Coding Problems and Submissions

- **Release Target:** MVP
- **Prerequisites:** [Phase 04](./phase-04-learning-progress.md), [Phase 06](./phase-06-monaco-ide-execution.md)
- **Status:** Not Started
- **Blueprint Ref:** §7.1, §9.12–§9.13, §12.4, §14.4, §16.2, §21 (Phase 7)

---

## 1. Objective

Deliver the coding practice catalogue (`/practice`), problem workspace (`/practice/:problemSlug`) integrated with Monaco, **protected hidden test case storage**, server-side submission grading via the Phase 06 execution adapter, submission history, and automatic problem-solved tracking wired into `learningProgress`.

## 2. Scope & Non-Goals

- **In scope:** `problems`, `hiddenTestCaseSets` (separate protected collection), `submissions`, idempotent seed of **10–15 original curated DSA problems** (scale toward 100 incrementally), Problem List with filters/pagination, Problem Detail + Monaco Run/Submit UI, submission history, gated editorial endpoint, updating topic `problems` activity when solved threshold is met.
- **Out of scope:** Importing copyrighted third-party problem statements/editorials, plagiarism detection, contest leaderboards, Python execution (V2), generating all 100 problems in one commit.

## 3. Key Design Decisions

- **Separate protected collection `hiddenTestCaseSets` (resolves Blueprint §9.12 gap):**
  Never embed hidden test inputs/expected outputs inside `problems` (prevents accidental projection leaks). Store them in `hiddenTestCaseSets`, queried **only** inside the server-side grading service.
- **Deterministic JS test harness contract:**
  Every seeded JS problem defines:
  - `starterCode` (e.g., `function solve(input) { ... }`).
  - `harness` (stored on `hiddenTestCaseSets`, server-side only) — wraps user code, runs each test case (or parses stdin JSON), captures exact stdout/result comparison, and reports `passedCount`, `totalCount`, and `firstFailure` (showing detail **only** for public sample cases; hidden cases return generic `"Hidden test failed"` without revealing input/expected output).
- **Run vs. Submit separation:**
  - `Run` executes custom stdin (or public examples) via Phase 06 `/code/run`. **Never** creates an accepted submission or marks a problem solved.
  - `Submit` grades against all tests (public + hidden), writes `submissions`, and marks the problem solved **only** when `status === "accepted"`.
- **Editorial protection:** Serve editorial via separate `GET /api/v1/problems/:slug/editorial` (optional reveal gate or explicit click so learners don't accidentally spoil solutions when opening a problem).
- **Progress integration:** On `accepted` submission, check whether the user has met the topic's solved-problem policy (e.g., at least 1 accepted problem, or configurable threshold) and update `learningProgress.activities.problems = true` using the server-side calculator from Phase 04.

## 4. Data Models & Indexes

### `problems`
- `topicId`, `learningPathId` *(denormalized for filtering)*, `title`, `slug`, `statement` (validated Markdown/structured text), `difficulty: "easy" | "medium" | "hard"`, `supportedLanguages: string[]`, `constraints: string[]`, `examples: Array<{ input, output, explanation? }>`, `hints: Array<{ order, content }>`, `starterCode: Array<{ language, code }>`, `hiddenTestCaseSetId?`, `editorial?: { explanation, solutions: Array<{ language, code, timeComplexity?, spaceComplexity? }> }`, `externalUrl?`, `status: "draft" | "published" | "archived"`, timestamps.
- Indexes: unique `{ slug: 1 }`, `{ topicId: 1, difficulty: 1, status: 1 }`, `{ learningPathId: 1, difficulty: 1, status: 1 }`.
- **Never** include `hiddenTestCaseSetId` or `editorial` in list/detail default DTOs.

### `hiddenTestCaseSets` *(added to resolve Blueprint §9.12 gap)*
- `problemId`, `language`, `testCases: Array<{ id, input, expectedOutput, isHidden: boolean, timeLimitMs?: number, memoryLimitKb?: number }>`, `runnerHarnessCode?`, `version`, timestamps.
- Indexes: unique `{ problemId: 1, language: 1 }`.
- Access rule: **Never** imported or returned by public problem controllers/DTOs.

### `submissions`
- `userId`, `workspaceId`, `problemId`, `language`, `sourceCode`, `executionProvider`, `providerSubmissionId?`, `status: "queued" | "processing" | "accepted" | "wrong_answer" | "runtime_error" | "time_limit_exceeded" | "compile_error" | "internal_error"`, `runtimeMs?`, `memoryKb?`, `passedTestCases?`, `totalTestCases?`, `publicResult?` (never contains hidden inputs/expected outputs), timestamps.
- Indexes: `{ userId: 1, problemId: 1, createdAt: -1 }`, `{ userId: 1, workspaceId: 1, createdAt: -1 }`, `{ providerSubmissionId: 1 }` (sparse).

## 5. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/problems` | Filtered/paginated published problems (`?topicId=`, `?learningPathId=`, `?difficulty=`, `?status=solved\|attempted\|todo`, `?q=`, `?page=`, `?limit=`) + caller's solved state |
| `GET` | `/api/v1/problems/:slug` | Problem detail (statement, constraints, examples, hints, starterCode; **no** hidden tests, **no** editorial) |
| `GET` | `/api/v1/problems/:slug/editorial` | Editorial content (explicit request) |
| `POST` | `/api/v1/problems/:problemId/submit` | Rate-limited; executes against test set via adapter, persists `submissions`, updates solved progress if accepted |
| `GET` | `/api/v1/submissions/:submissionId` | Get owned submission result (polls provider if pending) |
| `GET` | `/api/v1/problems/:problemId/submissions` | Paginated submission history for current user & problem |

## 6. Seed Content Layout

```text
content/dsa/problems/
├── index.json                       # Metadata list (10–15 initial original problems covering Arrays, Strings, Searching, Hashing, Stacks)
└── <problem-slug>.json              # Statement, examples, hints, starterCode, editorial, testCases (public + hidden)
```

Extend `scripts/seed.ts` to upsert `problems` and `hiddenTestCaseSets` idempotently by `slug`.

## 7. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/problems.ts` — `ProblemSummaryDTO`, `ProblemDetailDTO`, `ProblemEditorialDTO`, `SubmissionDTO`, `SubmissionStatus`.
- `packages/validation/src/problems.ts` — `problemQuerySchema`, `submitCodeSchema`, `seedProblemSchema`.

### Backend (`apps/api/src/`)
- `modules/problems/` — `problem.model.ts`, `hiddenTestCaseSet.model.ts`, `problems.repository.ts`, `problems.service.ts`, `problems.controller.ts`, `problems.routes.ts`, `problems.test.ts`.
- `modules/submissions/` — `submission.model.ts`, `submissionGrader.service.ts`, `submissions.service.ts`, `submissions.controller.ts`, `submissions.routes.ts`, `submissions.test.ts`.
- Extend `scripts/seed.ts` to import problems & hidden test case sets.

### Frontend (`apps/web/src/`)
- `services/problemsApi.ts` — problem list/detail, editorial, submit, polling submission status, submission history.
- `components/problems/` — `ProblemFilters.tsx`, `ProblemTable.tsx`, `ProblemDescriptionPane.tsx` (tabs: Description, Hints, Editorial, Submissions), `SubmissionResultBanner.tsx`, `SubmissionHistoryList.tsx`.
- `pages/practice/` — `PracticeListPage.tsx`, `ProblemDetailPage.tsx` (split pane with Monaco editor, `Run` vs. `Submit` buttons).

## 8. Ordered Task Checklist

- [ ] Add shared problem/submission DTOs and Zod schemas (including seed schema).
- [ ] Create `problems`, `hiddenTestCaseSets`, and `submissions` Mongoose models + indexes.
- [ ] Author 10–15 original DSA problem seed JSON files with starter code, public examples, hidden test cases, and editorials.
- [ ] Extend idempotent `npm run seed` script to upsert problems and hidden test case sets.
- [ ] Implement problem listing (with per-user `solved`/`attempted`/`todo` badge aggregation) and detail/editorial APIs.
- [ ] Implement `submissionGrader.service.ts` running tests through `CodeExecutionProvider` and sanitizing hidden test failures.
- [ ] Implement submit, submission status, and submission history endpoints with rate limiting and ownership filters.
- [ ] Hook `accepted` submission into Phase 04 `learningProgress` (`activities.problems`).
- [ ] Build `PracticeListPage` with filters, search, pagination, difficulty/status chips.
- [ ] Build `ProblemDetailPage` split-pane workspace (problem pane + Monaco + Run/Submit + result panel + history tab).
- [ ] Add unit & integration tests (hidden test leak checks, ownership, accepted/wrong-answer/timeout mapping).
- [ ] Update `docs/implementation-status.md`.

## 9. Verification Plan

- **Security / leak tests:**
  - `GET /problems`, `GET /problems/:slug`, and `GET /submissions/:id` never contain `hiddenTestCaseSetId`, hidden test inputs, or expected outputs — even on `wrong_answer`.
  - `GET /problems/:slug` does not include `editorial`.
- **Correctness tests:**
  - Running custom input via `POST /code/run` does **not** mark the problem solved.
  - Submitting passing solution creates `accepted` submission, marks problem solved, and updates topic `problems` activity.
  - Submitting failing solution records `wrong_answer` with accurate `passedTestCases`/`totalTestCases`.
  - User A cannot read User B's submissions.

## 10. Acceptance Criteria (Definition of Done)

- [ ] Problems can be browsed, searched, and filtered by topic, difficulty, and solved status.
- [ ] Hidden test cases are stored separately and never exposed to the browser.
- [ ] Run and Submit behave distinctly; only accepted submissions mark a problem solved.
- [ ] Accepted submissions persist in history and update server-side topic progress.
- [ ] Re-running `npm run seed` creates no duplicate problems or test sets.

## 11. Handoff to Phase 08

Next: [phase-08-calendar-study-sessions.md](./phase-08-calendar-study-sessions.md) — FullCalendar flexible study scheduling, drag/drop rescheduling, timezone accuracy, and study timer/sessions.
