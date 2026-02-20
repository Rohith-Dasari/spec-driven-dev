# Quickstart: Photo Album Organizer

**Feature**: 001-photo-album-organizer  
**Date**: 2025-02-20

Run and develop the app locally. Requires Node.js 18+ and a modern browser.

---

## Prerequisites

- Node.js 18 or later
- npm or pnpm

---

## Setup

```bash
# From repository root
npm install
# or
pnpm install
```

---

## Run development server

```bash
npm run dev
# or
pnpm dev
```

Open the URL shown (e.g. `http://localhost:5173`) in a modern browser. The app runs entirely in the browser; metadata is stored in SQLite (sql.js) and image blobs in IndexedDB.

---

## Build for production

```bash
npm run build
# or
pnpm build
```

Output is in `dist/`. Serve with any static file server (e.g. `npx serve dist`).

---

## Run tests

```bash
npm run test
# or
pnpm test
```

Uses Vitest with fake-indexeddb for unit and integration tests (data layer and reorder). Run from repo root: `npm run test`.

---

## Lint and format

```bash
npm run lint
npm run format
# or equivalent from package.json scripts
```

Ensures Code Quality gate (ESLint + Prettier) before commit.

---

## Feature flow (manual check)

1. **Main page**: See empty state or list of albums grouped by date.
2. **Create album**: Use control to create; it appears in the correct date group.
3. **Open album**: Click an album to open album view (tile layout).
4. **Add photos**: Add one or more images (file picker); they appear as tiles.
5. **View photo**: Click a tile to see full-size view.
6. **Reorder albums**: On main page, drag an album and drop in new position; order persists after refresh.

All data stays local (no upload). Clearing site data removes albums and photos.
