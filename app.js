/* Config */
const DEFAULT_TILE_COUNT = 6;
const DEFAULT_SWAP_SECONDS = 60;
const LOCAL_STORAGE_KEYS = {
  tileCount: "videoWall.tileCount",
  swapSeconds: "videoWall.swapSeconds",
};

/* State */
let allVideos = []; // { exerciseName, videoId, rawUrl }
let shuffledIndices = [];
let shuffledCursor = 0;
let swapTimer = null;

/* Elements */
const gridEl = document.getElementById("grid");
const tilesSelectEl = document.getElementById("tilesSelect");
const swapSecondsEl = document.getElementById("swapSeconds");
const csvFileEl = document.getElementById("csvFile");
const statusEl = document.getElementById("status");

/* Utils */
function setStatus(text) {
  statusEl.textContent = text || "";
}

function saveSetting(key, value) {
  try { localStorage.setItem(key, String(value)); } catch {}
}
function loadSetting(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}

function getTileCount() {
  const count = parseInt(tilesSelectEl.value, 10);
  return Number.isFinite(count) ? count : DEFAULT_TILE_COUNT;
}

function getSwapSeconds() {
  const secs = parseInt(swapSecondsEl.value, 10);
  return Number.isFinite(secs) && secs >= 5 ? secs : DEFAULT_SWAP_SECONDS;
}

function pickColumnsForTiles(tiles) {
  if (tiles <= 4) return 2; // 2x2
  if (tiles <= 6) return 3; // 3x2
  return 4; // 4x2 for 8
}

function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function rebuildShuffledIndices() {
  shuffledIndices = shuffleArray(Array.from({ length: allVideos.length }, (_, i) => i));
  shuffledCursor = 0;
}

function getNextBatch(count) {
  if (allVideos.length === 0) return [];
  if (count >= allVideos.length) {
    // If asking for more than available, just reshuffle and slice
    rebuildShuffledIndices();
    return shuffledIndices.slice(0, Math.min(count, allVideos.length)).map(i => allVideos[i]);
  }

  const result = [];
  while (result.length < count) {
    if (shuffledCursor >= shuffledIndices.length) {
      rebuildShuffledIndices();
    }
    const idx = shuffledIndices[shuffledCursor++];
    result.push(allVideos[idx]);
  }
  return result;
}

function extractYouTubeId(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const u = new URL(url);
    // patterns: youtu.be/<id>, youtube.com/watch?v=<id>, youtube.com/embed/<id>
    if (u.hostname.includes("youtu.be")) {
      return u.pathname.split("/").filter(Boolean)[0] || null;
    }
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtube-nocookie.com")) {
      if (u.pathname.startsWith("/watch")) {
        return u.searchParams.get("v");
      }
      if (u.pathname.startsWith("/embed/")) {
        return u.pathname.split("/").filter(Boolean)[1] || null;
      }
      // shorts
      if (u.pathname.startsWith("/shorts/")) {
        return u.pathname.split("/").filter(Boolean)[1] || null;
      }
    }
  } catch {}
  // Fallback: if the input looks like a bare ID
  if (/^[a-zA-Z0-9_-]{6,15}$/.test(url)) return url;
  return null;
}

function buildYouTubeEmbedSrc(videoId) {
  const params = new URLSearchParams({
    autoplay: "1",
    mute: "1",
    playsinline: "1",
    loop: "1",
    playlist: videoId, // required for single-video looping
    rel: "0",
    modestbranding: "1",
    controls: "0",
    iv_load_policy: "3",
    fs: "0",
    showinfo: "0",
    enablejsapi: "0",
    disablekb: "1"
  });
  return `https://www.youtube-nocookie.com/embed/${videoId}?${params.toString()}`;
}

function clearGrid() {
  gridEl.innerHTML = "";
}

function applyGridColumns(tiles) {
  gridEl.classList.remove("cols-2", "cols-3", "cols-4");
  const cols = pickColumnsForTiles(tiles);
  gridEl.classList.add(`cols-${cols}`);
}

