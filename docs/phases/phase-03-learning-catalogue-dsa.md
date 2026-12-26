# Phase 03 — Learning Catalogue and DSA Roadmap

- **Release Target:** MVP (Sprint 1 Vertical Slice Milestone)
- **Prerequisites:** [Phase 02](./phase-02-auth-shell.md)
- **Status:** Not Started
- **Blueprint Ref:** §2.3, §7.1, §8, §9.6–§9.9, §10.7, §12.3, §16, §21 (Phase 3), §22

---

## 1. Objective

Build the content catalogue (`learningPaths`, `modules`, `topics`, `lessons`), a validated idempotent seed/import pipeline, read-only learner APIs, and the Roadmaps → Path Detail → Topic/Lesson reading experience. This completes the **Sprint 1 definition of done**: `Register → Login → Dashboard → DSA Roadmap → Arrays → Lesson loaded from MongoDB`.

## 2. Scope & Non-Goals

- **In scope:** 4 content models, strict Zod schemas for `contentBlocks`, idempotent seed script, 7 learning path shells, full DSA module/topic outline (14 modules), 2–3 fully written original lessons (starting with Arrays & Big O), Roadmaps/Path/Topic/Lesson UI with safe structured block renderer.
- **Out of scope:** User enrollment/progress writes (Phase 04), problems/submissions (Phase 07), notes (Phase 05), admin CMS UI, AI-generated content, all 29 full lessons at once (content expands incrementally via seed files).

## 3. Key Design Decisions

- **Content source format:** Version-controlled JSON files under `content/<path-slug>/` validated by `@preppilot/validation` before upserting into MongoDB by stable slug.
- **Slug routing fix:** Resolve Blueprint §7.1 vs. §9.8 mismatch by using:
  - Frontend route: `/learn/:pathSlug/:topicSlug` (and `/roadmaps/:pathSlug`).
  - API slug endpoint: `GET /api/v1/learning-paths/:pathSlug/topics/:topicSlug` (returns topic + lessons + parent path/module breadcrumbs).
  - Keep ID-based endpoints (`/modules/:moduleId/topics`, `/topics/:topicId`, `/topics/:topicId/lessons`, `/lessons/:lessonId`) as specified in §12.3.
- **Strict `contentBlocks` discriminated union:** Validate every block type (`heading`, `paragraph`, `bullet_list`, `numbered_list`, `code`, `image`, `diagram`, `callout`, `table`, `example`, `complexity`, `external_resource`). Reject unknown block types and unsafe URLs (`javascript:`, `data:`). Never render raw untrusted HTML.
- **Publication filtering:** Learner-facing endpoints **always** filter `{ status: "published" }`. Draft/archived content is never exposed.
- **Preserve progress on re-seed:** Upsert by natural key (`slug` / `(learningPathId, slug)` / `(moduleId, slug)` / `(topicId, slug)`) using `$set` so existing `_id` values stay stable for future progress/notes/problem references.

## 4. Data Models & Indexes

### `learningPaths`
- `title`, `slug`, `description`, `icon?`, `category`, `level: "beginner"|"intermediate"|"advanced"|"all"`, `defaultLanguage?`, `estimatedHours?`, `sequence`, `status: "draft"|"published"|"archived"`, timestamps.
- Indexes: unique `{ slug: 1 }`, `{ status: 1, sequence: 1 }`.

### `modules`
- `learningPathId`, `title`, `slug`, `description?`, `sequence`, `prerequisiteModuleIds[]`, `status`, timestamps.
- Indexes: unique `{ learningPathId: 1, slug: 1 }`, `{ learningPathId: 1, sequence: 1 }`.

### `topics`
- `moduleId`, `learningPathId` *(denormalized for efficient path-scoped slug lookup)*, `title`, `slug`, `summary?`, `difficulty: "beginner"|"intermediate"|"advanced"`, `sequence`, `estimatedMinutes?`, `prerequisiteTopicIds[]`, `learningObjectives[]`, `status`, timestamps.
- Indexes: unique `{ moduleId: 1, slug: 1 }`, unique `{ learningPathId: 1, slug: 1 }`, `{ moduleId: 1, sequence: 1 }`.

### `lessons`
- `topicId`, `title`, `slug`, `sequence`, `lessonType: "concept"|"example"|"exercise"|"summary"`, `contentBlocks[]` (discriminated union), `status`, timestamps.
- Indexes: unique `{ topicId: 1, slug: 1 }`, `{ topicId: 1, sequence: 1 }`.

## 5. API Endpoints

