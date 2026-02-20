/**
 * Main page: album list grouped by date, create album (US1). Drag-drop in T022–T023.
 */

export async function renderMainPage(container, options = {}) {
  if (!container) return;
  const {
    loadAlbums,
    createAlbum,
    onAlbumClick,
    onCreateAlbum,
    updateAlbumOrder,
  } = options;

  container.innerHTML = '';

  const albums = [];

  const header = document.createElement('header');
  header.style.cssText = 'padding: 1rem; background: #fff; border-bottom: 1px solid #eee;';
  header.innerHTML = '<h1 style="margin:0; font-size:1.25rem;">Photo Albums</h1>';
  container.appendChild(header);

  const main = document.createElement('main');
  main.style.cssText = 'padding: 1rem; max-width: 900px; margin: 0 auto;';
  container.appendChild(main);

  const addBtn = document.createElement('button');
  addBtn.textContent = 'Create album';
  addBtn.type = 'button';
  addBtn.style.cssText =
    'margin-bottom: 1rem; padding: 0.5rem 1rem; background: #333; color: #fff; border: none; border-radius: 6px;';
  main.appendChild(addBtn);

  const listEl = document.createElement('div');
  listEl.className = 'album-list';
  main.appendChild(listEl);

  function groupByDate(list) {
    const groups = {};
    for (const a of list) {
      const d = a.date || '';
      if (!groups[d]) groups[d] = [];
      groups[d].push(a);
    }
    const dates = Object.keys(groups).sort((a, b) => b.localeCompare(a));
    return dates.map((date) => ({ date, albums: groups[date] }));
  }

  function renderList() {
    listEl.innerHTML = '';
    if (!albums.length) {
      const empty = document.createElement('p');
      empty.textContent = 'No albums yet. Click "Create album" to add one.';
      empty.style.color = '#666';
      listEl.appendChild(empty);
      return;
    }
    const groups = groupByDate(albums);
    for (const { date, albums: groupAlbums } of groups) {
      const section = document.createElement('section');
      section.style.marginBottom = '1.5rem';
      const heading = document.createElement('h2');
      heading.style.cssText = 'font-size: 0.9rem; color: #666; margin: 0 0 0.5rem 0;';
      heading.textContent = date;
      section.appendChild(heading);
      const row = document.createElement('div');
      row.style.cssText = 'display: flex; flex-wrap: wrap; gap: 0.75rem;';
      for (const album of groupAlbums) {
        const card = document.createElement('div');
        card.dataset.albumId = album.id;
        card.draggable = true;
        card.style.cssText =
          'padding: 1rem; background: #fff; border: 1px solid #eee; border-radius: 8px; min-width: 160px; cursor: pointer;';
        card.innerHTML = `<strong>${escapeHtml(album.name)}</strong>`;
        card.addEventListener('click', (e) => {
          if (!e.defaultPrevented) onAlbumClick && onAlbumClick(album.id);
        });
        card.addEventListener('dragstart', (e) => {
          e.dataTransfer.setData('text/plain', album.id);
          e.dataTransfer.effectAllowed = 'move';
          card.style.opacity = '0.5';
        });
        card.addEventListener('dragend', () => {
          card.style.opacity = '';
        });
        card.addEventListener('dragover', (e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          card.style.background = '#f0f8ff';
        });
        card.addEventListener('dragleave', () => {
          card.style.background = '';
        });
        card.addEventListener('drop', (e) => {
          e.preventDefault();
          card.style.background = '';
          const dragId = e.dataTransfer.getData('text/plain');
          if (!dragId || dragId === album.id || !updateAlbumOrder) return;
          const orderedIds = albums.map((a) => a.id);
          const fromIdx = orderedIds.indexOf(dragId);
          const toIdx = orderedIds.indexOf(album.id);
          if (fromIdx === -1 || toIdx === -1) return;
          orderedIds.splice(fromIdx, 1);
          orderedIds.splice(toIdx, 0, dragId);
          updateAlbumOrder(orderedIds).then(() => refresh()).catch((err) => console.error(err));
        });
        row.appendChild(card);
      }
      section.appendChild(row);
      listEl.appendChild(section);
    }
  }

  addBtn.addEventListener('click', async () => {
    const name = window.prompt('Album name');
    if (!name || !name.trim()) return;
    try {
      await createAlbum({ name: name.trim() });
      const next = typeof loadAlbums === 'function' ? loadAlbums() : Promise.resolve([]);
      albums.length = 0;
      albums.push(...(await next));
      renderList();
      if (typeof onCreateAlbum === 'function') onCreateAlbum();
    } catch (e) {
      console.error(e);
      alert('Failed to create album: ' + (e && e.message ? e.message : String(e)));
    }
  });

  const initial = typeof loadAlbums === 'function' ? await loadAlbums() : [];
  albums.push(...initial);
  renderList();
}

function escapeHtml(s) {
  const div = document.createElement('div');
  div.textContent = s;
  return div.innerHTML;
}
