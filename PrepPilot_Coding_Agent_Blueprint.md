# PrepPilot --- Coding Agent Implementation Specification

**Document type:** Product requirements, architecture, data model, API
contract, implementation roadmap and acceptance criteria\
**Project:** PrepPilot\
**Version:** 1.0\
**Status:** Approved baseline\
**Primary goal:** Build a personal interview-preparation platform that
is self-paced, content-driven and SaaS-ready.

------------------------------------------------------------------------

## 1. Instructions to the Coding Agent

You are implementing **PrepPilot**, a developer learning and interview
preparation platform.

Follow these rules throughout implementation:

1.  Treat this document as the source of truth unless the user
    explicitly changes a requirement.
2.  Build in small, working increments. Do not generate the entire
    application in one unreviewable step.
3.  Before implementing a phase, inspect the existing repository and
    preserve useful existing work.
4.  Use **MongoDB with Mongoose**. Do not introduce MySQL, PostgreSQL,
    Prisma or another application database.
5.  Use TypeScript in both frontend and backend.
6.  Keep frontend, backend, shared types and validation organized in a
    monorepo.
7.  Keep learning content separate from UI components and seed it into
    MongoDB.
8.  Enforce user ownership on every private resource. Never rely on
    frontend filtering for authorization.
9.  Do not execute arbitrary code inside the main Express process or
    application server.
10. Do not expose secrets, hidden test cases, Judge0 privileged
    credentials or private answer keys to the browser.
11. Include loading, empty, success and error states in every
    significant screen.
12. Add validation, indexes, tests and documentation as each feature is
    implemented.
13. Avoid placeholder buttons that appear functional but do nothing. If
    a feature is not implemented, clearly mark it as unavailable or
    leave it out of the active UI.
14. Use accessible labels, keyboard-friendly controls and responsive
    layouts.
15. Do not claim a task is complete until its acceptance criteria and
    relevant tests pass.

### Required implementation workflow

For each phase:

-   Inspect the repository and report relevant existing structure.
-   Identify the files to create or modify.
-   Implement the smallest complete vertical slice.
-   Run formatting, linting, type checks and relevant tests.
-   Fix errors before moving on.
-   Update `docs/implementation-status.md` with completed work,
    outstanding work and known issues.
-   Do not silently change architecture or data contracts.

------------------------------------------------------------------------

## 2. Product Overview

### 2.1 Product description

PrepPilot is a personal interview-preparation and developer-learning
workspace. It combines:

-   Structured learning roadmaps.
-   Topic and lesson content.
-   A flexible study calendar.
-   Personal notebooks and notes.
-   An integrated browser-based code editor.
-   Secure coding execution and test cases.
-   Coding problem tracking.
-   Spaced revision scheduling.
-   Interview question banks and assessments.
-   Learning progress and analytics.

The core learning loop is:

**Choose a path → Learn a concept → Understand examples → Take notes →
Practice coding → Complete activities → Revise → Track progress.**

### 2.2 Audience and rollout

-   Initial audience: one person using a private account.
-   Architecture target: multi-user SaaS in a later release.
-   The initial application must be useful without SaaS billing, public
    sharing or team collaboration.
-   Design user ownership and workspace boundaries from the beginning so
    future expansion does not require a full rewrite.

### 2.3 Learning paths

The platform must support these paths:

1.  Data Structures and Algorithms (DSA) --- first path to be populated.
2.  JavaScript.
3.  React.js.
4.  Node.js.
5.  SQL.
6.  Python.
7.  System Design.

DSA practice language is **JavaScript** initially. The content model
must allow other languages later.

### 2.4 Learning pace

There are no mandatory fixed-duration programmes. The learner controls
the pace.

-   Users can set daily study goals and available study windows.
-   Topic durations are estimates, not deadlines.
-   Calendar tasks can be rescheduled.
-   Missed tasks remain incomplete until completed or deliberately
    dismissed.
-   The system must not mark a topic complete merely because its lesson
    was opened.
-   The user can manually override a suggested schedule.

------------------------------------------------------------------------

## 3. Scope and Release Strategy

### 3.1 MVP --- required

The first useful release must include:

-   Authentication and private user account.
-   Dashboard shell.
-   Learning paths, modules, topics and lessons.
-   DSA roadmap seeded with initial content.
-   Topic learning page.
-   Notes and notebooks with autosave.
-   Monaco-based IDE with JavaScript support.
-   Secure code execution integration.
-   Coding problem list and submissions.
-   Flexible calendar tasks.
-   Topic progress.
-   Basic revision tasks.
-   Basic dashboard metrics.

### 3.2 Version 2 --- after MVP

-   Expanded revision engine.
-   Interview question bank.
-   MCQ quizzes and timed assessments.
-   Mock interview tracking.
-   More advanced analytics.
-   More learning paths populated with content.
-   Python code execution, subject to runner support and security
    review.

### 3.3 Future SaaS scope --- not part of MVP

-   Subscription plans and billing.
-   Public user registration at scale.
-   Team workspaces and collaboration.
-   Shared/public roadmaps.
-   Admin content management interface.
-   Usage quotas and plan enforcement.
-   Organization administration.
-   Social features.

Do not implement billing or collaboration in the MVP unless separately
requested.

------------------------------------------------------------------------

## 4. Technology Stack

### 4.1 Frontend

-   React
-   TypeScript
-   Vite
-   Material UI (MUI)
-   React Router
-   Zustand for small client-side state
-   TanStack Query for server state and API caching
-   Monaco Editor
-   FullCalendar
-   TipTap editor
-   Recharts
-   Zod for shared validation where practical

### 4.2 Backend

-   Node.js
-   Express
-   TypeScript
-   Mongoose
-   Zod
-   JWT-based access authentication and refresh-token flow
-   Swagger / OpenAPI for API documentation
-   Pino or another structured logger

### 4.3 Database and infrastructure

-   MongoDB Community Server for local development or MongoDB Atlas for
    hosted environments.
-   MongoDB Compass may be used as a visual database client.
-   Docker Compose may be provided for local development.
-   Judge0 or another separately hosted sandboxed execution provider for
    code execution.

### 4.4 Testing

-   Vitest for frontend and shared packages.
-   Supertest for Express API integration tests.
-   React Testing Library for UI tests.
-   Playwright may be added for end-to-end critical flows.

### 4.5 Do not add without justification

-   SQL databases or Prisma.
-   Microservices.
-   Kubernetes.
-   A complex event bus.
-   Redis as a mandatory MVP dependency.
-   A custom code-execution sandbox.
-   An AI provider dependency for core learning functionality.

Prefer a modular monolith for the API.

------------------------------------------------------------------------

## 5. High-Level Architecture

``` text
Browser
  |
  v
React + TypeScript + MUI
  |-- React Router
  |-- TanStack Query
  |-- Zustand
  |-- Monaco Editor
  |-- TipTap
  |-- FullCalendar
  |
  v
Express REST API (/api/v1)
  |-- Authentication and authorization
  |-- Learning module
  |-- Notes module
  |-- Calendar module
  |-- Problems and submissions module
  |-- IDE execution adapter
  |-- Revision module
  |-- Analytics module
  |
  +-----------------------> MongoDB + Mongoose
  |
  +-----------------------> Judge0 / isolated execution service
```

### 5.1 Architecture rules

