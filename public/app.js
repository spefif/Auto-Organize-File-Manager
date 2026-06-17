/* ===== UTILITIES ===== */

function $(id) { return document.getElementById(id); }

let toastTimer = null;
function toast(msg, type = 'info') {
  const el = $('toast');
  el.textContent = msg;
  el.className = `toast ${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast hidden'; }, 3500);
}

function formatBytes(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 ** 2) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 ** 3) return (bytes / 1024 ** 2).toFixed(1) + ' MB';
  return (bytes / 1024 ** 3).toFixed(2) + ' GB';
}

function catClass(category) {
  const map = {
    Photos: 'cat-photos', Videos: 'cat-videos', Audio: 'cat-audio',
    Documents: 'cat-documents', Archives: 'cat-archives', Other: 'cat-other',
    Screenshots: 'cat-screenshots', Memes: 'cat-memes', 'Scanned Documents': 'cat-scanned',
    Renders: 'cat-renders', 'Normal Maps': 'cat-normalmaps', 'Icons & UI Assets': 'cat-icons',
    Textures: 'cat-textures', 'Line Art & Sketches': 'cat-lineart', 'Drawings & Illustrations': 'cat-drawings',
    Music: 'cat-music', 'Voice Memos & Recordings': 'cat-voicememos',
    Invoices: 'cat-invoices', Resumes: 'cat-resumes', Contracts: 'cat-contracts',
    'HDRI / Environment Maps': 'cat-hdri',
  };
  return map[category] || 'cat-other';
}

// Inline SVG icon set (stroke-based, currentColor) — replaces emoji so
// icons render consistently across every platform/font.
const ICONS = {
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/></svg>',
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M7 3v18M17 3v18M2 8h5M2 16h5M17 8h5M17 16h5"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  fileText: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="16" y2="17"/></svg>',
  archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><line x1="10" y1="12" x2="14" y2="12"/></svg>',
  box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>',
  smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>',
  scan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>',
  cpu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg>',
  compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>',
  layout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  droplet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>',
  dollar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
  fileCheck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><polyline points="9 15 11 17 15 13"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
};

function catIcon(category) {
  const map = {
    Photos: 'image', Videos: 'film', Audio: 'music',
    Documents: 'fileText', Archives: 'archive', Other: 'box',
    Screenshots: 'monitor', Memes: 'smile', 'Scanned Documents': 'scan',
    Renders: 'cpu', 'Normal Maps': 'compass', 'Icons & UI Assets': 'layout',
    Textures: 'grid', 'Line Art & Sketches': 'pencil', 'Drawings & Illustrations': 'droplet',
    Music: 'music', 'Voice Memos & Recordings': 'mic',
    Invoices: 'dollar', Resumes: 'user', Contracts: 'fileCheck',
    'HDRI / Environment Maps': 'globe',
  };
  const name = map[category] || 'box';
  return `<span class="cat-icon">${ICONS[name]}</span>`;
}

async function api(endpoint, body = null) {
  const opts = body
    ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
    : { method: 'GET' };
  const res = await fetch(endpoint, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

/* ===== SIDEBAR NAV ===== */
document.querySelectorAll('.nav-item').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    $(`${tab.dataset.tab}-panel`).classList.add('active');
  });
});

/* ===== BROWSE BUTTONS (Electron desktop app only) ===== */
document.querySelectorAll('.browse-btn').forEach(btn => {
  btn.addEventListener('click', async () => {
    const target = $(btn.dataset.target);

    if (!window.organizeAPI?.pickFolder) {
      toast('Browse needs the desktop app — copy the folder path from File Explorer and paste it here.');
      return;
    }

    const folder = await window.organizeAPI.pickFolder();
    if (!folder) return; // user cancelled

    target.value = folder;

    // If picking the "sort" folder and the destination is empty,
    // suggest a sibling "Organized" folder so non-coders don't
    // have to type a path themselves.
    if (target.id === 'source-folder' && !$('dest-folder').value.trim()) {
      const sep = folder.includes('\\') ? '\\' : '/';
      $('dest-folder').value = folder.replace(/[\\/]+$/, '') + sep + 'Organized';
    }
  });
});

/* ===================================================
   ORGANIZER PANEL
   =================================================== */

let scannedFiles = [];

$('detect-duplicates').addEventListener('change', () => {
  $('dup-review-row').classList.toggle('hidden', !$('detect-duplicates').checked);
});

function renderSummary(files) {
  const counts = {};
  for (const f of files) counts[f.category] = (counts[f.category] || 0) + 1;
  const el = $('scan-summary');
  el.innerHTML = '';
  if (!files.length) {
    el.innerHTML = '<p class="empty">No files found in this folder.</p>';
    return;
  }
  for (const [cat, count] of Object.entries(counts)) {
    const badge = document.createElement('span');
    badge.className = 'summary-badge';
    badge.innerHTML = `${catIcon(cat)}${cat} <span class="count">${count}</span>`;
    el.appendChild(badge);
  }
  const total = document.createElement('span');
  total.className = 'summary-badge';
  total.innerHTML = `Total <span class="count">${files.length}</span>`;
  el.appendChild(total);
}

function renderScanTable(files) {
  const el = $('scan-results');
  if (!files.length) { el.innerHTML = ''; return; }

  const rows = files.map(f => `
    <tr>
      <td title="${f.name}">${f.name}</td>
      <td><span class="cat-badge ${catClass(f.category)}">${f.category}</span></td>
      <td>${f.ext || '—'}</td>
      <td>${formatBytes(f.size)}</td>
      <td>${new Date(f.modified).toLocaleDateString()}</td>
    </tr>
  `).join('');

  el.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Name</th><th>Category</th><th>Ext</th><th>Size</th><th>Modified</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderOrganizeResults(results) {
  const el = $('organize-results');
  el.innerHTML = '';

  const sections = [
    { key: 'moved',   label: results.moved?.some(r => r.dryRun) ? 'Preview (dry run)' : 'Moved', cls: m => m.dryRun ? 'dry-run' : 'moved' },
    { key: 'skipped', label: 'Skipped', cls: () => 'skipped' },
    { key: 'errors',  label: 'Errors',  cls: () => 'error' },
  ];

  let hasContent = false;

  for (const { key, label, cls } of sections) {
    const items = results[key] || [];
    if (!items.length) continue;
    hasContent = true;

    const group = document.createElement('div');
    group.className = 'result-group';
    group.innerHTML = `<h3>${label} (${items.length})</h3>`;

    for (const item of items) {
      const div = document.createElement('div');
      div.className = `result-item ${cls(item)}`;

      if (key === 'moved') {
        const from = item.from.split(/[\\/]/).pop();
        const to = item.to.split(/[\\/]/).slice(-3).join('/');
        const dupFlag = item.duplicate ? '<span class="dup-flag">duplicate</span>' : '';
        div.innerHTML = `<span>${from}</span><span class="arrow">→</span><span>${to}</span>${dupFlag}`;
        if (item.duplicate) div.classList.add('duplicate');
      } else if (key === 'skipped') {
        div.textContent = `${item.file} — ${item.reason}`;
      } else {
        div.textContent = `${item.file}: ${item.error}`;
      }

      group.appendChild(div);
    }

    el.appendChild(group);
  }

  if (!hasContent) {
    el.innerHTML = '<p class="empty">Nothing to show.</p>';
  }
}

function renderDuplicates(groups) {
  const card = $('duplicates-card');
  const el = $('duplicates-results');
  el.innerHTML = '';

  if (!groups || !groups.length) {
    card.classList.add('hidden');
    return;
  }

  card.classList.remove('hidden');

  let reclaimable = 0;
  groups.forEach(g => { reclaimable += g.size * (g.count - 1); });

  const summary = document.createElement('p');
  summary.className = 'dup-summary';
  summary.innerHTML = `<strong>${groups.length}</strong> duplicate group(s) found — <strong>${formatBytes(reclaimable)}</strong> could be freed by removing the extra copies.`;
  el.appendChild(summary);

  for (const g of groups) {
    const sorted = [...g.files].sort((a, b) => new Date(a.modified) - new Date(b.modified));
    const [keep, ...extras] = sorted;

    const group = document.createElement('div');
    group.className = 'dup-group';

    const keepRow = document.createElement('div');
    keepRow.className = 'dup-row';
    keepRow.innerHTML = `
      <span class="dup-tag keep">Keep</span>
      <span class="dup-path" title="${keep.path}">${keep.path}</span>
      <span class="dup-size">${formatBytes(g.size)}</span>
    `;
    group.appendChild(keepRow);

    for (const f of extras) {
      const row = document.createElement('div');
      row.className = 'dup-row extra';
      row.innerHTML = `
        <span class="dup-tag extra">Extra</span>
        <span class="dup-path" title="${f.path}">${f.path}</span>
        <span class="dup-size">${formatBytes(g.size)}</span>
      `;
      group.appendChild(row);
    }

    el.appendChild(group);
  }
}

$('btn-scan').addEventListener('click', async () => {
  const folder = $('source-folder').value.trim();
  if (!folder) { toast('Enter a source folder path.', 'error'); return; }

  const recursive = $('recursive').checked;
  const smartImages = $('smart-images').checked;
  const smartAudio = $('smart-audio').checked;
  const smartDocuments = $('smart-documents').checked;
  const detectDup = $('detect-duplicates').checked;

  try {
    $('btn-scan').disabled = true;
    $('btn-scan').textContent = 'Scanning…';

    const data = await api('/api/scan', { folder, recursive, smartImages, smartAudio, smartDocuments });
    scannedFiles = data.files;
    renderSummary(data.files);
    renderScanTable(data.files);

    if (detectDup) {
      const dupData = await api('/api/duplicates', { folder, recursive });
      renderDuplicates(dupData.groups);
    } else {
      renderDuplicates([]);
    }

    toast(`Found ${data.count} files.`, 'success');
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    $('btn-scan').disabled = false;
    $('btn-scan').textContent = 'Preview Folder';
  }
});

$('btn-organize').addEventListener('click', async () => {
  const source = $('source-folder').value.trim();
  const destination = $('dest-folder').value.trim();
  if (!source || !destination) { toast('Enter both source and destination folders.', 'error'); return; }

  const dryRun = $('dry-run').checked;
  try {
    $('btn-organize').disabled = true;
    $('btn-organize').textContent = dryRun ? 'Previewing…' : 'Sorting…';
    const results = await api('/api/organize', {
      source, destination,
      byDate: $('by-date').checked,
      dryRun,
      recursive: $('recursive').checked,
      smartImages: $('smart-images').checked,
      smartAudio: $('smart-audio').checked,
      smartDocuments: $('smart-documents').checked,
      detectDuplicates: $('detect-duplicates').checked,
      moveDuplicatesToReview: $('move-duplicates').checked,
    });
    renderOrganizeResults(results);
    renderDuplicates(results.duplicates || []);
    const moved = results.moved?.length || 0;
    const errs  = results.errors?.length || 0;
    toast(
      dryRun
        ? `Preview: ${moved} file(s) would be moved.`
        : `Done. ${moved} moved, ${errs} error(s).`,
      errs ? 'error' : 'success'
    );
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    $('btn-organize').disabled = false;
    $('btn-organize').textContent = 'Sort Files';
  }
});

/* ===== WATCHER ===== */
let watchActive = false;

async function syncWatchButtons() {
  try {
    const status = await api('/api/watch/status');
    watchActive = status.active;
  } catch (_) { watchActive = false; }
  $('btn-watch').disabled = watchActive;
  $('btn-stop-watch').disabled = !watchActive;
  $('watch-status').textContent = watchActive
    ? `Watching: ${$('source-folder').value || '…'}`
    : '';

  $('header-status-dot').classList.toggle('on', watchActive);
  $('header-status-text').textContent = watchActive ? 'Auto-sort on' : 'Auto-sort off';
}

$('btn-watch').addEventListener('click', async () => {
  const source = $('source-folder').value.trim();
  const destination = $('dest-folder').value.trim();
  if (!source || !destination) { toast('Enter both source and destination folders.', 'error'); return; }
  try {
    await api('/api/watch/start', {
      source, destination,
      byDate: $('by-date').checked,
      smartImages: $('smart-images').checked,
      smartAudio: $('smart-audio').checked,
      smartDocuments: $('smart-documents').checked,
    });
    toast('Auto-sort started.', 'success');
    syncWatchButtons();
  } catch (err) {
    toast(err.message, 'error');
  }
});

$('btn-stop-watch').addEventListener('click', async () => {
  try {
    await api('/api/watch/stop');
    toast('Auto-sort stopped.');
    syncWatchButtons();
  } catch (err) {
    toast(err.message, 'error');
  }
});

syncWatchButtons();

/* ===================================================
   MEDIA PLAYER — CUSTOM CONTROLS
   =================================================== */

const video        = $('video-player');
const placeholder  = $('player-placeholder');
const clickOverlay = $('click-overlay');
const bufferingEl  = $('buffering');

// Seek bar
const seekBar      = $('seek-bar');
const seekFill     = $('seek-fill');
const seekBuffered = $('seek-buffered');
const seekThumb    = $('seek-thumb');
const timeCurrent  = $('time-current');
const timeTotal    = $('time-total');

// Buttons
const btnPlayPause = $('btn-play-pause');
const iconPlay     = $('icon-play');
const iconPause    = $('icon-pause');
const btnPrev      = $('btn-prev');
const btnNext      = $('btn-next');
const btnSkipBack  = $('btn-skip-back');
const btnSkipFwd   = $('btn-skip-fwd');

// Volume
const btnMute      = $('btn-mute');
const iconVolOn    = $('icon-vol-on');
const iconVolOff   = $('icon-vol-off');
const volumeBar    = $('volume-bar');
const volumeFill   = $('volume-fill');
const volumeThumb  = $('volume-thumb');

// Speed
const btnSpeed     = $('btn-speed');
const speedMenu    = $('speed-menu');

// Fullscreen
const btnFs        = $('btn-fullscreen');
const iconFsEnter  = $('icon-fs-enter');
const iconFsExit   = $('icon-fs-exit');
const videoWrapper = $('video-wrapper');

let mediaFiles   = [];
let currentIndex = -1;
let lastVolume   = 1;

/* ── Helpers ────────────────────────────────────────── */
function formatTime(s) {
  if (isNaN(s) || s < 0) return '0:00';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60).toString().padStart(2, '0');
  return h > 0 ? `${h}:${m.toString().padStart(2,'0')}:${sec}` : `${m}:${sec}`;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function barPercent(bar, e) {
  const rect = bar.getBoundingClientRect();
  return clamp((e.clientX - rect.left) / rect.width, 0, 1);
}

/* ── Play / Pause ───────────────────────────────────── */
function setPlayingUI(playing) {
  iconPlay.classList.toggle('hidden', playing);
  iconPause.classList.toggle('hidden', !playing);
}

function togglePlay() {
  if (!video.src) return;
  video.paused ? video.play() : video.pause();
}

btnPlayPause.addEventListener('click', togglePlay);
clickOverlay.addEventListener('click', togglePlay);

video.addEventListener('play',  () => setPlayingUI(true));
video.addEventListener('pause', () => setPlayingUI(false));
video.addEventListener('ended', () => {
  setPlayingUI(false);
  if (mediaFiles.length) playMedia((currentIndex + 1) % mediaFiles.length);
});

/* ── Buffering ──────────────────────────────────────── */
video.addEventListener('waiting', () => bufferingEl.classList.remove('hidden'));
video.addEventListener('playing', () => bufferingEl.classList.add('hidden'));
video.addEventListener('canplay', () => bufferingEl.classList.add('hidden'));

/* ── Time / progress ────────────────────────────────── */
video.addEventListener('timeupdate', updateProgress);
video.addEventListener('progress',   updateBuffered);
video.addEventListener('durationchange', () => {
  timeTotal.textContent = formatTime(video.duration);
});

function updateProgress() {
  if (!video.duration) return;
  const pct = (video.currentTime / video.duration) * 100;
  seekFill.style.width  = pct + '%';
  seekThumb.style.left  = pct + '%';
  timeCurrent.textContent = formatTime(video.currentTime);
}

function updateBuffered() {
  if (!video.duration || !video.buffered.length) return;
  const pct = (video.buffered.end(video.buffered.length - 1) / video.duration) * 100;
  seekBuffered.style.width = pct + '%';
}

/* ── Seek bar drag ──────────────────────────────────── */
let seekDragging = false;

seekBar.addEventListener('mousedown', e => {
  seekDragging = true;
  seekBar.classList.add('dragging');
  scrubTo(barPercent(seekBar, e));
});

document.addEventListener('mousemove', e => {
  if (!seekDragging) return;
  scrubTo(barPercent(seekBar, e));
});

document.addEventListener('mouseup', () => {
  if (seekDragging) { seekDragging = false; seekBar.classList.remove('dragging'); }
});

function scrubTo(pct) {
  if (!video.duration) return;
  video.currentTime = pct * video.duration;
  seekFill.style.width = (pct * 100) + '%';
  seekThumb.style.left = (pct * 100) + '%';
  timeCurrent.textContent = formatTime(video.currentTime);
}

/* ── Skip ───────────────────────────────────────────── */
btnSkipBack.addEventListener('click', () => { video.currentTime = Math.max(0, video.currentTime - 10); });
btnSkipFwd.addEventListener('click',  () => { video.currentTime = Math.min(video.duration || 0, video.currentTime + 10); });

/* ── Volume ─────────────────────────────────────────── */
function setVolume(v) {
  v = clamp(v, 0, 1);
  video.volume = v;
  video.muted  = v === 0;
  volumeFill.style.width = (v * 100) + '%';
  volumeThumb.style.left = (v * 100) + '%';
  iconVolOn.classList.toggle('hidden',  v === 0);
  iconVolOff.classList.toggle('hidden', v > 0);
}

// Init at 100%
setVolume(1);

btnMute.addEventListener('click', () => {
  if (video.muted || video.volume === 0) {
    setVolume(lastVolume || 1);
  } else {
    lastVolume = video.volume;
    setVolume(0);
  }
});

let volDragging = false;

volumeBar.addEventListener('mousedown', e => {
  volDragging = true;
  volumeBar.classList.add('dragging');
  setVolume(barPercent(volumeBar, e));
});

document.addEventListener('mousemove', e => {
  if (!volDragging) return;
  setVolume(barPercent(volumeBar, e));
});

document.addEventListener('mouseup', () => {
  if (volDragging) { volDragging = false; volumeBar.classList.remove('dragging'); }
});

/* ── Speed ──────────────────────────────────────────── */
btnSpeed.addEventListener('click', (e) => {
  e.stopPropagation();
  speedMenu.classList.toggle('hidden');
});

document.addEventListener('click', () => speedMenu.classList.add('hidden'));

speedMenu.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const speed = parseFloat(btn.dataset.speed);
    video.playbackRate = speed;
    btnSpeed.textContent = speed === 1 ? '1×' : `${speed}×`;
    speedMenu.querySelectorAll('button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    speedMenu.classList.add('hidden');
  });
});

/* ── Fullscreen ─────────────────────────────────────── */
btnFs.addEventListener('click', () => {
  if (!document.fullscreenElement) {
    (videoWrapper.requestFullscreen || videoWrapper.webkitRequestFullscreen).call(videoWrapper);
  } else {
    (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  }
});

document.addEventListener('fullscreenchange', () => {
  const isFs = !!document.fullscreenElement;
  iconFsEnter.classList.toggle('hidden', isFs);
  iconFsExit.classList.toggle('hidden', !isFs);
});

/* ── Load & play from playlist ──────────────────────── */
function playMedia(index) {
  const file = mediaFiles[index];
  if (!file) return;
  currentIndex = index;

  document.querySelectorAll('#media-list li').forEach((li, i) => {
    li.classList.toggle('active', i === index);
    if (i === index) li.scrollIntoView({ block: 'nearest' });
  });

  const url = `/api/media/stream?path=${encodeURIComponent(file.path)}`;
  video.src = url;
  placeholder.style.display = 'none';
  video.play().catch(() => {});

  $('now-playing').textContent = file.name;
  $('codec-hint').textContent  = '';

  video.onerror = () => {
    const ext = file.ext.toLowerCase();
    if (!['.mp4','.webm','.ogg','.m4v','.ogv'].includes(ext)) {
      $('codec-hint').textContent =
        `${ext.toUpperCase()} may not play natively. Try Chrome or convert to MP4.`;
    }
  };
}

/* ── Prev / Next ────────────────────────────────────── */
btnPrev.addEventListener('click', () => {
  if (!mediaFiles.length) return;
  playMedia((currentIndex - 1 + mediaFiles.length) % mediaFiles.length);
});

btnNext.addEventListener('click', () => {
  if (!mediaFiles.length) return;
  playMedia((currentIndex + 1) % mediaFiles.length);
});

/* ── Keyboard shortcuts ─────────────────────────────── */
document.addEventListener('keydown', (e) => {
  // Don't fire when typing in an input
  if (e.target.tagName === 'INPUT') return;

  switch (e.key) {
    case ' ':
    case 'k':
      e.preventDefault(); togglePlay(); break;
    case 'ArrowRight':
    case 'l':
      e.preventDefault(); video.currentTime += 10; break;
    case 'ArrowLeft':
    case 'j':
      e.preventDefault(); video.currentTime -= 10; break;
    case 'ArrowUp':
      e.preventDefault(); setVolume(clamp(video.volume + 0.1, 0, 1)); break;
    case 'ArrowDown':
      e.preventDefault(); setVolume(clamp(video.volume - 0.1, 0, 1)); break;
    case 'm':
    case 'M':
      btnMute.click(); break;
    case 'f':
    case 'F':
      btnFs.click(); break;
    case 'n':
      if (mediaFiles.length) playMedia((currentIndex + 1) % mediaFiles.length); break;
    case 'p':
      if (mediaFiles.length) playMedia((currentIndex - 1 + mediaFiles.length) % mediaFiles.length); break;
  }
});

/* ── Build media library list ───────────────────────── */
function buildMediaList(files) {
  const list = $('media-list');
  list.innerHTML = '';

  if (!files.length) {
    list.innerHTML = '<li class="empty" style="cursor:default;padding:1.5rem;text-align:center;color:var(--muted)">No media files found.</li>';
    return;
  }

  files.forEach((f, i) => {
    const li = document.createElement('li');
    const isVideo = ['.mp4','.mkv','.avi','.mov','.webm','.m4v','.ogv',
                     '.flv','.wmv','.mpg','.mpeg','.ts','.m2ts'].includes(f.ext.toLowerCase());
    li.innerHTML = `<span class="icon">${isVideo ? ICONS.film : ICONS.music}</span><span title="${f.path}">${f.name}</span>`;
    li.addEventListener('click', () => playMedia(i));
    list.appendChild(li);
  });
}

/* ── Load media button ──────────────────────────────── */
$('btn-load-media').addEventListener('click', async () => {
  const folder = $('media-folder').value.trim();
  if (!folder) { toast('Enter a media folder path.', 'error'); return; }
  try {
    $('btn-load-media').disabled = true;
    $('btn-load-media').textContent = 'Searching…';
    const data = await api('/api/media/list', { folder, recursive: true });
    mediaFiles = data.files;
    buildMediaList(data.files);
    toast(`Loaded ${data.count} media file(s).`, 'success');
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    $('btn-load-media').disabled = false;
    $('btn-load-media').textContent = 'Find Media';
  }
});
