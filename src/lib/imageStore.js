/**
 * IndexedDB wrapper for photo blobs.
 * Uses same DB as db.js (photoAlbumApp); store name photoBlobs.
 */

const IDB_DB_NAME = 'photoAlbumApp';
const IDB_BLOBS_STORE = 'photoBlobs';
const IDB_VERSION = 2;

let dbPromise = null;

function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_DB_NAME, IDB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (e) => {
      const idb = e.target.result;
      if (!idb.objectStoreNames.contains(IDB_BLOBS_STORE)) {
        idb.createObjectStore(IDB_BLOBS_STORE);
      }
    };
  });
  return dbPromise;
}

export async function initImageStore() {
  await openDb();
  return Promise.resolve();
}

export async function putPhotoBlob(photoId, blob) {
  const idb = await openDb();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(IDB_BLOBS_STORE, 'readwrite');
    const store = tx.objectStore(IDB_BLOBS_STORE);
    store.put(blob, photoId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getPhotoBlob(photoId) {
  const idb = await openDb();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(IDB_BLOBS_STORE, 'readonly');
    const store = tx.objectStore(IDB_BLOBS_STORE);
    const req = store.get(photoId);
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deletePhotoBlob(photoId) {
  const idb = await openDb();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(IDB_BLOBS_STORE, 'readwrite');
    const store = tx.objectStore(IDB_BLOBS_STORE);
    store.delete(photoId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
