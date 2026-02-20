# Tasks: Photo Album Organizer

**Input**: Design documents from `specs/001-photo-album-organizer/`  
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Test tasks included to satisfy constitution (critical paths and data-layer coverage). Vitest for unit/integration.

**Organization**: Tasks grouped by user story for independent implementation and testing.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story (US1, US2, US3)
- Include exact file paths in descriptions

## Path Conventions

Single Vite SPA at repository root: `src/`, `tests/` at repo root (see plan.md).

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create project structure per plan: index.html, vite.config.js, package.json, src/ (main.js, index.css, lib/, views/, app.js), tests/ (unit/, integration/)
- [x] T002 Initialize Vite project with dependencies: vite, sql.js, vitest (and jsdom or happy-dom for tests)
- [x] T003 [P] Configure ESLint and Prettier in repo root (e.g. .eslintrc.cjs or eslint.config.js, .prettierrc)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Data layer and app shell MUST be complete before any user story

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T004 Implement SQLite init and schema in src/lib/db.js: initDb(), CREATE TABLE albums and photos per data-model.md, persist DB to IndexedDB
- [x] T005 [P] Implement IndexedDB image store in src/lib/imageStore.js: initImageStore(), putPhotoBlob(photoId, blob), getPhotoBlob(photoId), deletePhotoBlob(photoId)
- [x] T006 Implement album metadata in src/lib/db.js: createAlbum({ name, date? }), getAlbums(), getAlbum(id), updateAlbumOrder(orderedIds), deleteAlbum(id) per contracts/data-layer.md
- [x] T007 Implement photo metadata in src/lib/db.js: addPhoto({ albumId, mimeType }), getPhotosForAlbum(albumId), deletePhoto(id)
- [x] T008 Create app entry and routing: src/main.js mounts app; src/app.js holds state (currentView: 'main' | 'album', currentAlbumId), calls initDb and initImageStore on load, renders main or album view container

**Checkpoint**: Foundation ready — user story implementation can begin

---

## Phase 3: User Story 1 - View and Create Albums by Date (Priority: P1) 🎯 MVP

**Goal**: User sees albums grouped by date on the main page, can create a new album, and open an album to see its contents (empty or placeholder).

**Independent Test**: Open app → see empty state or album list grouped by date → create album → see it in correct date group → click album → see album view (empty state or placeholder).

### Tests for User Story 1

- [x] T009 [P] [US1] Unit tests for db album operations in tests/unit/db.test.js: createAlbum, getAlbums, getAlbum, updateAlbumOrder (use in-memory sql.js)

### Implementation for User Story 1

- [x] T010 [US1] Implement main page view in src/views/mainPage.js: render container, empty state when no albums, "Create album" control, list of albums grouped by date (from getAlbums())
- [x] T011 [US1] Implement album creation in src/views/mainPage.js: on create, call createAlbum({ name, date }) with default date today; refresh list and show new album in correct group
- [x] T012 [US1] Wire main page to app in src/app.js: show mainPage when currentView is 'main'; on album click set currentAlbumId and currentView to 'album'; pass loadAlbums and onCreateAlbum callbacks
- [x] T013 [US1] Implement navigation to album view in src/app.js: when currentView is 'album', render album view (placeholder or empty state) and pass currentAlbumId and back navigation to main

**Checkpoint**: User Story 1 complete — main page with date grouping, create album, open album

---

## Phase 4: User Story 2 - Add Photos to Albums and View in Tile Layout (Priority: P2)

**Goal**: User can add photos to an album (file picker), see them in a tile grid, and click a tile to view full-size.

**Independent Test**: Open an album → add one or more photos via file picker → see tiles in grid → click tile → see full-size view → back to album → photos persist after refresh.

### Tests for User Story 2

- [x] T014 [P] [US2] Unit tests for imageStore in tests/unit/imageStore.test.js: putPhotoBlob, getPhotoBlob, deletePhotoBlob (use real or mocked IndexedDB)
- [x] T015 [P] [US2] Unit tests for photo metadata in tests/unit/db.test.js: addPhoto, getPhotosForAlbum, deletePhoto

### Implementation for User Story 2

