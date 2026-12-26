# Phase 05 — Notes and Notebooks

- **Release Target:** MVP
- **Prerequisites:** [Phase 02](./phase-02-auth-shell.md), [Phase 03](./phase-03-learning-catalogue-dsa.md)
- **Status:** Not Started
- **Blueprint Ref:** §7.1, §9.15–§9.16, §10, §12.6, §15, §21 (Phase 5)

---

## 1. Objective

Deliver personal notebooks and rich-text notes powered by **TipTap**, linked optionally to learning paths/topics, with validated JSON storage, debounced autosave, optimistic concurrency protection, search, tags, and favorites.

## 2. Scope & Non-Goals

- **In scope:** `notebooks`, `notes`, full CRUD APIs, ownership checks, TipTap editor (headings, lists, links, tables, syntax-highlighted code blocks), debounced autosave with status indicator (`Unsaved`, `Saving`, `Saved`, `Error`), optimistic concurrency (`version`), search/filter/pagination, tags, favorites, quick "Take Note" entry from Topic Learning page.
- **Out of scope:** Real-time collaborative editing, file/image uploads to cloud storage, note sharing/public links, AI summarization, PDF export.

## 3. Key Design Decisions

- **TipTap JSON validation & sanitization:**
  - Store validated TipTap JSON (`content`) with strict node/mark allowlist and maximum document byte size (e.g., `512 KB`).
  - Extract `plainText` **on the server** from the TipTap AST (never trust client-supplied `plainText` for search).
  - Allowlist link protocols: `https:`, `http:`, `mailto:` only — reject `javascript:`, `vbscript:`, `data:`.
- **Optimistic concurrency (resolves Blueprint §9.16 vs. §15.2):**
  - Add integer `version` field (starts at `1`) on `notes`.
  - `PATCH /notes/:id` accepts optional `expectedVersion`; server updates atomically with `{ _id, userId, workspaceId, version: expectedVersion }` and `$inc: { version: 1 }`. On mismatch, return `409 CONFLICT` with latest server `version`/`updatedAt` so the UI never silently overwrites newer content.
- **Delete notebook behavior:** Explicit safe policy — either reject delete with `409` if non-empty (requiring `?force=true` or moving notes) or delete with explicit confirmation dialog clearly showing the note count. Default to rejecting non-empty delete unless `?cascade=true` is explicitly passed.
- **Unsaved changes guard:** Warn user before closing tab (`beforeunload`) or navigating away when local edits haven't synced.

## 4. Data Models & Indexes

### `notebooks`
- `userId`, `workspaceId`, `learningPathId?`, `title`, `description?`, timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, updatedAt: -1 }`.

### `notes`
- `userId`, `workspaceId`, `notebookId`, `topicId?`, `title`, `content` (validated TipTap JSON object), `plainText` (server-derived string for search), `tags: string[]` (normalized, bounded count/length), `isFavorite: boolean`, `version: number` (default `1`), timestamps.
- Indexes: `{ userId: 1, workspaceId: 1, updatedAt: -1 }`, `{ userId: 1, notebookId: 1, updatedAt: -1 }`, `{ userId: 1, topicId: 1 }`, text index `{ title: "text", plainText: "text", tags: "text" }`.

## 5. API Endpoints

All require `requireAuth` and scope every query by `{ userId: req.user.id, workspaceId: req.user.workspaceId }`.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/v1/notebooks` | List owned notebooks (with note count) |
| `POST` | `/api/v1/notebooks` | Create notebook |
| `PATCH` | `/api/v1/notebooks/:id` | Rename / update description / learningPathId |
| `DELETE` | `/api/v1/notebooks/:id` | Delete empty notebook (or `?cascade=true` after confirmation) |
| `GET` | `/api/v1/notes` | Paginated search/list (`?q=`, `?notebookId=`, `?topicId=`, `?tag=`, `?isFavorite=`, `?page=`, `?limit=`) |
| `POST` | `/api/v1/notes` | Create note (validates owned `notebookId`, optional published `topicId`) |
| `GET` | `/api/v1/notes/:id` | Get owned note detail |
| `PATCH` | `/api/v1/notes/:id` | Update title/content/tags/favorite/topicId/notebookId with `expectedVersion` check |
| `DELETE` | `/api/v1/notes/:id` | Delete owned note |

