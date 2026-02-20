/**
 * SQLite (sql.js) metadata layer for albums and photos.
 * Persists DB to IndexedDB. Idempotent init.
 */

const IDB_DB_NAME = 'photoAlbumApp';
const IDB_SQLITE_STORE = 'sqlite';
const IDB_SQLITE_KEY = 'db';
const IDB_VERSION = 2;

let SQL = null;
let db = null;

function getTodayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2);
}

async function loadSqlJs() {
  if (SQL) return SQL;
  const initSqlJs = (await import('sql.js')).default;
  // Try local WASM file first (from public/), then fallback to CDN
  SQL = await initSqlJs({
    locateFile: (file) => {
      if (file.endsWith('.wasm')) {
        // Local file served by Vite from public/ directory
        return '/sql-wasm.wasm';
      }
      // Fallback to CDN if local file doesn't exist
      return `https://cdn.jsdelivr.net/npm/sql.js@1.10.0/dist/${file}`;
    },
  });
  return SQL;
}

async function loadFromIndexedDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_DB_NAME, IDB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const idb = req.result;
      if (!idb.objectStoreNames.contains(IDB_SQLITE_STORE)) {
        idb.close();
        return resolve(null);
      }
      const tx = idb.transaction(IDB_SQLITE_STORE, 'readonly');
      const store = tx.objectStore(IDB_SQLITE_STORE);
      const getReq = store.get(IDB_SQLITE_KEY);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        idb.close();
        resolve(getReq.result || null);
      };
    };
    req.onupgradeneeded = (e) => {
      const idb = e.target.result;
      if (!idb.objectStoreNames.contains(IDB_SQLITE_STORE)) idb.createObjectStore(IDB_SQLITE_STORE);
      if (!idb.objectStoreNames.contains('photoBlobs')) idb.createObjectStore('photoBlobs');
    };
  });
}

async function saveToIndexedDB(data) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_DB_NAME, IDB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const idb = req.result;
      const tx = idb.transaction(IDB_SQLITE_STORE, 'readwrite');
      const store = tx.objectStore(IDB_SQLITE_STORE);
      store.put(data, IDB_SQLITE_KEY);
      tx.oncomplete = () => {
        idb.close();
        resolve();
      };
      tx.onerror = () => reject(tx.error);
    };
    req.onupgradeneeded = (e) => {
      const idb = e.target.result;
      if (!idb.objectStoreNames.contains(IDB_SQLITE_STORE)) idb.createObjectStore(IDB_SQLITE_STORE);
      if (!idb.objectStoreNames.contains('photoBlobs')) idb.createObjectStore('photoBlobs');
    };
  });
}

function saveDb() {
  if (!db) return Promise.resolve();
  const data = db.export();
  return saveToIndexedDB(data);
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS albums (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  date TEXT NOT NULL,
  display_order INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  album_id TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  mime_type TEXT,
  created_at TEXT,
  CHECK (display_order >= 0)
);
CREATE INDEX IF NOT EXISTS idx_photos_album ON photos(album_id);
CREATE INDEX IF NOT EXISTS idx_albums_date ON albums(date);
`;

export async function initDb() {
  await loadSqlJs();
  const saved = await loadFromIndexedDB();
  db = saved ? new SQL.Database(saved) : new SQL.Database();
  db.run(SCHEMA);
  if (!saved) await saveDb();
  return Promise.resolve();
}

export async function createAlbum({ name, date }) {
  const n = (name || '').trim();
  if (!n) return Promise.reject(new Error('Album name is required'));
  const d = date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : getTodayISO();
  const id = generateId();
  const maxResult = db.exec('SELECT COALESCE(MAX(display_order), -1) + 1 AS n FROM albums');
  const display_order = maxResult[0]?.values[0]?.[0] ?? 0;
  // Use prepared statement for proper parameter binding
  const stmt = db.prepare('INSERT INTO albums (id, name, date, display_order) VALUES (?, ?, ?, ?)');
  stmt.bind([id, n, d, display_order]);
  stmt.step();
  stmt.free();
  await saveDb();
  return Promise.resolve({ id, name: n, date: d, display_order });
}

export async function getAlbums() {
  const result = db.exec('SELECT id, name, date, display_order FROM albums ORDER BY date, display_order');
  if (!result.length || !result[0].values.length) return Promise.resolve([]);
  return Promise.resolve(
    result[0].values.map(([id, name, date, display_order]) => ({
      id,
      name,
      date,
      display_order,
    }))
  );
}

export async function getAlbum(id) {
  const stmt = db.prepare('SELECT id, name, date, display_order FROM albums WHERE id = ?');
  stmt.bind([id]);
  if (!stmt.step()) {
    stmt.free();
    return Promise.resolve(null);
  }
  const row = stmt.getAsObject();
  stmt.free();
  return Promise.resolve({
    id: row.id,
    name: row.name,
    date: row.date,
    display_order: row.display_order,
  });
}

export async function updateAlbumOrder(orderedIds) {
  const stmt = db.prepare('UPDATE albums SET display_order = ? WHERE id = ?');
  orderedIds.forEach((id, i) => {
    stmt.bind([i, id]);
    stmt.step();
    stmt.reset();
  });
  stmt.free();
  await saveDb();
  return Promise.resolve();
}

export async function deleteAlbum(id) {
  const stmt1 = db.prepare('DELETE FROM photos WHERE album_id = ?');
  stmt1.bind([id]);
  stmt1.step();
  stmt1.free();
  const stmt2 = db.prepare('DELETE FROM albums WHERE id = ?');
  stmt2.bind([id]);
  stmt2.step();
  stmt2.free();
  await saveDb();
  return Promise.resolve();
}

export async function addPhoto({ albumId, mimeType }) {
  const id = generateId();
  const maxStmt = db.prepare(
    'SELECT COALESCE(MAX(display_order), -1) + 1 AS n FROM photos WHERE album_id = ?'
  );
  maxStmt.bind([albumId]);
  const display_order = maxStmt.step() ? maxStmt.getAsObject().n : 0;
  maxStmt.free();
  const created_at = new Date().toISOString();
  // Use prepared statement for proper parameter binding
  const stmt = db.prepare(
    'INSERT INTO photos (id, album_id, display_order, mime_type, created_at) VALUES (?, ?, ?, ?, ?)'
  );
  stmt.bind([id, albumId, display_order, mimeType || null, created_at]);
  stmt.step();
  stmt.free();
  await saveDb();
  return Promise.resolve({
    id,
    album_id: albumId,
    display_order,
    mime_type: mimeType || null,
    created_at,
  });
}

export async function getPhotosForAlbum(albumId) {
  const stmt = db.prepare(
    'SELECT id, album_id, display_order, mime_type, created_at FROM photos WHERE album_id = ? ORDER BY display_order'
  );
  stmt.bind([albumId]);
  const rows = [];
  while (stmt.step()) {
    const r = stmt.getAsObject();
    rows.push({
      id: r.id,
      album_id: r.album_id,
      display_order: r.display_order,
      mime_type: r.mime_type,
      created_at: r.created_at,
    });
  }
  stmt.free();
  return Promise.resolve(rows);
}

export async function deletePhoto(id) {
  const stmt = db.prepare('DELETE FROM photos WHERE id = ?');
  stmt.bind([id]);
  stmt.step();
  stmt.free();
  await saveDb();
  return Promise.resolve();
}