-   Use a modular monolith. Each domain has routes, controller, service,
    model/repository and validation.
-   Controllers handle HTTP concerns only.
-   Services contain business logic.
-   Mongoose models define persistence structure and indexes.
-   Validate request bodies, query parameters and route parameters.
-   Keep Judge0 integration behind an adapter/service so the provider
    can be replaced.
-   Keep lesson content independent of the frontend rendering
    implementation.
-   Use API response DTOs; do not expose raw Mongoose documents blindly.

------------------------------------------------------------------------

## 6. Repository and Folder Structure

Use a monorepo:

``` text
preppilot/
├── apps/
│   ├── web/
│   │   ├── public/
│   │   └── src/
│   │       ├── app/
│   │       │   ├── router/
│   │       │   ├── providers/
│   │       │   └── store/
│   │       ├── components/
│   │       │   ├── common/
│   │       │   ├── layout/
│   │       │   ├── dashboard/
│   │       │   ├── roadmap/
│   │       │   ├── learning/
│   │       │   ├── calendar/
│   │       │   ├── notes/
│   │       │   ├── editor/
│   │       │   ├── problems/
│   │       │   └── analytics/
│   │       ├── pages/
│   │       │   ├── auth/
│   │       │   ├── dashboard/
│   │       │   ├── roadmaps/
│   │       │   ├── learning/
│   │       │   ├── practice/
│   │       │   ├── ide/
│   │       │   ├── notes/
│   │       │   ├── calendar/
│   │       │   ├── revision/
│   │       │   ├── interviews/
│   │       │   ├── analytics/
│   │       │   └── settings/
│   │       ├── hooks/
│   │       ├── services/
│   │       ├── types/
│   │       ├── utils/
│   │       └── styles/
│   └── api/
│       └── src/
│           ├── config/
│           ├── middleware/
│           ├── modules/
│           │   ├── auth/
│           │   ├── users/
│           │   ├── workspaces/
│           │   ├── dashboard/
│           │   ├── learning/
│           │   ├── problems/
│           │   ├── submissions/
│           │   ├── calendar/
│           │   ├── notes/
│           │   ├── ide/
│           │   ├── revision/
│           │   ├── analytics/
│           │   └── interviews/
│           ├── jobs/
│           ├── services/
│           ├── utils/
│           ├── app.ts
│           └── server.ts
├── packages/
│   ├── shared-types/
│   └── validation/
├── content/
│   ├── dsa/
│   ├── javascript/
│   ├── react/
│   ├── nodejs/
│   ├── sql/
│   ├── python/
│   └── system-design/
├── docs/
│   ├── requirements.md
│   ├── architecture.md
│   ├── database.md
│   ├── api.md
│   ├── security.md
│   └── implementation-status.md
├── scripts/
├── docker-compose.yml
├── package.json
└── README.md
```

Backend domain module pattern:

``` text
learning/
├── learning.routes.ts
├── learning.controller.ts
├── learning.service.ts
├── learning.repository.ts
├── learning.validation.ts
├── learning.types.ts
└── learning.test.ts
```

Use the same pattern where it makes sense. Do not create empty
boilerplate files for every possible future feature.

------------------------------------------------------------------------

## 7. Application Navigation and Routes

### 7.1 Main navigation

  Page                   Route                      MVP
  ---------------------- -------------------------- -------
  Dashboard              `/dashboard`               Yes
  Learning Roadmaps      `/roadmaps`                Yes
  Learning Path Detail   `/roadmaps/:pathSlug`      Yes
  Topic Learning         `/learn/:topicSlug`        Yes
  Study Calendar         `/calendar`                Yes
  Coding Practice        `/practice`                Yes
  Problem Detail         `/practice/:problemSlug`   Yes
  Online IDE             `/ide`                     Yes
  My Notes               `/notes`                   Yes
  Note Detail            `/notes/:noteId`           Yes
  Revision Center        `/revision`                Basic
  Mock Interviews        `/interviews`              Later
  Analytics              `/analytics`               Basic
  Settings               `/settings`                Basic
  Login                  `/login`                   Yes
  Register               `/register`                Yes

### 7.2 Shared application layout

-   Persistent left sidebar on desktop.
-   Collapsible navigation on smaller screens.
-   Top bar with page title, search entry point and profile menu.
-   Main content area with consistent spacing.
-   Breadcrumbs on nested learning pages.
-   Theme preference: dark/light.
-   Responsive design for desktop, tablet and mobile.

### 7.3 Dashboard widgets

-   Current learning path and continue button.
-   Today's planned tasks.
-   Pending and overdue tasks.
-   Topics in progress.
-   Problems solved.
-   Study time for current week.
-   Revision due today.
-   Learning streak.
-   Weekly activity chart.

Every widget must use real API data. Do not ship fabricated statistics.

------------------------------------------------------------------------

## 8. Learning Content Model

### 8.1 Content hierarchy

``` text
LearningPath
  └── Module
       └── Topic
            ├── Lesson
            ├── Problems
            ├── Resources
            └── Revision material
```

### 8.2 Learning path fields

A learning path should contain:

-   title
-   slug
-   description
-   icon
-   category
-   level
-   default programming language (optional)
-   estimated effort (optional)
-   publication status
-   sequence
-   created/updated timestamps

Initial paths:

-   DSA
-   JavaScript
-   React.js
-   Node.js
-   SQL
-   Python
-   System Design

### 8.3 Module fields

-   learningPathId
-   title
-   slug
-   description
-   sequence
-   status
-   optional prerequisites

### 8.4 Topic fields

-   moduleId
-   title
-   slug
-   summary
-   difficulty: beginner, intermediate, advanced
-   sequence
-   estimatedMinutes
-   prerequisite topic IDs
-   learning objectives
-   status

### 8.5 Lesson content

Lesson content should support structured blocks rather than one giant
HTML string.

Suggested block types:

-   heading
-   paragraph
-   bullet list
-   numbered list
-   code
-   image
-   diagram
-   callout
-   table
-   example
-   complexity
-   external resource

A lesson can contain:

-   introduction
-   explanation
-   visual explanation
-   examples
-   JavaScript implementation
-   time complexity
-   space complexity
-   common mistakes
-   summary
-   interview questions

Sanitize any HTML or rich text rendered in the browser. Do not trust
arbitrary stored HTML.

------------------------------------------------------------------------

## 9. MongoDB Data Model and Mongoose Collections

Use Mongoose schemas. Use references for independently managed or
unbounded entities. Embed only small bounded data that is usually read
with its parent.

All user-private records must have ownership fields. For SaaS readiness,
use workspace ownership where applicable.

### 9.1 Collection inventory

  Collection              Responsibility
  ----------------------- ----------------------------------
  `users`                 Authentication and account
  `userProfiles`          Profile and preferences
  `refreshTokens`         Hashed refresh-token records
  `workspaces`            Personal/future team workspace
  `workspaceMembers`      Workspace membership
  `learningPaths`         Learning path catalogue
  `modules`               Modules under a path
  `topics`                Topics under modules
  `lessons`               Structured lesson content
  `learningEnrollments`   User's selected learning paths
  `learningProgress`      User progress for topics/lessons
  `problems`              Coding problem catalogue
  `submissions`           User coding submissions
  `codeSnippets`          Saved code snippets
  `notebooks`             User notebooks
  `notes`                 User notes
  `calendarTasks`         Study tasks
  `studySessions`         Actual study sessions
  `revisionTasks`         Due revision work
  `revisionHistory`       Completed revision attempts
  `interviewQuestions`    Interview question catalogue
  `quizAttempts`          User quiz attempts
  `userActivities`        Activity history for analytics

