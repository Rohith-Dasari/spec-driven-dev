# Research: Photo Album Organizer

**Feature**: 001-photo-album-organizer  
**Date**: 2025-02-20

Decisions and rationale for technical choices. All NEEDS CLARIFICATION from the plan are resolved here.

---

## 1. Build tool: Vite

**Decision**: Use Vite as the build and dev server.

**Rationale**: User requirement. Vite provides fast HMR, native ESM, and minimal config; fits "minimal number of libraries" and works well with vanilla JS.

**Alternatives considered**: Parcel (more magic), webpack (heavier), no bundler (possible but no single standard for SQLite/workers in vanilla). Vite chosen for speed and simplicity.

---

## 2. SQLite in the browser: sql.js

**Decision**: Use sql.js (SQLite compiled to WebAssembly) for album and photo metadata in the browser.

**Rationale**: User requirement for "metadata stored in a local SQLite database." In a client-only app, "local" means browser; sql.js is the standard way to run SQLite in the browser. Persistence: sql.js can persist to a single file in IndexedDB or in-memory; we will persist the DB file to IndexedDB so data survives refresh.

**Alternatives considered**: IndexedDB only (no SQL; more manual querying). Pure SQLite file on disk would require a backend or Electron; user said images not uploaded and local DB, so browser-only stack chosen.

---

## 3. Image storage: IndexedDB (blobs)

**Decision**: Store image data (blobs) in IndexedDB. Metadata (id, albumId, order, etc.) in SQLite via sql.js. Photos are not uploaded anywhere.

**Rationale**: "Images are not uploaded anywhere" implies images stay on the user's device. In a web app, that means: (1) user selects files via file input, (2) we read files as blobs and store them in IndexedDB so they persist across sessions. No server upload. SQLite holds only references (e.g. photo id); blob payload in IndexedDB keyed by photo id.

**Alternatives considered**: Store only file paths—not reliably possible in browser without File System Access API and would not persist across sessions. Server-side storage—rejected per user requirement.

---

## 4. UI: Vanilla HTML, CSS, JavaScript

**Decision**: No React/Vue/Svelte; use vanilla JS with DOM APIs and minimal structure (views + optional small components). CSS for layout (grid/flex) and tile styling.

**Rationale**: User requirement: "Use vanilla HTML, CSS, and JavaScript as much as possible."

**Alternatives considered**: Lightweight libs (Preact, Alpine)—rejected to honor "vanilla" and "minimal libraries."

---

## 5. Drag-and-drop reorder (albums)

**Decision**: Use HTML5 Drag and Drop API (dragstart, dragover, drop) for reordering albums on the main page. No extra library.

**Rationale**: Native DnD is sufficient for a list of album cards; keeps dependencies minimal and is widely supported.

**Alternatives considered**: Pointer events + manual positioning (more code). Third-party sortable lib—rejected to keep libraries minimal.

---

## 6. Date grouping for albums

**Decision**: Group albums by date (e.g. by album creation date or a single "album date" field). Default grouping granularity: by date (day). Display as sections (e.g. "2025-02-20", "2025-02-19") with albums listed under each; drag-drop reorders within or across groups as a single flat list with visual grouping.

**Rationale**: Spec FR-002 and assumptions: "grouped by date"; "creation date or user-specified date." Use one date per album; group by day unless product later refines (month/year). Reorder applies to the full list; UI can show groups for readability.

**Alternatives considered**: Group by month/year only—deferred; can refine in UI later.

---

## 7. Testing

**Decision**: Vitest for unit and integration tests (Vite-native, fast). Optional E2E with Playwright if needed for drag-drop and file add.

**Rationale**: Constitution requires tests for critical paths; Vitest fits Vite and minimal setup. E2E optional for Phase 2 if time permits.

**Alternatives considered**: Jest (more config with Vite). Cypress (heavier). Vitest chosen for alignment with Vite.

---

## 8. Linting and formatting

**Decision**: ESLint (flat config or legacy) + Prettier for JS/CSS; enforce in repo so this feature meets Code Quality gate.

**Rationale**: Constitution Code Quality requires lint/format; ESLint + Prettier are standard and work with vanilla JS.

**Alternatives considered**: None; standard tooling.
