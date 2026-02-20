# Data Model: Photo Album Organizer

**Feature**: 001-photo-album-organizer  
**Date**: 2025-02-20

Entities, fields, and persistence for the photo album organizer. Metadata in SQLite (sql.js); image blobs in IndexedDB (see plan and research).

---

## Entities

### Album

A single, top-level container for photos. No nesting (no parent album).

| Field         | Type   | Description |
|---------------|--------|-------------|
| id            | string | Unique identifier (e.g. UUID). |
| name          | string | User-visible name. |
| date          | string | Date used for grouping (ISO date, e.g. YYYY-MM-DD). Default creation date. |
| display_order  | int    | Order on main page (0-based). Used for drag-drop reorder. |

**Validation**: name non-empty (trimmed); date valid ISO date; display_order ≥ 0.

**Persistence**: SQLite table `albums(id, name, date, display_order)`.

---

### Photo

A single image belonging to at most one album. Preview (thumbnail) and full view are derived from the same blob (or generated on read).

| Field         | Type   | Description |
|---------------|--------|-------------|
| id            | string | Unique identifier (e.g. UUID). |
| album_id      | string | FK to Album.id. |
| display_order | int    | Order within album (0-based). |
| mime_type     | string | e.g. image/jpeg, image/png. |
| created_at    | string | ISO datetime when added (optional, for ordering). |

**Validation**: album_id must reference existing album; display_order ≥ 0.

**Persistence**: 
- Metadata: SQLite table `photos(id, album_id, display_order, mime_type, created_at)`.
- Image data: IndexedDB store (e.g. `photoBlobs`) keyed by photo `id`; value = Blob.

---

## Relationships

- One Album has many Photos (one-to-many).
- One Photo belongs to exactly one Album.
- No album hierarchy (flat list of albums).

---

## State and ordering

- **Album order**: Determined by `albums.display_order`. Main page shows albums grouped by `date`, then ordered by `display_order` within/ across groups (see research: single flat list with visual grouping by date).
- **Photo order**: Determined by `photos.display_order` within an album. Tile view renders in this order.
- **Reordering**: On drag-drop of an album, update `display_order` for affected albums and persist. For photos, same idea if we add photo reorder later.

---

## Schema (SQLite)

```sql
CREATE TABLE albums (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  date TEXT NOT NULL,
  display_order INTEGER NOT NULL
);

CREATE TABLE photos (
  id TEXT PRIMARY KEY,
  album_id TEXT NOT NULL REFERENCES albums(id) ON DELETE CASCADE,
  display_order INTEGER NOT NULL,
  mime_type TEXT,
  created_at TEXT,
  CHECK (display_order >= 0)
);

CREATE INDEX idx_photos_album ON photos(album_id);
CREATE INDEX idx_albums_date ON albums(date);
```

---

## IndexedDB

- **Database name**: e.g. `photoAlbumApp`
- **Stores**: 
  - `photoBlobs`: key = photo id (string), value = Blob (image bytes).
  - Optional: sql.js persistence (e.g. `sqliteDb`) if sql.js is configured to persist to IndexedDB.

---

## Edge cases (from spec)

- **Album with no date / invalid date**: Default to today (ISO date) on create; reject invalid date on edit.
- **Empty album**: Album row exists; no photos. UI shows empty state.
- **Delete last photo**: Photo row and blob removed; album remains.
- **Large album (e.g. 200 photos)**: Pagination or lazy-loading in tile view; metadata query can use LIMIT/OFFSET or cursor; blob loading on demand for visible tiles.