### 9.2 Common schema conventions

-   Use MongoDB ObjectId references.
-   Add `createdAt` and `updatedAt` using Mongoose timestamps.
-   Use explicit enums for status fields.
-   Use indexes for all common lookup paths.
-   Use unique indexes for normalized email and unique slugs in their
    appropriate scope.
-   Use `select: false` for sensitive fields such as password hashes and
    token hashes.
-   Store dates as BSON Date values in UTC.
-   Convert to the user's timezone in the UI.
-   Use soft deletion only where recovery is useful; otherwise define
    explicit deletion behavior.
-   Never store an unlimited array of submissions, activities or notes
    inside a user document.

### 9.3 `users`

Suggested fields:

``` ts
{
  name: string;
  email: string;              // normalized, unique
  passwordHash: string;
  status: "active" | "disabled" | "pending";
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique index on normalized `email`.

Security: - Hash passwords using Argon2id or bcrypt with an appropriate
work factor. - Never return passwordHash in API responses. - Do not
store plaintext refresh tokens.

### 9.4 `userProfiles`

``` ts
{
  userId: ObjectId;
  displayName?: string;
  avatarUrl?: string;
  timezone: string;           // default Asia/Kolkata for initial setup
  preferences: {
    theme: "light" | "dark" | "system";
    dailyStudyGoalMinutes: number;
    preferredStudyDays?: number[];
    preferredStudyStart?: string;
    preferredStudyEnd?: string;
  };
}
```

Index: - unique `userId`.

### 9.5 `workspaces` and `workspaceMembers`

Create a private personal workspace when a user registers.

`workspaces`:

``` ts
{
  name: string;
  slug: string;
  ownerUserId: ObjectId;
  type: "personal" | "team";
  createdAt: Date;
  updatedAt: Date;
}
```

`workspaceMembers`:

``` ts
{
  workspaceId: ObjectId;
  userId: ObjectId;
  role: "owner" | "admin" | "member";
  joinedAt: Date;
}
```

Indexes: - unique `(workspaceId, userId)`. - index on `userId`.

MVP can expose only the user's personal workspace. Do not build team
collaboration yet.

### 9.6 `learningPaths`

``` ts
{
  title: string;
  slug: string;
  description: string;
  icon?: string;
  category: string;
  level: "beginner" | "intermediate" | "advanced" | "all";
  defaultLanguage?: string;
  sequence: number;
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique `slug`. - index on `status, sequence`.

### 9.7 `modules`

``` ts
{
  learningPathId: ObjectId;
  title: string;
  slug: string;
  description?: string;
  sequence: number;
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique `(learningPathId, slug)`. -
`(learningPathId, sequence)`.

### 9.8 `topics`

``` ts
{
  moduleId: ObjectId;
  title: string;
  slug: string;
  summary?: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  sequence: number;
  estimatedMinutes?: number;
  prerequisiteTopicIds: ObjectId[];
  learningObjectives: string[];
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique `(moduleId, slug)`. - `(moduleId, sequence)`. - index
on prerequisite IDs only if querying them is required.

### 9.9 `lessons`

``` ts
{
  topicId: ObjectId;
  title: string;
  slug: string;
  sequence: number;
  lessonType: "concept" | "example" | "exercise" | "summary";
  contentBlocks: Array<{
    type: string;
    data: Record<string, unknown>;
  }>;
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique `(topicId, slug)`. - `(topicId, sequence)`.

Validate allowed block types and block payloads. Do not accept arbitrary
executable code as lesson content.

### 9.10 `learningEnrollments`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  learningPathId: ObjectId;
  status: "active" | "paused" | "completed" | "archived";
  startedAt: Date;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique `(userId, learningPathId)`. -
`(workspaceId, userId, status)`.

### 9.11 `learningProgress`

One document per user and topic is a reasonable MVP design.

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  learningPathId: ObjectId;
  topicId: ObjectId;
  status: "not_started" | "in_progress" | "needs_revision" | "completed";
  activities: {
    concept: boolean;
    examples: boolean;
    coding: boolean;
    problems: boolean;
    notes: boolean;
    revision: boolean;
  };
  completionPercentage: number;
  startedAt?: Date;
  completedAt?: Date;
  lastStudiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - unique `(userId, topicId)`. - `(userId, status)`. -
`(userId, learningPathId)`.

Do not trust a client-supplied completion percentage. Calculate it on
the server from configured activity weights.

### 9.12 `problems`

``` ts
{
  topicId: ObjectId;
  title: string;
  slug: string;
  statement: string;
  difficulty: "easy" | "medium" | "hard";
  supportedLanguages: string[];
  constraints: string[];
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  hints: Array<{
    order: number;
    content: string;
  }>;
  starterCode?: Array<{
    language: string;
    code: string;
  }>;
  hiddenTestCaseSetId?: ObjectId;
  editorial?: {
    explanation: string;
    solutions: Array<{
      language: string;
      code: string;
      timeComplexity?: string;
      spaceComplexity?: string;
    }>;
  };
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
}
```

Keep private/hidden test cases in a separate collection or protected
storage. Never include hidden inputs or expected outputs in public
problem responses.

Indexes: - unique `slug`. - `(topicId, difficulty, status)`.

### 9.13 `submissions`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  problemId: ObjectId;
  language: string;
  sourceCode: string;
  executionProvider: string;
  providerSubmissionId?: string;
  status:
    | "queued"
    | "processing"
    | "accepted"
    | "wrong_answer"
    | "runtime_error"
    | "time_limit_exceeded"
    | "compile_error"
    | "internal_error";
  runtimeMs?: number;
  memoryKb?: number;
  passedTestCases?: number;
  totalTestCases?: number;
  publicResult?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - `(userId, problemId, createdAt)`. - `(userId, createdAt)`. -
`(providerSubmissionId)` where present.

Apply source-code size limits and retention rules. Do not store provider
secrets in this document.

### 9.14 `codeSnippets`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  title: string;
  language: string;
  sourceCode: string;
  topicId?: ObjectId;
  problemId?: ObjectId;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - `(userId, updatedAt)`. - `(userId, topicId)`.

### 9.15 `notebooks`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  learningPathId?: ObjectId;
  title: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - `(userId, updatedAt)`.

### 9.16 `notes`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  notebookId: ObjectId;
  topicId?: ObjectId;
  title: string;
  content: Record<string, unknown>; // validated TipTap JSON document
  plainText?: string;                // optional search representation
  tags: string[];
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - `(userId, updatedAt)`. - `(userId, notebookId)`. -
`(userId, topicId)`. - text index on title/plainText if search
requirements justify it.

Validate the TipTap document structure and impose reasonable
document-size limits.

### 9.17 `calendarTasks`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  title: string;
  description?: string;
  taskType:
    | "learn"
    | "read"
    | "coding"
    | "notes"
    | "revision"
    | "mock_interview"
    | "custom";
  learningPathId?: ObjectId;
  topicId?: ObjectId;
  problemId?: ObjectId;
  scheduledStart: Date;
  scheduledEnd?: Date;
  estimatedMinutes: number;
  actualMinutes: number;
  priority: "low" | "medium" | "high";
  status: "pending" | "in_progress" | "completed" | "cancelled";
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}
```

Indexes: - `(userId, scheduledStart)`. -
`(userId, status, scheduledStart)`. - `(userId, topicId)`.

Store start/end timestamps as UTC. The UI must display them in the
user's configured timezone.

### 9.18 `studySessions`

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  learningPathId?: ObjectId;
  topicId?: ObjectId;
  calendarTaskId?: ObjectId;
  startedAt: Date;
  endedAt?: Date;
  durationMinutes?: number;
  notes?: string;
  status: "active" | "completed" | "discarded";
  createdAt: Date;
  updatedAt: Date;
}
```

Prevent multiple unintended active sessions for the same user. Validate
duration on the server.

### 9.19 `revisionTasks` and `revisionHistory`

`revisionTasks`:

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  topicId?: ObjectId;
  problemId?: ObjectId;
  sourceProgressId?: ObjectId;
  dueAt: Date;
  status: "pending" | "completed" | "skipped";
  intervalDays: number;
  createdAt: Date;
  updatedAt: Date;
}
```

`revisionHistory`:

``` ts
{
  userId: ObjectId;
  revisionTaskId: ObjectId;
  difficultyRating: "difficult" | "medium" | "easy" | "very_easy";
  completedAt: Date;
  nextDueAt?: Date;
  notes?: string;
}
```

Indexes: - `(userId, status, dueAt)`. - `(userId, topicId, dueAt)`.

### 9.20 Interview collections

`interviewQuestions`:

``` ts
{
  learningPathId?: ObjectId;
  topicId?: ObjectId;
  question: string;
  questionType: "technical" | "behavioral" | "mcq" | "coding";
  difficulty: "easy" | "medium" | "hard";
  answer?: string;
  explanation?: string;
  options?: Array<{
    label: string;
    text: string;
  }>;
  correctOption?: string;
  status: "draft" | "published";
}
```

Keep answer keys out of normal question-list API responses.

`quizAttempts`:

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  questionIds: ObjectId[];
  responses: Array<{
    questionId: ObjectId;
    selectedOption?: string;
    answerText?: string;
    isCorrect?: boolean;
  }>;
  score?: number;
  startedAt: Date;
  completedAt?: Date;
  status: "in_progress" | "completed" | "abandoned";
}
```

For larger assessments, consider a separate response collection rather
than an embedded response array.

### 9.21 `userActivities`

Use this for recent activity and analytics, not as the authoritative
source of learning progress.

``` ts
{
  userId: ObjectId;
  workspaceId: ObjectId;
  activityType: string;
  referenceType?: string;
  referenceId?: ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}
