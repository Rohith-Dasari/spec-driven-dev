# Data Layer Contract: Photo Album Organizer

**Feature**: 001-photo-album-organizer  
**Date**: 2025-02-20

Public API of the local data layer (`lib/db.js` for SQLite metadata, `lib/imageStore.js` for IndexedDB blobs). No HTTP API; all calls are in-process.

---

## Album operations (metadata — SQLite)

- **createAlbum({ name, date? }) → Promise\<{ id, name, date, display_order }\>**  
  Creates an album. `date` defaults to today (ISO YYYY-MM-DD). Assigns next `display_order`. Returns created row.

- **getAlbums() → Promise\<Array\<{ id, name, date, display_order }\>\>**  
  Returns all albums ordered by `date` then `display_order`. Used for main page (group by date in UI).

- **updateAlbumOrder(orderedIds: string[]) → Promise\<void\>**  
  Updates `display_order` so album order matches `orderedIds`. Used after drag-drop reorder.

- **getAlbum(id: string) → Promise\<{ id, name, date, display_order } | null\>**  
  Returns one album by id or null.

- **deleteAlbum(id: string) → Promise\<void\>**  
  Deletes album and its photos (metadata + blobs). Cascade.

---

## Photo operations (metadata — SQLite)

- **addPhoto({ albumId, mimeType }) → Promise\<{ id, album_id, display_order, mime_type, created_at }\>**  
  Inserts photo row; `display_order` = next in album. Caller then stores blob via imageStore. Returns created row.

- **getPhotosForAlbum(albumId: string) → Promise\<Array\<{ id, album_id, display_order, mime_type, created_at }\>\>**  
  Returns photos for album ordered by `display_order`. Used for tile view.

- **deletePhoto(id: string) → Promise\<void\>**  
  Deletes photo row. Caller must also remove blob from imageStore.

---

## Image blob operations (IndexedDB)

- **putPhotoBlob(photoId: string, blob: Blob) → Promise\<void\>**  
  Stores image blob for photo id. Called after addPhoto when user selects file(s).

- **getPhotoBlob(photoId: string) → Promise\<Blob | null\>**  
  Returns blob for photo id (for tile preview and full view). Null if missing.

- **deletePhotoBlob(photoId: string) → Promise\<void\>**  
  Removes blob. Must be called when deleting a photo (with deletePhoto).

---

## Initialization

- **initDb() → Promise\<void\>**  
  Initializes SQLite (sql.js) schema and persistence (e.g. load/save from IndexedDB). Idempotent.

- **initImageStore() → Promise\<void\>**  
  Opens/creates IndexedDB database and object store. Idempotent.

---

## Errors

- Invalid input (e.g. empty name, invalid date): reject with Error or domain error.
- Missing album/photo: getAlbum/getPhotoBlob return null; getPhotosForAlbum returns [].
- Constraint violations (e.g. duplicate id): reject; caller may retry with new id.
