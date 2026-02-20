# Implementation Plan: Photo Album Organizer

**Branch**: `001-photo-album-organizer` | **Date**: 2025-02-20 | **Spec**: [spec.md](./spec.md)  
**Input**: Feature specification from `specs/001-photo-album-organizer/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a client-side photo album organizer: albums grouped by date on a main page with drag-and-drop reordering, and per-album tile view of photos. Stack: Vite, vanilla HTML/CSS/JavaScript, minimal libraries; metadata in local SQLite (browser via sql.js); image files stay local (not uploaded); image data stored in browser (IndexedDB) for persistence.

## Technical Context

**Language/Version**: JavaScript (ES2020+), HTML5, CSS3  
**Primary Dependencies**: Vite (build/dev), sql.js (SQLite in browser for metadata), minimal deps only; no UI framework  
**Storage**: SQLite in browser (sql.js) for album/photo metadata; IndexedDB for image blob storage (images not uploaded; local only)  
**Testing**: Vitest (Vite-native), optional Playwright or similar for E2E; unit + integration for data layer and UI logic  
**Target Platform**: Modern browsers (Chrome, Firefox, Safari, Edge); dev via Vite dev server  
**Project Type**: Single-page web application (frontend only; no backend server)  
**Performance Goals**: Responsive UI for 50 albums, 200 photos per album (spec SC-004); tile view lazy-loading/pagination as needed  
**Constraints**: Minimal libraries; vanilla JS preferred; no image upload to any server; all data local (SQLite + IndexedDB)  
**Scale/Scope**: Single user; 50 albums × 200 photos per album as target scale

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

Verify alignment with `.specify/memory/constitution.md`:

- **Code Quality**: ESLint + Prettier (or equivalent) for JS/CSS; style rules applied in repo; lint/format enforced for this feature.
- **Testing Standards**: Critical paths (album CRUD, photo add, reorder, tile view) and data-layer contracts have test coverage; tests runnable in CI (Vitest).
- **User Experience Consistency**: UX and terminology align with spec (main page, albums by date, drag-drop, tile layout); no design system yet—establish norms in this feature.
- **Performance Requirements**: Goals documented in Technical Context and spec SC-004; lazy-loading/pagination for large albums where applicable.

## Project Structure

### Documentation (this feature)

```text
specs/001-photo-album-organizer/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)

```text
index.html
vite.config.js
package.json

src/
├── main.js              # Entry, mount app
├── index.css            # Global styles
├── lib/
│   ├── db.js           # SQLite (sql.js) init and metadata queries
│   └── imageStore.js    # IndexedDB wrapper for photo blobs
├── app.js               # Top-level app state and routing (main vs album view)
├── views/
│   ├── mainPage.js     # Main page: album list by date, drag-drop reorder
│   └── albumView.js    # Album view: tile grid, add photo, open detail
└── components/         # Optional small vanilla components (album card, tile, etc.)

tests/
├── unit/                # Vitest: db, imageStore, app logic
├── integration/         # Vitest: full flows with in-memory/disk DB
└── e2e/                 # Optional: Playwright for main flows
```

**Structure Decision**: Single Vite SPA at repository root. No backend; SQLite (sql.js) + IndexedDB in browser. Vanilla JS modules under `src/` with clear separation: `lib/` (data), `views/` (main page and album view), optional `components/` for reusable UI bits.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations. Complexity is minimal by design (vanilla JS, no framework, local-only storage).
