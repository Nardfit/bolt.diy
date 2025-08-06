/* State */
let allVideos = []; // { id, name }
let shuffledIndexes = [];
let nextIndexPointer = 0;
let tilesCount = 6;
let swapIntervalSeconds = 60;
let swapTimer = null;

const gridEl = document.getElementById('grid');
const emptyEl = document.getElementById('emptyState');
const csvInputEl = document.getElementById('csvInput');
const tilesSelectEl = document.getElementById('tilesSelect');
const swapSecondsEl = document.getElementById('swapSeconds');
const shuffleNowEl = document.getElementById('shuffleNow');
const dropHintEl = document.getElementById('dropHint');

function setGridColumnsByCount(count) {
  // 12-column grid. For:
  // - 4 tiles: 3 cols each (4 per row)
  // - 6 tiles: 4 cols each (3 per row)
  // - 8 tiles: 3 cols each but more rows
  const span = count === 6 ? 4 : 3; // 6=>4, 4=>3, 8=>3
  gridEl.style.gridTemplateColumns = 'repeat(12, 1fr)';
  // Each card will span via inline style
  gridEl.querySelectorAll('.card').forEach(card => {
    card.style.gridColumn = `span ${span}`;
  });
}

function shuffleArrayInPlace(array) {
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function resetShuffle() {
  shuffledIndexes = allVideos.map((_, i) => i);
  shuffleArrayInPlace(shuffledIndexes);
  nextIndexPointer = 0;
}

function parseYoutubeIdFromUrl(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace('www.', '');
    if (host === 'youtu.be') {
      return u.pathname.split('/').filter(Boolean)[0] || null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (u.pathname === '/watch') {
        return u.searchParams.get('v');
      }
      if (u.pathname.startsWith('/shorts/')) {
        return u.pathname.split('/')[2] || null;
      }
      if (u.pathname.startsWith('/embed/')) {
        return u.pathname.split('/')[2] || null;
      }
    }
  } catch (e) {
    // not a valid URL
  }
  // Fallback regex
  const m = String(url).match(/(?:v=|\.be\/|\/embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  return m ? m[1] : null;
}

function normalizeRows(rows) {
  const items = [];
  for (const row of rows) {
    const name = (row.exerciseName || row.name || row.title || '').toString().trim();
    const explicitId = (row.youtubeId || row.videoId || '').toString().trim();
    const url = (row.youtubeUrl || row.url || row.videoUrl || '').toString().trim();
    const id = explicitId || parseYoutubeIdFromUrl(url);
    if (id && name) {
      items.push({ id, name });
    }
  }
  return items;
}

function buildEmbedSrc(id) {
  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: id, // required for loop
    controls: '0',
    modestbranding: '1',
    rel: '0',
    iv_load_policy: '3',
    playsinline: '1',
    enablejsapi: '1',
    fs: '0',
    cc_load_policy: '0'
  });
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

function renderNextSet() {
  if (allVideos.length === 0) return;
  if (shuffledIndexes.length === 0) resetShuffle();

  const chosen = [];
  for (let i = 0; i < tilesCount; i += 1) {
    if (nextIndexPointer >= shuffledIndexes.length) {
      resetShuffle();
    }
    chosen.push(allVideos[shuffledIndexes[nextIndexPointer]]);
    nextIndexPointer += 1;
  }

  // Build DOM
  gridEl.innerHTML = '';
  const span = tilesCount === 6 ? 4 : 3;
  for (const video of chosen) {
    const card = document.createElement('div');
    card.className = 'card';
    card.style.gridColumn = `span ${span}`;

    const player = document.createElement('div');
    player.className = 'player';
    const iframe = document.createElement('iframe');
    iframe.src = buildEmbedSrc(video.id);
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.referrerPolicy = 'origin-when-cross-origin';
    iframe.loading = 'eager';

    const title = document.createElement('div');
    title.className = 'title';
    title.textContent = video.name;

    player.appendChild(iframe);
    card.appendChild(player);
    card.appendChild(title);
    gridEl.appendChild(card);
  }

  setGridColumnsByCount(tilesCount);
}

function startSwapTimer() {
  if (swapTimer) clearInterval(swapTimer);
  if (swapIntervalSeconds <= 0) return;
  swapTimer = setInterval(renderNextSet, swapIntervalSeconds * 1000);
}

function onCsvLoaded(items) {
  allVideos = items;
  resetShuffle();
  emptyEl.style.display = items.length ? 'none' : '';
  renderNextSet();
  startSwapTimer();
}

function handleCsvFile(file) {
  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: (results) => {
      const items = normalizeRows(results.data || []);
      onCsvLoaded(items);
    },
    error: (err) => {
      console.error('CSV parse error', err);
      alert('Failed to read CSV. Please check the file format.');
    }
  });
}

// Events
csvInputEl.addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (file) handleCsvFile(file);
});

tilesSelectEl.addEventListener('change', () => {
  tilesCount = parseInt(tilesSelectEl.value, 10);
  renderNextSet();
});

swapSecondsEl.addEventListener('change', () => {
  const val = Math.max(5, parseInt(swapSecondsEl.value, 10) || 60);
  swapIntervalSeconds = val;
  swapSecondsEl.value = String(val);
  startSwapTimer();
});

shuffleNowEl.addEventListener('click', () => {
  renderNextSet();
});

// Drag & Drop CSV
window.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropHintEl.classList.remove('hidden');
});
window.addEventListener('dragleave', (e) => {
  // Hide when leaving window
  if (e.target === document.documentElement) {
    dropHintEl.classList.add('hidden');
  }
});
window.addEventListener('drop', (e) => {
  e.preventDefault();
  dropHintEl.classList.add('hidden');
  const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  if (file && file.name.endsWith('.csv')) {
    handleCsvFile(file);
  }
});

// Initial grid layout
setGridColumnsByCount(tilesCount);