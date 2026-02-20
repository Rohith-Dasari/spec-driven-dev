/**
 * Unit tests for imageStore.js (T014).
 */
import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach } from 'vitest';
import {
  initImageStore,
  putPhotoBlob,
  getPhotoBlob,
  deletePhotoBlob,
} from '../../src/lib/imageStore.js';

describe('imageStore', () => {
  beforeEach(async () => {
    await initImageStore();
  });

  it('putPhotoBlob and getPhotoBlob round-trip', async () => {
    const id = 'test-photo-1';
    const blob = new Blob(['fake image'], { type: 'image/jpeg' });
    await putPhotoBlob(id, blob);
    const out = await getPhotoBlob(id);
    expect(out).not.toBeNull();
    expect(out.size).toBe(blob.size);
  });

  it('getPhotoBlob returns null for missing id', async () => {
    const out = await getPhotoBlob('nonexistent');
    expect(out).toBeNull();
  });

  it('deletePhotoBlob removes blob', async () => {
    const id = 'test-photo-2';
    await putPhotoBlob(id, new Blob(['x']));
    await deletePhotoBlob(id);
    const out = await getPhotoBlob(id);
    expect(out).toBeNull();
  });
});
