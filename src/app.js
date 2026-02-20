/**
 * Top-level app state and view routing.
 * currentView: 'main' | 'album'
 * currentAlbumId: string | null
 */

import { initDb } from './lib/db.js';
import { initImageStore } from './lib/imageStore.js';
import { renderMainPage } from './views/mainPage.js';
import { renderAlbumView } from './views/albumView.js';

let state = {
  currentView: 'main',
  currentAlbumId: null,
};

export function getState() {
  return { ...state };
}

export function setState(updates) {
  state = { ...state, ...updates };
  render();
}

async function render() {
  const appEl = document.getElementById('app');
  if (!appEl) return;
  appEl.innerHTML = '';
  if (state.currentView === 'main') {
    await renderMainPage(appEl, {
      onAlbumClick: (albumId) => setState({ currentView: 'album', currentAlbumId: albumId }),
      onCreateAlbum: () => setState({}),
      loadAlbums: () => import('./lib/db.js').then((m) => m.getAlbums()),
      createAlbum: (opts) => import('./lib/db.js').then((m) => m.createAlbum(opts)),
      updateAlbumOrder: (ids) => import('./lib/db.js').then((m) => m.updateAlbumOrder(ids)),
    });
  } else {
    await renderAlbumView(appEl, {
      albumId: state.currentAlbumId,
      onBack: () => setState({ currentView: 'main', currentAlbumId: null }),
      getAlbum: (id) => import('./lib/db.js').then((m) => m.getAlbum(id)),
      getPhotosForAlbum: (id) => import('./lib/db.js').then((m) => m.getPhotosForAlbum(id)),
      addPhoto: (opts) => import('./lib/db.js').then((m) => m.addPhoto(opts)),
      putPhotoBlob: (photoId, blob) => import('./lib/imageStore.js').then((m) => m.putPhotoBlob(photoId, blob)),
      getPhotoBlob: (photoId) => import('./lib/imageStore.js').then((m) => m.getPhotoBlob(photoId)),
    });
  }
}

export async function initApp() {
  const appEl = document.getElementById('app');
  if (appEl) appEl.textContent = 'Loading…';
  try {
    await initDb();
    await initImageStore();
    render();
  } catch (e) {
    if (appEl) appEl.textContent = 'Failed to load: ' + (e && e.message ? e.message : String(e));
    console.error(e);
  }
}
