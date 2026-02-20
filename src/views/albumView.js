/**
 * Album view: header, back, tile grid, add photo, full-size view (US2).
 */

export async function renderAlbumView(container, options = {}) {
  if (!container || !options.albumId) return;
  const {
    albumId,
    onBack,
    getAlbum,
    getPhotosForAlbum,
    addPhoto,
    putPhotoBlob,
    getPhotoBlob,
  } = options;

  container.innerHTML = '';

  const album = typeof getAlbum === 'function' ? await getAlbum(albumId) : null;
  const name = (album && album.name) || 'Album';

  const header = document.createElement('header');
  header.style.cssText =
    'padding: 0.75rem 1rem; background: #fff; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: 1rem;';
  const backBtn = document.createElement('button');
  backBtn.textContent = '← Back';
  backBtn.type = 'button';
  backBtn.style.cssText = 'padding: 0.4rem 0.75rem; background: #eee; border: none; border-radius: 6px;';
  backBtn.addEventListener('click', () => onBack && onBack());
  header.appendChild(backBtn);
  const title = document.createElement('h1');
  title.style.cssText = 'margin: 0; font-size: 1.1rem;';
  title.textContent = name;
  header.appendChild(title);
  container.appendChild(header);

  const main = document.createElement('main');
  main.style.cssText = 'padding: 1rem; max-width: 900px; margin: 0 auto;';
  container.appendChild(main);

  const addPhotoBtn = document.createElement('button');
  addPhotoBtn.textContent = 'Add photos';
  addPhotoBtn.type = 'button';
  addPhotoBtn.style.cssText =
    'margin-bottom: 1rem; padding: 0.5rem 1rem; background: #333; color: #fff; border: none; border-radius: 6px;';
  main.appendChild(addPhotoBtn);

  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'image/*';
  fileInput.multiple = true;
  fileInput.style.display = 'none';
  main.appendChild(fileInput);

  const grid = document.createElement('div');
  grid.className = 'photo-grid';
  grid.style.cssText =
    'display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 0.75rem;';
  main.appendChild(grid);

  const modal = document.createElement('div');
  modal.style.cssText =
    'position: fixed; inset: 0; background: rgba(0,0,0,0.9); display: none; align-items: center; justify-content: center; z-index: 100;';
  const modalImg = document.createElement('img');
  modalImg.style.maxWidth = '90vw'; modalImg.style.maxHeight = '90vh'; modalImg.style.objectFit = 'contain';
  let currentModalUrl = null;
  const closeModalBtn = document.createElement('button');
  closeModalBtn.textContent = 'Close';
  closeModalBtn.style.cssText = 'position: absolute; top: 1rem; right: 1rem; padding: 0.5rem 1rem;';
  closeModalBtn.addEventListener('click', () => {
    modal.style.display = 'none';
    if (currentModalUrl) URL.revokeObjectURL(currentModalUrl);
    currentModalUrl = null;
  });
  modal.appendChild(modalImg);
  modal.appendChild(closeModalBtn);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
      if (currentModalUrl) URL.revokeObjectURL(currentModalUrl);
      currentModalUrl = null;
    }
  });
  container.appendChild(modal);

  const TILE_PAGE_SIZE = 50;

  async function loadPhotos() {
    const list = typeof getPhotosForAlbum === 'function' ? await getPhotosForAlbum(albumId) : [];
    return list;
  }

  async function renderTiles(offset = 0, append = false) {
    if (!append) grid.innerHTML = '';
    const allPhotos = await loadPhotos();
    const start = offset;
    const page = allPhotos.slice(start, start + TILE_PAGE_SIZE);
    if (!append && !page.length) {
      const empty = document.createElement('p');
      empty.style.color = '#666';
      empty.textContent = 'No photos yet. Click "Add photos" to add images.';
      grid.appendChild(empty);
      return;
    }
    for (const photo of page) {
      const blob = typeof getPhotoBlob === 'function' ? await getPhotoBlob(photo.id) : null;
      const card = document.createElement('div');
      card.style.cssText =
        'aspect-ratio: 1; background: #eee; border-radius: 8px; overflow: hidden; cursor: pointer;';
      if (blob) {
        const url = URL.createObjectURL(blob);
        const img = document.createElement('img');
        img.src = url;
        img.alt = '';
        img.style.cssText = 'width: 100%; height: 100%; object-fit: cover;';
        img.addEventListener('click', async (e) => {
          e.stopPropagation();
          if (currentModalUrl) URL.revokeObjectURL(currentModalUrl);
          const blob = typeof getPhotoBlob === 'function' ? await getPhotoBlob(photo.id) : null;
          currentModalUrl = blob ? URL.createObjectURL(blob) : null;
          modalImg.src = currentModalUrl || '';
          modal.style.display = 'flex';
        });
        card.appendChild(img);
      } else {
        card.textContent = '…';
        card.style.display = 'flex';
        card.style.alignItems = 'center';
        card.style.justifyContent = 'center';
      }
      grid.appendChild(card);
    }
    const nextOffset = start + page.length;
    if (nextOffset < allPhotos.length) {
      const loadMore = document.createElement('button');
      loadMore.textContent = 'Load more';
      loadMore.type = 'button';
      loadMore.style.cssText = 'grid-column: 1 / -1; padding: 0.5rem; margin-top: 0.5rem;';
      loadMore.addEventListener('click', () => {
        loadMore.remove();
        renderTiles(nextOffset, true);
      });
      grid.appendChild(loadMore);
    }
  }

  addPhotoBtn.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', async (e) => {
    const files = e.target.files;
    if (!files || !files.length) return;
    try {
      for (const file of files) {
        const row = await addPhoto({ albumId, mimeType: file.type });
        await putPhotoBlob(row.id, file);
      }
      fileInput.value = '';
      await renderTiles();
    } catch (err) {
      console.error(err);
      alert('Failed to add photo(s): ' + (err && err.message ? err.message : String(err)));
    }
  });

  await renderTiles();
}
