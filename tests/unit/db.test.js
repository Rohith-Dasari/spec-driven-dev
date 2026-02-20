/**
 * Unit tests for db.js: album and photo operations (T009, T015).
 * Uses fake-indexeddb so initDb and persistence work in Node.
 */
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  initDb,
  createAlbum,
  getAlbums,
  getAlbum,
  updateAlbumOrder,
  addPhoto,
  getPhotosForAlbum,
  deletePhoto,
} from '../../src/lib/db.js';

describe('db', () => {
  beforeEach(async () => {
    await initDb();
  });

  describe('album operations (US1)', () => {
    it('createAlbum returns album with id, name, date, display_order', async () => {
      const a = await createAlbum({ name: 'Test Album' });
      expect(a).toHaveProperty('id');
      expect(a.name).toBe('Test Album');
      expect(a.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof a.display_order).toBe('number');
    });

    it('getAlbums returns created albums ordered by date then display_order', async () => {
      await createAlbum({ name: 'First' });
      await createAlbum({ name: 'Second' });
      const list = await getAlbums();
      expect(list.length).toBe(2);
      expect(list[0].name).toBe('First');
      expect(list[1].name).toBe('Second');
    });

    it('getAlbum returns single album or null', async () => {
      const created = await createAlbum({ name: 'One' });
      const found = await getAlbum(created.id);
      expect(found).not.toBeNull();
      expect(found.name).toBe('One');
      expect(await getAlbum('nonexistent')).toBeNull();
    });

    it('updateAlbumOrder updates order and getAlbums reflects it', async () => {
      const a = await createAlbum({ name: 'A' });
      const b = await createAlbum({ name: 'B' });
      const ids = [b.id, a.id];
      await updateAlbumOrder(ids);
      const list = await getAlbums();
      expect(list.map((x) => x.id)).toEqual(ids);
    });
  });

  describe('photo operations (US2)', () => {
    it('addPhoto returns photo with id, album_id, display_order', async () => {
      const album = await createAlbum({ name: 'Pics' });
      const photo = await addPhoto({ albumId: album.id, mimeType: 'image/jpeg' });
      expect(photo).toHaveProperty('id');
      expect(photo.album_id).toBe(album.id);
      expect(typeof photo.display_order).toBe('number');
    });

    it('getPhotosForAlbum returns photos for album in order', async () => {
      const album = await createAlbum({ name: 'Pics' });
      await addPhoto({ albumId: album.id });
      await addPhoto({ albumId: album.id });
      const photos = await getPhotosForAlbum(album.id);
      expect(photos.length).toBe(2);
    });

    it('deletePhoto removes photo', async () => {
      const album = await createAlbum({ name: 'P' });
      const photo = await addPhoto({ albumId: album.id });
      await deletePhoto(photo.id);
      const photos = await getPhotosForAlbum(album.id);
      expect(photos.length).toBe(0);
    });
  });
});
