/**
 * Integration test for album reorder (T021).
 */
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  initDb,
  createAlbum,
  getAlbums,
  updateAlbumOrder,
} from '../../src/lib/db.js';

describe('album reorder', () => {
  beforeEach(async () => {
    await initDb();
  });

  it('create two albums, updateAlbumOrder with reversed ids, getAlbums returns new order', async () => {
    const a = await createAlbum({ name: 'First' });
    const b = await createAlbum({ name: 'Second' });
    const original = await getAlbums();
    expect(original.map((x) => x.id)).toEqual([a.id, b.id]);
    await updateAlbumOrder([b.id, a.id]);
    const after = await getAlbums();
    expect(after.map((x) => x.id)).toEqual([b.id, a.id]);
  });
});