All require Bearer JWT (or decide explicitly if catalogue is authenticated-only — default to `requireAuth` per MVP private app; easy to relax later).

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/learning-paths` | List published learning paths ordered by `sequence` |
| `GET` | `/api/v1/learning-paths/:slug` | Path detail + summary counts (modules, topics) |
| `GET` | `/api/v1/learning-paths/:slug/modules` | Ordered published modules (with ordered published topic summaries) |
| `GET` | `/api/v1/learning-paths/:pathSlug/topics/:topicSlug` | Topic detail + ordered published lessons + breadcrumb context |
| `GET` | `/api/v1/modules/:moduleId/topics` | Topics under a module |
| `GET` | `/api/v1/topics/:topicId` | Topic detail by ID |
| `GET` | `/api/v1/topics/:topicId/lessons` | Ordered published lessons for a topic |
| `GET` | `/api/v1/lessons/:lessonId` | Single published lesson detail |

## 6. Seed Content Layout

```text
content/
├── learning-paths.json          # All 7 paths (DSA published; others marked appropriately or "Coming soon" shell)
└── dsa/
    ├── modules.json             # 14 modules per Blueprint §16
    ├── topics.json              # Initial ~29 topics per Blueprint §16
    └── lessons/
        ├── big-o-notation.json
        ├── array-fundamentals.json
        └── two-pointers.json    # Complete 13-section template per Blueprint §16.1
```

Each seeded lesson follows the Blueprint §16.1 structure: Introduction, What is it, Why is it useful, How does it work, Visual explanation (diagram/table/ASCII), Step-by-step example, JavaScript implementation, Time complexity, Space complexity, Common mistakes, Interview questions, Summary, Practice checklist.

## 7. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/learning.ts` — DTOs + discriminated union types for all `LessonContentBlock` variants.
- `packages/validation/src/learning.ts` — Zod schemas for seed JSON, `contentBlocks` union, URL allowlist helper.

### Backend (`apps/api/src/`)
- `modules/learning/` — `learningPath.model.ts`, `module.model.ts`, `topic.model.ts`, `lesson.model.ts`, `learning.repository.ts`, `learning.service.ts`, `learning.controller.ts`, `learning.routes.ts`, `learning.validation.ts`, `learning.test.ts`.
- `scripts/seed.ts` — idempotent CLI importer (`npm run seed` at root).

### Frontend (`apps/web/src/`)
- `services/learningApi.ts` — TanStack Query hooks (`useLearningPaths`, `useLearningPath`, `usePathModules`, `useTopicBySlug`, `useLesson`).
- `components/roadmap/` — `LearningPathCard.tsx`, `ModuleAccordion.tsx`, `TopicRow.tsx`.
- `components/learning/` — `LessonRenderer.tsx`, `CodeBlock.tsx` (syntax highlight + copy button), `CalloutBlock.tsx`, `ComplexityCard.tsx`, `LessonNav.tsx` (prev/next).
- `pages/roadmaps/` — `RoadmapsPage.tsx`, `LearningPathDetailPage.tsx`.
- `pages/learning/` — `TopicLearningPage.tsx`.

## 8. Ordered Task Checklist

- [ ] Define `LessonContentBlock` union types and Zod validation schemas (including safe URL checks).
- [ ] Create Mongoose models and indexes for `learningPaths`, `modules`, `topics`, `lessons`.
- [ ] Author validated seed files (`7` paths, DSA `14` modules, initial topics, `2–3` complete lessons including Array Fundamentals).
- [ ] Implement idempotent `npm run seed` script that validates JSON before writing and preserves existing `_id`s.
- [ ] Implement learning repository, service, controller, and routes (filtering `status: "published"`).
- [ ] Build `RoadmapsPage` with loading skeletons, empty, and error states.
- [ ] Build `LearningPathDetailPage` showing ordered modules & topics with difficulty and estimated minutes.
- [ ] Build `TopicLearningPage` with breadcrumbs, learning objectives, prerequisites, lesson switcher, and structured `LessonRenderer`.
- [ ] Add syntax-highlighted `CodeBlock` with copy button and accessible labels.
- [ ] Add unit tests (block validation) and integration tests (ordering, draft filtering, idempotent seeding).
- [ ] Update `docs/implementation-status.md`.

## 9. Verification Plan

- Run `npm run seed` **twice**; confirm document counts remain identical and existing `_id`s do not change.
- Integration tests verify:
  - Draft/archived paths, modules, topics, and lessons never appear in responses.
  - Modules, topics, and lessons return ordered by `sequence`.
  - Unknown block type fails seed validation.
  - Invalid ObjectIds return `400 VALIDATION_ERROR`.
- Manual Sprint 1 E2E check: `Register → Login → Dashboard → Roadmaps → DSA → Arrays → Lesson loads from MongoDB`.

## 10. Acceptance Criteria (Definition of Done)

- [ ] DSA path and modules/topics load from MongoDB in correct order.
- [ ] Arrays topic opens and renders structured lesson content + JavaScript code block.
- [ ] Draft content is hidden from learner APIs.
- [ ] Re-running `npm run seed` produces zero duplicates and preserves IDs.
- [ ] All pages handle loading, empty, and error states cleanly.
- [ ] Sprint 1 vertical slice milestone passes end-to-end.

## 11. Handoff to Phase 04

Next: [phase-04-learning-progress.md](./phase-04-learning-progress.md) — Enrollments and server-calculated topic progress.