- [x] T016 [US2] Implement album view shell in src/views/albumView.js: render header with album name and back button, container for tile grid, empty state when no photos
- [x] T017 [US2] Implement add-photo flow in src/views/albumView.js: file input (multiple), on select call addPhoto({ albumId, mimeType }) then putPhotoBlob(photoId, blob) for each file; refresh tile list
- [x] T018 [US2] Implement tile grid in src/views/albumView.js: getPhotosForAlbum(albumId), getPhotoBlob(photoId) for each; render grid of thumbnails (img from blob URL or object URL)
- [x] T019 [US2] Implement full-size photo view in src/views/albumView.js: on tile click show overlay or modal with full image (same blob); close button to return to grid
- [x] T020 [US2] Wire album view to app in src/app.js: pass currentAlbumId, loadPhotos, addPhotos, and back callback; ensure album view uses db and imageStore

**Checkpoint**: User Story 2 complete — add photos, tile grid, full-size view, persistence

---

## Phase 5: User Story 3 - Reorder Albums by Drag and Drop (Priority: P3)

**Goal**: User can drag an album to a new position on the main page; order persists after refresh.

**Independent Test**: Main page with two or more albums → drag one and drop in new position → list reorders → refresh page → order is preserved.

### Tests for User Story 3

- [x] T021 [P] [US3] Integration test for reorder in tests/integration/album-reorder.test.js: create two albums, updateAlbumOrder with reversed ids, getAlbums() returns new order

### Implementation for User Story 3

- [x] T022 [US3] Add HTML5 drag-and-drop to main page in src/views/mainPage.js: draggable on album cards, dragstart (set dataTransfer with album id), dragover (preventDefault, visual drop hint), drop (compute new ordered ids, call updateAlbumOrder(orderedIds), re-render list)
- [x] T023 [US3] Persist and reflect reorder: ensure updateAlbumOrder in src/lib/db.js persists to SQLite and list re-renders with new order; verify order after navigation away and back

**Checkpoint**: User Story 3 complete — drag-drop reorder with persistence

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Performance, docs, and quality gates

- [x] T024 [P] Add lazy-loading or pagination for tile view in src/views/albumView.js when album has many photos (e.g. limit initial load, load more on scroll) per SC-004
- [x] T025 [P] Update quickstart.md if needed and run through quickstart steps: npm install, npm run dev, create album, add photos, reorder, build
- [x] T026 Run ESLint and Prettier; fix any violations in src/ and tests/
- [ ] T027 [P] Optional: E2E test for main flow (create album, add photo, reorder) in tests/e2e/app.spec.js using Playwright or similar

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2 only
- **Phase 4 (US2)**: Depends on Phase 2; uses album view shell from US1 (navigation)
- **Phase 5 (US3)**: Depends on Phase 2 and main page from US1
- **Phase 6 (Polish)**: Depends on Phases 3–5 as needed

### User Story Dependencies

- **US1**: After Foundational — no dependency on US2/US3
- **US2**: After Foundational — needs app routing to album view (US1)
- **US3**: After Foundational — needs main page and album list (US1)

### Within Each User Story

- Tests (T009, T014–T015, T021) can be written in parallel with implementation or first (test-first); implementation tasks follow data layer → view → wiring order.
- Parallel: T009 with T010; T014 and T015 in parallel; T021 with T022.

### Parallel Opportunities

- Phase 1: T003 [P]
- Phase 2: T005 [P]
- Phase 3: T009 [P]; T010 and T011 sequential (same view file)
- Phase 4: T014 [P], T015 [P]; T016–T020 largely sequential per file
- Phase 5: T021 [P]; T022–T023 sequential
- Phase 6: T024 [P], T025 [P], T027 [P]

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup  
2. Complete Phase 2: Foundational  
3. Complete Phase 3: User Story 1 (main page, create album, open album)  
4. **STOP and VALIDATE**: Open app, create album, see it grouped by date, open album  
5. Deploy/demo if ready  

### Incremental Delivery

1. Setup + Foundational → run app, DB and image store ready  
2. US1 → main page, create album, open album (MVP)  
3. US2 → add photos, tile grid, full view  
4. US3 → drag-drop reorder  
5. Polish → performance, lint, quickstart  

### Parallel Team Strategy

- One developer: Phases 1 → 2 → 3 → 4 → 5 → 6 in order  
- Multiple: After Phase 2, Dev A: US1, Dev B: US2 (album view), Dev C: US3 (drag-drop); then integrate and polish  

---

## Notes

- [P] = parallelizable (different files or no blocking deps)
- [USn] maps task to user story for traceability
- Each user story is independently testable per spec
- Constitution: tests (T009, T014, T015, T021) cover data layer and reorder; T026 covers code quality; T024 covers performance
- Categorize tasks to constitution: code quality (T003, T026), testing (T009, T014, T015, T021, T027), UX (T010–T013, T016–T020, T022–T023), performance (T024)