```

Indexes: - `(userId, createdAt)`. - `(userId, activityType, createdAt)`.

Avoid recording sensitive source code or note content in generic
activity logs.

------------------------------------------------------------------------

## 10. MongoDB Design and Data Integrity Rules

1.  Use Mongoose references for paths, modules, topics, lessons,
    problems and user-owned resources.
2.  Embed bounded lesson blocks, examples and small option lists where
    they are normally read with the parent.
3.  Do not embed all topics, lessons, notes or submissions into a single
    user document.
4.  Add compound indexes for common owner-scoped queries.
5.  Use unique compound indexes to prevent duplicate progress/enrollment
    records.
6.  Use transactions for operations that must update multiple documents
    consistently, where the MongoDB deployment supports transactions.
7.  Make seed scripts idempotent: running them twice must not create
    duplicate learning paths, modules, topics or lessons.
8.  Define deletion behavior for referenced records. Prefer archive
    status for published learning content.
9.  Use pagination for problem lists, notes, submissions and activity
    history.
10. Apply ownership filters in every read, update and delete query for
    private data.

Example safe ownership query:

``` ts
const note = await Note.findOne({
  _id: noteId,
  userId: req.user.id,
  workspaceId: req.user.workspaceId
});
```

Never fetch by `_id` alone for a private resource and then assume the
caller owns it.

------------------------------------------------------------------------

## 11. Authentication and Authorization

### 11.1 Required flows

-   Register.
-   Login.
-   Refresh access token.
-   Logout.
-   Get current user.
-   Update profile/preferences.

### 11.2 Security requirements

-   Hash passwords using Argon2id or bcrypt.
-   Use short-lived access tokens.
-   Store refresh tokens hashed in MongoDB.
-   Rotate refresh tokens on use.
-   Revoke refresh tokens on logout.
-   Prefer secure, HttpOnly, SameSite cookies for browser refresh-token
    storage.
-   Protect against CSRF when cookie-based authentication requires it.
-   Configure CORS to the known frontend origin.
-   Rate-limit login and registration.
-   Avoid revealing whether an email address exists in sensitive
    authentication flows.
-   Validate and normalize email addresses.
-   Do not put private user information in JWT claims unnecessarily.
-   Use an authorization middleware to load the user's account and
    workspace context.

MVP can have a simple `user` role and an internal `admin` role for
content management. Do not rely on a role value supplied by the client.

------------------------------------------------------------------------

## 12. REST API Contract

Base path: `/api/v1`

Use a consistent response envelope:

``` json
{
  "success": true,
  "data": {},
  "message": "Optional human-readable message",
  "meta": {}
}
```

Error response:

``` json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request could not be validated",
    "details": []
  }
}
```

Use appropriate HTTP status codes. Do not return stack traces or secrets
in production responses.

### 12.1 Authentication

  Method   Endpoint           Purpose
  -------- ------------------ ---------------------------------------
  POST     `/auth/register`   Create account and personal workspace
  POST     `/auth/login`      Authenticate
  POST     `/auth/refresh`    Rotate refresh token
  POST     `/auth/logout`     Revoke session
  GET      `/auth/me`         Current user

### 12.2 Users and settings

  Method   Endpoint               Purpose
  -------- ---------------------- --------------------
  GET      `/users/me`            Get profile
  PATCH    `/users/me`            Update profile
  GET      `/users/me/settings`   Get preferences
  PATCH    `/users/me/settings`   Update preferences

### 12.3 Learning

  Method   Endpoint                           Purpose
  -------- ---------------------------------- -------------------------
  GET      `/learning-paths`                  List published paths
  GET      `/learning-paths/:slug`            Path detail
  GET      `/learning-paths/:slug/modules`    Path modules
  GET      `/modules/:moduleId/topics`        Module topics
  GET      `/topics/:topicId`                 Topic detail
  GET      `/topics/:topicId/lessons`         Topic lessons
  GET      `/lessons/:lessonId`               Lesson detail
  POST     `/learning-paths/:pathId/enroll`   Enroll/select path
  GET      `/learning/progress`               Current user's progress
  PUT      `/topics/:topicId/progress`        Update activity state

### 12.4 Problems and submissions

  Method   Endpoint                             Purpose
  -------- ------------------------------------ -------------------------------------
  GET      `/problems`                          Filtered/paginated problem list
  GET      `/problems/:slug`                    Problem detail without hidden tests
  POST     `/problems/:problemId/submit`        Submit code
  GET      `/submissions/:submissionId`         Get owned submission result
  GET      `/problems/:problemId/submissions`   User's problem history
  POST     `/code-snippets`                     Save snippet
  GET      `/code-snippets`                     List snippets
  PATCH    `/code-snippets/:id`                 Update snippet
  DELETE   `/code-snippets/:id`                 Delete snippet

### 12.5 IDE execution

  Method   Endpoint              Purpose
  -------- --------------------- ------------------------------------------
  POST     `/code/run`           Run custom code with user-provided input
  GET      `/code/runs/:runId`   Retrieve run result

Execution endpoints must be authenticated, rate-limited and subject to
source-size and execution limits. The API must use the server-side
Judge0 credential.

### 12.6 Notes

  Method   Endpoint           Purpose
  -------- ------------------ -------------------
  GET      `/notebooks`       List notebooks
  POST     `/notebooks`       Create notebook
  PATCH    `/notebooks/:id`   Update notebook
  DELETE   `/notebooks/:id`   Delete notebook
  GET      `/notes`           Search/list notes
  POST     `/notes`           Create note
  GET      `/notes/:id`       Get owned note
  PATCH    `/notes/:id`       Update note
  DELETE   `/notes/:id`       Delete note

### 12.7 Calendar and study sessions

  Method   Endpoint                         Purpose
  -------- -------------------------------- --------------------------
  GET      `/calendar/tasks`                List tasks in date range
  POST     `/calendar/tasks`                Create task
  GET      `/calendar/tasks/:id`            Get task
  PATCH    `/calendar/tasks/:id`            Update/reschedule
  POST     `/calendar/tasks/:id/complete`   Complete task
  POST     `/calendar/tasks/:id/cancel`     Cancel task
  POST     `/study-sessions/start`          Start study session
  POST     `/study-sessions/:id/stop`       Stop session

### 12.8 Revision

  Method   Endpoint                         Purpose
  -------- -------------------------------- ----------------------------
  GET      `/revision/tasks`                List due/upcoming tasks
  POST     `/revision/tasks`                Create revision task
  POST     `/revision/tasks/:id/complete`   Complete and rate revision
  POST     `/revision/tasks/:id/skip`       Skip revision

### 12.9 Dashboard and analytics

  Method   Endpoint                      Purpose
  -------- ----------------------------- -------------------
  GET      `/dashboard/summary`          Dashboard summary
  GET      `/analytics/overview`         Overall analytics
  GET      `/analytics/activity`         Activity series
  GET      `/analytics/learning-paths`   Path progress

### 12.10 Interviews --- later phase

  Method   Endpoint                      Purpose
  -------- ----------------------------- ------------------------
  GET      `/interview-questions`        Filtered question bank
  POST     `/quiz-attempts`              Start quiz
  GET      `/quiz-attempts/:id`          Get current attempt
  POST     `/quiz-attempts/:id/submit`   Submit answers
  GET      `/quiz-attempts/:id/result`   Get result

All list endpoints should support consistent pagination and filtering.
Do not expose answer keys or hidden test cases in list/detail responses.

------------------------------------------------------------------------

## 13. Flexible Learning and Calendar Engine

### 13.1 User flow

``` text
Select learning path
  -> Select module
  -> Select topic
  -> Review estimated effort
  -> Add activities to calendar
  -> Learn concept
  -> Study examples
  -> Write notes
  -> Solve problems
  -> Update progress
  -> Schedule revision
  -> Recommend next topic