function renderTiles(tiles) {
  applyGridColumns(tiles);
  clearGrid();

  const batch = getNextBatch(tiles);
  if (batch.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "Load a CSV with columns: exerciseName, videoUrl";
    gridEl.appendChild(empty);
    return;
  }

  for (const item of batch) {
    const card = document.createElement("div");
    card.className = "card";

    const wrapper = document.createElement("div");
    wrapper.className = "video-wrapper";

    const iframe = document.createElement("iframe");
    iframe.src = buildYouTubeEmbedSrc(item.videoId);
    iframe.allow = "autoplay; encrypted-media; picture-in-picture";
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.loading = "lazy";

    const caption = document.createElement("div");
    caption.className = "caption";
    caption.textContent = item.exerciseName || "";

    wrapper.appendChild(iframe);
    card.appendChild(wrapper);
    card.appendChild(caption);
    gridEl.appendChild(card);
  }
}

function stopSwapTimer() {
  if (swapTimer) {
    clearInterval(swapTimer);
    swapTimer = null;
  }
}

function startSwapTimer() {
  stopSwapTimer();
  const secs = getSwapSeconds();
  if (!Number.isFinite(secs) || secs < 5) return;
  swapTimer = setInterval(() => {
    renderTiles(getTileCount());
  }, secs * 1000);
}

function normalizeRow(row) {
  const exerciseName = row.exerciseName ?? row.ExerciseName ?? row.exercise_name ?? row.name ?? "";
  const url = row.videoUrl ?? row.url ?? row.youtube ?? row.youtubeUrl ?? row.link ?? row.Video ?? row.video ?? "";
  const videoId = extractYouTubeId(url);
  if (!videoId) return null;
  return { exerciseName: String(exerciseName || "").trim(), videoId, rawUrl: url };
}

function ingestRows(rows) {
  const items = [];
  for (const row of rows) {
    const obj = normalizeRow(row);
    if (obj) items.push(obj);
  }
  allVideos = items;
  setStatus(`${allVideos.length} videos loaded`);
  rebuildShuffledIndices();
  renderTiles(getTileCount());
  startSwapTimer();
}

function parseCsvText(text) {
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true, dynamicTyping: false });
  if (parsed.errors && parsed.errors.length) {
    console.warn("CSV parse errors:", parsed.errors);
  }
  ingestRows(parsed.data || []);
}

async function tryLoadDefaultCsv() {
  try {
    const res = await fetch("./videos.csv", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    parseCsvText(text);
  } catch (e) {
    setStatus("No videos.csv found. Use Load CSV to select a file.");
  }
}

function initSettings() {
  // Load saved settings
  const savedTiles = parseInt(loadSetting(LOCAL_STORAGE_KEYS.tileCount, DEFAULT_TILE_COUNT), 10);
  const savedSecs = parseInt(loadSetting(LOCAL_STORAGE_KEYS.swapSeconds, DEFAULT_SWAP_SECONDS), 10);
  tilesSelectEl.value = [4,6,8].includes(savedTiles) ? String(savedTiles) : String(DEFAULT_TILE_COUNT);
  swapSecondsEl.value = Number.isFinite(savedSecs) ? String(savedSecs) : String(DEFAULT_SWAP_SECONDS);

  tilesSelectEl.addEventListener("change", () => {
    saveSetting(LOCAL_STORAGE_KEYS.tileCount, getTileCount());
    renderTiles(getTileCount());
  });
  swapSecondsEl.addEventListener("change", () => {
    saveSetting(LOCAL_STORAGE_KEYS.swapSeconds, getSwapSeconds());
    startSwapTimer();
  });
}

function initCsvInput() {
  csvFileEl.addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setStatus("Loading CSV…");
    const text = await file.text();
    parseCsvText(text);
  });
}

function init() {
  initSettings();
  initCsvInput();
  tryLoadDefaultCsv();
}

window.addEventListener("DOMContentLoaded", init);