## 6. Files to Create / Modify

### Shared Packages
- `packages/shared-types/src/notes.ts` — `NotebookDTO`, `NoteSummaryDTO`, `NoteDetailDTO`.
- `packages/validation/src/notes.ts` — `createNotebookSchema`, `updateNotebookSchema`, `tipTapDocSchema` (node/mark/URL/size limits), `createNoteSchema`, `updateNoteSchema`, `notesQuerySchema`.

### Backend (`apps/api/src/`)
- `modules/notes/` — `notebook.model.ts`, `note.model.ts`, `tipTap.utils.ts` (`extractPlainText`, URL validation), `notes.repository.ts`, `notes.service.ts`, `notes.controller.ts`, `notes.routes.ts`, `notes.test.ts`.
- Mount routes in `app.ts`.

### Frontend (`apps/web/src/`)
- `services/notesApi.ts` — TanStack Query hooks + cache updates.
- `components/notes/` — `NotebookSidebar.tsx`, `NoteList.tsx`, `NoteEditor.tsx` (TipTap + toolbar: headings, bold/italic, lists, code block lowlight, table, link, clear format), `SaveStatusIndicator.tsx`, `TagEditor.tsx`, `NoteConflictBanner.tsx`.
- `hooks/useDebouncedAutosave.ts` — debounce (e.g., 1200ms), sequential save queue, retry on transient error, abort/stale protection, `expectedVersion` tracking.
- `pages/notes/` — `NotesPage.tsx`, `NoteDetailPage.tsx`.
- Update `TopicLearningPage.tsx` to add a working "Add / View Topic Notes" panel or button linking to `/notes?topicId=...`.

## 7. Ordered Task Checklist

- [ ] Install TipTap packages (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-link`, `@tiptap/extension-table`, `@tiptap/extension-code-block-lowlight`, `lowlight`).
- [ ] Add shared note/notebook types and Zod validation (including TipTap size/node/URL validation).
- [ ] Implement server-side `extractPlainText` helper for TipTap JSON.
- [ ] Create `notebooks` and `notes` Mongoose models and indexes.
- [ ] Implement Notebook & Note CRUD APIs with strict ownership enforcement and `version` optimistic concurrency.
- [ ] Build `useDebouncedAutosave` hook with status states (`idle`, `unsaved`, `saving`, `saved`, `error`, `conflict`) and `beforeunload` warning.
- [ ] Build `NotesPage` (notebooks list, search, tag/favorite filters, paginated notes list, create dialog).
- [ ] Build `NoteDetailPage` with TipTap rich-text editor, toolbar, topic link selector, tags, favorite toggle, and conflict recovery banner.
- [ ] Wire "Topic Notes" link on `TopicLearningPage`.
- [ ] Write unit tests (TipTap validator + plainText extraction) and integration tests (ownership isolation, `409` stale version conflict, oversized payload rejection, search).
- [ ] Update `docs/implementation-status.md`.

## 8. Verification Plan

- **Integration tests:**
  - User A cannot read, update, or delete User B's notebook or note (`404`/`403`).
  - User A cannot create a note inside User B's `notebookId`.
  - Oversized TipTap JSON (>512 KB) or `javascript:` link URL is rejected with `400`.
  - Concurrent `PATCH` with stale `expectedVersion` returns `409 CONFLICT` without overwriting newer content.
  - Search matches title, `plainText`, and tags.
- **Frontend tests:**
  - Autosave debounces typing into a single API call.
  - Network failure displays `Error` status with retry action and preserves unsaved draft in editor.

## 9. Acceptance Criteria (Definition of Done)

- [ ] Notebooks and notes can be created, edited, favorited, tagged, searched, and deleted.
- [ ] TipTap renders headings, lists, links, tables, and syntax-highlighted code blocks safely.
- [ ] Autosave shows `Saving` / `Saved` / `Error` and does not overwrite newer server versions.
- [ ] Notes can be linked to a DSA topic and opened from that topic page.
- [ ] All notes and notebooks remain strictly private to their owner.

## 10. Handoff to Phase 06

Next: [phase-06-monaco-ide-execution.md](./phase-06-monaco-ide-execution.md) — Monaco IDE workspace, `CodeExecutionProvider` adapter, isolated JavaScript runner, and saved snippets.