```

### 13.2 Task types

-   learn
-   read
-   coding
-   notes
-   revision
-   mock_interview
-   custom

### 13.3 Task status

-   pending
-   in_progress
-   completed
-   cancelled

Do not automatically convert overdue tasks into completed tasks. Do not
silently delete missed tasks.

### 13.4 Calendar behavior

-   Month, week, day and agenda views.
-   Create, edit, drag and drop, reschedule and cancel tasks.
-   Filter by learning path, topic, task type and status.
-   Display estimated and actual duration.
-   Display overdue and incomplete tasks.
-   Support manual task creation.
-   Use the user's timezone for display and date selection.
-   Persist dates in UTC.
-   Prevent invalid end-before-start dates.
-   Avoid scheduling duplicate tasks when the user retries an action.

### 13.5 Progress calculation

Initial configurable activity weights:

  Activity                  Weight
  ----------------------- --------
  Concept learning             20%
  Examples                     15%
  Coding implementation        20%
  Practice problems            30%
  Notes and revision           15%

Formula:

``` text
completionPercentage =
  sum(weight of completed activities)
```

The server owns the calculation. The frontend may display the result but
must not authoritatively set it.

The exact completion policy should be configurable. For example, a topic
may require a minimum number of accepted problems before the `problems`
activity becomes complete.

### 13.6 Revision intervals

Initial interval suggestions:

  User rating     Suggested next interval
  ------------- -------------------------
  Difficult                         1 day
  Medium                           3 days
  Easy                             7 days
  Very easy                       14 days

After repeated successful revisions, increase intervals up to 30 days or
beyond. Keep revision history. Do not reset the original learning
completion when a revision is due.

------------------------------------------------------------------------

## 14. Integrated IDE and Secure Code Execution

### 14.1 Editor requirements

Use Monaco Editor.

MVP: - JavaScript language mode. - Syntax highlighting. - Line
numbers. - Basic editor settings. - Run button. - Standard input
panel. - Output panel. - Runtime error panel. - Save snippet. - Load
saved snippet. - Reset code. - Connect editor to a coding problem.

### 14.2 Execution architecture

``` text
Browser Monaco Editor
  -> POST /api/v1/code/run
  -> Express validation and authorization
  -> Execution adapter
  -> Judge0 / isolated runner
  -> Poll or receive execution status
  -> Normalize result
  -> Return result to browser
```

### 14.3 Security rules

-   Never execute arbitrary code using Node.js `eval`, `Function`, `vm`
    or child processes in the main application process.
-   Never run submitted code directly on the API host.
-   Use a separately isolated execution service.
-   Configure time, memory, process and output limits.
-   Limit source code and input size.
-   Rate-limit execution requests per user.
-   Keep Judge0 API keys on the backend.
-   Do not expose hidden test cases.
-   Treat execution output as untrusted text.
-   Normalize provider errors and timeouts.
-   Apply request and provider timeouts.
-   Store only the information needed for history and progress.

### 14.4 Run versus Submit

**Run** - Executes the code against user-provided standard input. -
Returns output, errors and resource metrics. - Does not mark a problem
accepted.

**Submit** - Executes against the problem's test cases. - Keeps hidden
test cases on the server/provider side. - Returns aggregate test
results. - Updates submission history. - Marks the problem solved only
when the acceptance policy is met.

### 14.5 Provider adapter

Create an interface such as:

``` ts
interface CodeExecutionProvider {
  run(input: {
    language: string;
    sourceCode: string;
    stdin?: string;
    timeLimitMs?: number;
    memoryLimitKb?: number;
  }): Promise<ExecutionResult>;

  submit(input: {
    language: string;
    sourceCode: string;
    problemId: string;
  }): Promise<SubmissionResult>;

  getStatus(providerId: string): Promise<ExecutionStatus>;
}
```

Adapt the exact interface to the chosen provider's API. Do not assume
Judge0's request/response schema without checking its documentation.

------------------------------------------------------------------------

## 15. Notes and Notebook Requirements

### 15.1 Features

-   Create, rename and delete notebooks.
-   Create, edit and delete notes.
-   Associate notes with a learning path or topic.
-   Rich text and Markdown-like authoring.
-   Headings, lists, links, tables and code blocks.
-   Syntax-highlighted code blocks.
-   Autosave with debounce.
-   Save indicator: Saving, Saved, Error.
-   Search by title and text.
-   Tags and favourites.
-   Responsive editing experience.

### 15.2 Autosave behavior

-   Debounce updates to avoid a request per keystroke.
-   Show unsaved state while editing.
-   Send validated TipTap JSON to the API.
-   Handle network failure and retry safely.
-   Avoid overwriting newer server content with stale requests.
-   Use updatedAt or a version field for optimistic concurrency where
    needed.
-   Warn before leaving if unsaved content remains.

------------------------------------------------------------------------

## 16. DSA Roadmap Seed Content

The DSA path must be created first and use JavaScript examples.

Suggested modules:

1.  Programming and Complexity Fundamentals
2.  Arrays
3.  Strings
4.  Searching and Sorting
5.  Hashing
6.  Linked Lists
7.  Stacks and Queues
8.  Recursion and Backtracking
9.  Trees and Binary Search Trees
10. Heaps and Priority Queues
11. Graphs
12. Greedy Algorithms
13. Dynamic Programming
14. Advanced Data Structures and Algorithms

Suggested initial topics:

-   Big O notation
-   Time complexity
-   Space complexity
-   Recursion basics
-   Array fundamentals
-   Array operations
-   Two pointers
-   Sliding window
-   Prefix sum
-   String manipulation
-   Frequency counting
-   Linear search
-   Binary search
-   Bubble, selection and insertion sort
-   Merge sort
-   Quick sort
-   HashMap and HashSet
-   Linked list operations
-   Stack and queue
-   Tree traversals
-   BST operations
-   BFS and DFS
-   Heap operations
-   Graph representation
-   Shortest path fundamentals
-   Memoization
-   Tabulation
-   Knapsack fundamentals
-   Longest increasing subsequence

### 16.1 Lesson template

Every lesson should follow a consistent structure:

``` markdown
# Topic Name

## 1. Introduction
## 2. What is it?
## 3. Why is it useful?
## 4. How does it work?
## 5. Visual explanation
## 6. Step-by-step example
## 7. JavaScript implementation
## 8. Time complexity
## 9. Space complexity
## 10. Common mistakes
## 11. Interview questions
## 12. Summary
## 13. Practice checklist
```

### 16.2 Problem difficulty

-   Easy
-   Medium
-   Hard

Start with approximately 100 carefully selected problems. Do not import
copyrighted editorial content or copy third-party problem statements
without permission. Use original explanations and properly licensed
content, and link to external practice resources when appropriate.

### 16.3 Seed strategy

-   Store content as structured JSON, Markdown or another
    version-controlled source format.
-   Write an importer that validates content and upserts documents by
    stable slug.
-   Make seeding idempotent.
-   Do not use random ObjectIds as the only content identity in seed
    files.
-   Preserve user progress when lesson content is updated.
-   Keep draft content out of learner-facing APIs.

------------------------------------------------------------------------

## 17. UI and UX Design Requirements

### 17.1 Design direction

Build a polished, professional developer productivity application.

-   Clean dashboard with clear information hierarchy.
-   Dark and light themes.
-   Consistent spacing and typography.
-   Restrained accent colors.
-   Cards with subtle borders and elevation.
-   Avoid excessive gradients, glass effects and decorative animations.
-   Use clear status indicators.
-   Prioritize content readability on lesson and note pages.
-   Use a responsive layout.

### 17.2 Core visual components

-   App sidebar.
-   Top navigation.
-   Breadcrumbs.
-   Learning path cards.
-   Module/topic list.
-   Topic progress indicator.
-   Lesson content renderer.
-   Code block.
-   Monaco editor workspace.
-   Calendar task card.
-   Notes list and editor.
-   Revision queue.
-   Analytics cards and charts.
-   Confirmation dialogs.
-   Toast notifications.
-   Loading skeletons.
-   Empty states.

### 17.3 Accessibility

-   Keyboard accessible navigation.
-   Visible focus styles.
-   Accessible labels for icon-only buttons.
-   Sufficient text contrast.
-   Do not use color alone to communicate status.
-   Respect reduced-motion preferences.
-   Ensure dialogs trap and restore focus correctly.

------------------------------------------------------------------------

## 18. Dashboard and Analytics Definitions

Use server-derived metrics.

### 18.1 Dashboard summary

Return:

-   active learning paths
-   topics completed
-   topics in progress
-   problems solved
-   pending tasks today
-   overdue tasks
-   revision tasks due
-   study minutes today
-   study minutes this week
-   current streak

### 18.2 Metric definitions

-   **Problems solved:** distinct problems with at least one accepted
    submission by the user.
-   **Study time:** sum of valid completed study sessions, avoiding
    duplicate counting.
-   **Topic completion:** server-calculated progress meeting the
    configured completion rule.
-   **Streak:** consecutive local calendar days with qualifying study
    activity. Define whether a completed task or a minimum study
    duration qualifies.
-   **Weekly activity:** group study sessions by the user's local date.

Do not calculate streaks from browser-local time without using the
stored user timezone.

------------------------------------------------------------------------

## 19. Validation, Errors and Observability

### 19.1 Validation

Use Zod or equivalent validation for:

-   Registration/login inputs.
-   ObjectId route parameters.
-   Pagination and filters.
-   Notes content.
-   Calendar dates and durations.
-   Learning progress updates.
-   Code execution requests.
-   Problem submissions.

### 19.2 Error handling

Create a central Express error handler.

Standard error categories:

-   VALIDATION_ERROR
-   AUTHENTICATION_REQUIRED
-   FORBIDDEN
-   NOT_FOUND
-   CONFLICT
-   RATE_LIMITED
-   EXECUTION_PROVIDER_ERROR
-   INTERNAL_SERVER_ERROR

### 19.3 Logging

-   Use structured logs.
-   Include request ID.
-   Do not log passwords, tokens, private note content or full submitted
    source code by default.
-   Log provider request IDs and normalized execution outcomes.
-   Add health endpoints for API and database connectivity.

------------------------------------------------------------------------

## 20. Testing Strategy

### 20.1 Backend unit tests

-   Progress percentage calculation.
-   Revision interval calculation.
-   Calendar date validation.
-   Ownership checks.
-   Problem acceptance status mapping.
-   Timezone/date helper functions.

### 20.2 Backend integration tests

-   Registration creates user and personal workspace.
-   Login and refresh flow.
-   User A cannot read/update/delete User B's note.
-   User A cannot access User B's calendar task.
-   Learning path and topic APIs return published content.
-   Progress updates are calculated on the server.
-   Hidden test cases are never returned.
-   Code execution requests enforce limits.
-   Submission results update the correct user's history.

### 20.3 Frontend tests

-   Protected routes.
-   Sidebar navigation.
-   Roadmap navigation.
-   Lesson rendering.
-   Notes autosave and failure recovery.
-   Calendar task creation and rescheduling.
-   IDE result display.
-   Loading, empty and error states.

### 20.4 End-to-end MVP flow

1.  Register.
2.  Open dashboard.
3.  Open DSA roadmap.
4.  Select Arrays.
5.  Open a lesson.
6.  Mark concept learning complete.
7.  Create a note.
8.  Open a practice problem.
9.  Run JavaScript code.
10. Submit a solution.
11. Create a calendar task.
12. Complete the task.
13. Confirm dashboard and progress reflect the activity.

------------------------------------------------------------------------

## 21. Development Phases and Tasks

Implement the following phases in order. Each phase should end with a
working, tested increment.

### Phase 1 --- Repository and infrastructure foundation

Tasks:

-   [ ] Inspect repository and existing environment.
-   [ ] Create monorepo structure.
-   [ ] Configure package manager and workspace scripts.
-   [ ] Initialize React + Vite + TypeScript.
-   [ ] Initialize Express + TypeScript.
-   [ ] Configure ESLint and Prettier.
-   [ ] Configure environment variable validation.
-   [ ] Configure MongoDB connection with Mongoose.
-   [ ] Add Docker Compose for local MongoDB if useful.
-   [ ] Add health endpoint.
-   [ ] Add README with setup instructions.
-   [ ] Add shared types and validation packages.

Acceptance criteria:

-   Frontend starts locally.
-   API starts locally.
-   API reports healthy MongoDB connection.
-   Type checking and linting pass.
-   No secrets are committed.

### Phase 2 --- Authentication and application shell

Tasks:

-   [ ] Create User model.
-   [ ] Create UserProfile model.
-   [ ] Create Workspace and WorkspaceMember models.
-   [ ] Create registration endpoint.
-   [ ] Create login endpoint.
-   [ ] Implement password hashing.
-   [ ] Implement access and refresh token flow.
-   [ ] Implement logout and refresh-token revocation.
-   [ ] Create protected route middleware.
-   [ ] Create login/register pages.
-   [ ] Create main sidebar and top bar.
-   [ ] Create theme settings.

Acceptance criteria:

-   User can register and log in.
-   A personal workspace is created.
-   Protected routes reject unauthenticated users.
-   User A cannot access User B's private data.
-   Refresh token is not exposed to JavaScript when using HttpOnly
    cookie design.

### Phase 3 --- Learning catalogue and DSA roadmap

Tasks:

-   [ ] Create LearningPath model.
-   [ ] Create Module model.
-   [ ] Create Topic model.
-   [ ] Create Lesson model.
-   [ ] Create idempotent seed/import process.
-   [ ] Seed all initial learning path records.
-   [ ] Seed DSA modules and initial topics.
-   [ ] Create path listing and detail APIs.
-   [ ] Create module/topic/lesson APIs.
-   [ ] Build Roadmaps page.
-   [ ] Build Learning Path detail page.
-   [ ] Build Topic detail and lesson navigation.
-   [ ] Build structured lesson renderer.

Acceptance criteria:

-   DSA path loads from MongoDB.
-   Modules and topics are ordered correctly.
-   A topic opens its lessons.
-   Draft content is not visible to learners.
-   Running the seed script repeatedly creates no duplicates.

### Phase 4 --- Learning progress

Tasks:

-   [ ] Create LearningEnrollment model.
-   [ ] Create LearningProgress model.
-   [ ] Define activity completion policy.
-   [ ] Implement server-side progress calculation.
-   [ ] Add topic activity update API.
-   [ ] Add path and topic progress summaries.
-   [ ] Display progress in roadmap and topic pages.

Acceptance criteria:

-   Progress is user-specific.
-   Client cannot set arbitrary completion percentage.
-   Progress persists after refresh.
-   One user's progress cannot affect another user's progress.

### Phase 5 --- Notes and notebooks

Tasks:

-   [ ] Create Notebook model.
-   [ ] Create Note model.
-   [ ] Create notebook CRUD APIs.
-   [ ] Create note CRUD APIs.
-   [ ] Integrate TipTap.
-   [ ] Implement validated document storage.
-   [ ] Implement debounced autosave.
-   [ ] Add tags and favourites.
-   [ ] Add topic-linked notes.
-   [ ] Add note search and pagination.
-   [ ] Add save/error indicators.

Acceptance criteria:

-   Notes persist after refresh.
-   Notes are private to their owner.
-   Autosave does not overwrite newer content.
-   Notes can be linked to a DSA topic.
-   Large or invalid documents are rejected safely.

### Phase 6 --- Monaco IDE and JavaScript execution

Tasks:

-   [ ] Create IDE page layout.
-   [ ] Integrate Monaco Editor.
-   [ ] Add JavaScript starter template.
-   [ ] Add standard input panel.
-   [ ] Add output and error panels.
-   [ ] Create execution provider interface.
-   [ ] Configure Judge0 or approved isolated runner.
-   [ ] Implement server-side execution adapter.
-   [ ] Implement asynchronous run status retrieval.
-   [ ] Add source/input size limits.
-   [ ] Add execution rate limiting.
-   [ ] Add save/load code snippets.
-   [ ] Add robust timeout/provider failure handling.

Acceptance criteria:

-   JavaScript can be executed through the isolated provider.
-   The Express application server never executes submitted code
    locally.
-   Provider credentials remain server-side.
-   Timeout and error states display correctly.
-   Execution is rate-limited.

### Phase 7 --- Coding problems and submissions

Tasks:

-   [ ] Create Problem model.
-   [ ] Create protected test-case storage.
-   [ ] Seed initial DSA problems.
-   [ ] Build problem list and filters.
-   [ ] Build problem detail page.
-   [ ] Connect problem detail to Monaco.
-   [ ] Implement submit endpoint.
-   [ ] Implement hidden-test execution flow.
-   [ ] Create Submission model.
-   [ ] Add submission history.
-   [ ] Update solved status only after accepted result.

Acceptance criteria:

-   Problems can be filtered by topic and difficulty.
-   Hidden test cases are never returned to the client.
-   Submission belongs to the authenticated user.
-   Accepted and rejected results are handled correctly.
-   A problem is not marked solved merely because code ran successfully
    on custom input.

### Phase 8 --- Calendar and study sessions

Tasks:

-   [ ] Create CalendarTask model.
-   [ ] Create StudySession model.
-   [ ] Build calendar APIs.
-   [ ] Integrate FullCalendar.
-   [ ] Implement month/week/day/agenda views.
-   [ ] Implement task creation and editing.
-   [ ] Implement drag/drop rescheduling.
-   [ ] Implement completion and cancellation.
-   [ ] Add learning path/topic links.
-   [ ] Add study timer/session tracking.
-   [ ] Handle timezone conversion and daylight-saving behavior where
    applicable.

Acceptance criteria:

-   Tasks persist across refresh.
-   Rescheduling persists to MongoDB.
-   Incomplete tasks remain incomplete.
-   User timezone is respected.
-   Invalid date ranges are rejected.

### Phase 9 --- Revision engine and dashboard

Tasks:

-   [ ] Create RevisionTask model.
-   [ ] Create RevisionHistory model.
-   [ ] Implement revision scheduling rules.
-   [ ] Generate revision tasks from eligible completed learning
    activities.
-   [ ] Implement revision rating and next due date.
-   [ ] Build revision center.
-   [ ] Implement dashboard summary API.
-   [ ] Build dashboard widgets.
-   [ ] Implement basic analytics queries.
-   [ ] Add empty and first-use states.

Acceptance criteria:

-   Revision tasks are generated without duplicates.
-   User ratings determine the next suggested interval.
-   Revision does not undo original topic completion.
-   Dashboard metrics match stored records.
-   Timezone-sensitive metrics use the user's configured timezone.

### Phase 10 --- Interview preparation and production readiness

Tasks:

-   [ ] Create interview question collection.
-   [ ] Add topic-linked question bank.
-   [ ] Add MCQ assessment flow.
-   [ ] Store attempts and results.
-   [ ] Add timed assessment support.
-   [ ] Add mock interview tracking.
-   [ ] Add application-wide tests.
-   [ ] Perform security review.
-   [ ] Configure backups.
-   [ ] Configure deployment.
-   [ ] Configure monitoring and error reporting.
-   [ ] Document operational procedures.

Acceptance criteria:

-   Interview questions are filtered by learning path/topic.
-   Correct answers are not leaked before submission.
-   Assessment results are stored per user.
-   Production deployment has environment-specific secrets.
-   Backup and recovery steps are documented.

------------------------------------------------------------------------

## 22. Recommended First Sprint --- Build a Vertical Slice

Do not start by implementing every collection or screen. The first
sprint should prove the full stack.

Build in this order:

1.  Initialize the monorepo.
2.  Create React + TypeScript application.
3.  Create Express + TypeScript API.
4.  Connect MongoDB with Mongoose.
5.  Add health check and environment validation.
6.  Create User model and basic authentication.
7.  Create LearningPath, Module and Topic models.
8.  Create idempotent DSA seed script.
9.  Build sidebar and dashboard shell.
10. Fetch learning paths from the API.
11. Display DSA modules and topics.
12. Open an Arrays topic page.
13. Display a lesson stored in MongoDB.

### Sprint 1 definition of done

A user can register, log in, open the DSA roadmap, select Arrays and
view a lesson whose content is fetched from MongoDB.

Do not begin advanced analytics or SaaS billing before this works.

------------------------------------------------------------------------

## 23. Environment Configuration

Example `.env.example` for the API:

``` env
NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/preppilot

CLIENT_URL=http://localhost:5173

JWT_ACCESS_SECRET=replace_with_a_strong_random_secret
JWT_REFRESH_SECRET=replace_with_another_strong_random_secret
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d

JUDGE0_BASE_URL=
JUDGE0_API_KEY=

LOG_LEVEL=debug
```

Rules:

-   Commit `.env.example`, never a real `.env`.
-   Validate required variables at application startup.
-   Generate secrets securely.
-   Never expose backend secrets through frontend environment variables.
-   Do not require Judge0 credentials until the IDE phase.
-   Configure separate development, test and production databases.

Example frontend environment:

``` env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Only public configuration belongs in `VITE_` variables.

------------------------------------------------------------------------

## 24. Local Development Commands

The exact scripts depend on the chosen package manager. Provide
root-level scripts for common operations:

``` bash
# Install dependencies
npm install

# Start frontend and backend in development
npm run dev

# Run frontend only
npm run dev:web

# Run API only
npm run dev:api

# Run type checking
npm run typecheck

# Run linting
npm run lint

# Run tests
npm run test

# Seed learning content
npm run seed

# Build all applications
npm run build
```

If these scripts are not implemented yet, add them as part of Phase 1.
Do not document commands that do not exist.

------------------------------------------------------------------------

## 25. Production and Deployment Requirements

-   Build frontend as static assets and deploy to a suitable web
    host/CDN.
-   Deploy Express API separately.
-   Use MongoDB Atlas or a properly managed MongoDB deployment.
-   Use HTTPS.
-   Configure allowed CORS origins.
-   Store secrets in the hosting provider's secret manager.
-   Configure database backups and test restoration.
-   Configure structured logs and error monitoring.
-   Add API health checks.
-   Configure request limits and rate limits.
-   Keep code execution on a separate isolated service.
-   Use separate development, staging and production environments.
-   Run migrations/data changes and seed imports deliberately.
-   Avoid logging personal note content, passwords, tokens or source
    code.

------------------------------------------------------------------------

## 26. SaaS Readiness Without Premature SaaS Development

Prepare the data model, but do not implement SaaS billing in the MVP.

Required preparation:

-   Every user-private record has `userId`.
-   Workspace-owned records have `workspaceId`.
-   Personal workspace is created automatically.
-   Workspace membership has a role.
-   Every query checks the authenticated user's access to the workspace.
-   Content catalogue is separated from user progress.
-   Public/shared content is not assumed to be private user content.
-   API responses do not expose internal fields.
-   Add subscription/plan checks only when SaaS is actually introduced.

Do not assume that adding `workspaceId` alone makes the application
multi-tenant secure. Authorization must be enforced in every service and
query.

------------------------------------------------------------------------

## 27. Explicit Non-Goals for the MVP

Do not spend time on these until the core learning loop works:

-   AI-generated lessons.
-   AI chatbot tutor.
-   AI mock interviewer.
-   Payments and subscription billing.
-   Team collaboration.
-   Public social profiles.
-   Public user-generated roadmaps.
-   Mobile native applications.
-   Gamification beyond basic progress/streak.
-   Custom compiler infrastructure.
-   Complex recommendation or machine-learning engine.

These can be considered later based on actual usage.

------------------------------------------------------------------------

## 28. Final MVP Acceptance Checklist

### Account and application

-   [ ] User can register, log in and log out.
-   [ ] Personal workspace is created.
-   [ ] Protected routes work.
-   [ ] User data is isolated.

### Learning

-   [ ] DSA roadmap is available.
-   [ ] Modules and topics are ordered.
-   [ ] Lessons load from MongoDB.
-   [ ] JavaScript examples render correctly.
-   [ ] Progress persists per user.

### Notes

-   [ ] Notebooks can be created.
-   [ ] Notes can be created and edited.
-   [ ] Autosave works.
-   [ ] Notes can be associated with topics.
-   [ ] Notes remain private.

### IDE and problems

-   [ ] Monaco editor works.
-   [ ] JavaScript execution uses a separate runner.
-   [ ] Custom input and output work.
-   [ ] Problems can be browsed.
-   [ ] Hidden tests stay private.
-   [ ] Submissions are recorded.
-   [ ] Accepted problems update progress.

### Calendar and revision

-   [ ] Tasks can be created and rescheduled.
-   [ ] Tasks can be completed.
-   [ ] Incomplete tasks remain visible.
-   [ ] Revision tasks are generated.
-   [ ] Revision history is stored.

### Dashboard and quality

-   [ ] Dashboard displays real metrics.
-   [ ] Loading, empty and error states exist.
-   [ ] Responsive layout works.
-   [ ] Type checking and linting pass.
-   [ ] Relevant automated tests pass.
-   [ ] Environment secrets are not committed.
-   [ ] Backup and deployment instructions exist.

------------------------------------------------------------------------

## 29. Final Instructions to the Coding Agent

Begin with **Phase 1 and the Sprint 1 vertical slice**.

Before coding:

1.  Inspect the current repository.
2.  Confirm the installed Node.js and package-manager versions.
3.  Confirm MongoDB availability or provide a local Docker option.
4.  Propose the exact initial file structure.
5.  List the first implementation tasks.

Then implement the first vertical slice.

Do not attempt all phases in one generation. Keep the project runnable
after every phase. Update `docs/implementation-status.md` as work
progresses.

The completed first milestone must demonstrate:

**Register → Login → Dashboard → DSA Roadmap → Arrays → Lesson loaded
from MongoDB.**

This is the foundation on which the remaining PrepPilot features will be
built.
