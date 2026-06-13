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
  };
  return map[category] || 'cat-other';
}

function iconSvg(name) {
  const icons = {
    Photos: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M4 7h4l2-3h4l2 3h4v12H4V7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 13.5h.01" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    Videos: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="10,8 16,12 10,16" fill="currentColor"/></svg>',
    Audio: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M9 8v8a3 3 0 1 0 3-3V8h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    Documents: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M6 3h9l5 5v13H6V3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><polyline points="15 3 15 8 20 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    Archives: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M4 7h16v10H4z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 11h16" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    Other: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M4 8l8-4 8 4v8l-8 4-8-4V8z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 4v8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M4 8l8 4 8-4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    Screenshots: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 20h8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 16v4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    Memes: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 11h.01M15 11h.01" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M8 16c1.5 1.5 4.5 1.5 6 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    'Scanned Documents': '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M6 3h12v18H6z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 7h6M9 11h6M9 15h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  };
  return icons[name] || icons.Other;
}

function catIcon(category) {
  return iconSvg(category);
}

function getMediaIcon(isVideo) {
  if (isVideo) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><polygon points="10,8 16,12 10,16" fill="currentColor"/></svg>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="icon-svg" aria-hidden="true"><path d="M9 8v8a3 3 0 1 0 3-3V8h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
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

/* ===== TABS ===== */
document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    $(`${tab.dataset.tab}-panel`).classList.add('active');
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
    badge.innerHTML = `${catIcon(cat)} ${cat} <span>${count}</span>`;
    el.appendChild(badge);
  }
  const total = document.createElement('span');
  total.className = 'summary-badge';
  total.innerHTML = `Total <span>${files.length}</span>`;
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
  const detectDup = $('detect-duplicates').checked;

  try {
    $('btn-scan').disabled = true;
    $('btn-scan').textContent = 'Scanning…';

    const data = await api('/api/scan', { folder, recursive, smartImages });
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
    $('btn-scan').textContent = 'Scan';
  }
});

$('btn-organize').addEventListener('click', async () => {
  const source = $('source-folder').value.trim();
  const destination = $('dest-folder').value.trim();
  if (!source || !destination) { toast('Enter both source and destination folders.', 'error'); return; }

  const dryRun = $('dry-run').checked;
  try {
    $('btn-organize').disabled = true;
    $('btn-organize').textContent = dryRun ? 'Previewing…' : 'Organizing…';
    const results = await api('/api/organize', {
      source, destination,
      byDate: $('by-date').checked,
      dryRun,
      recursive: $('recursive').checked,
      smartImages: $('smart-images').checked,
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
    $('btn-organize').textContent = 'Organize Now';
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
}

$('btn-watch').addEventListener('click', async () => {
  const source = $('source-folder').value.trim();
  const destination = $('dest-folder').value.trim();
  if (!source || !destination) { toast('Enter both source and destination folders.', 'error'); return; }
  try {
    await api('/api/watch/start', { source, destination, byDate: $('by-date').checked });
    toast('Auto-watch started.', 'success');
    syncWatchButtons();
  } catch (err) {
    toast(err.message, 'error');
  }
});

$('btn-stop-watch').addEventListener('click', async () => {
  try {
    await api('/api/watch/stop');
    toast('Auto-watch stopped.');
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
    li.innerHTML = `<span class="icon">${getMediaIcon(isVideo)}</span><span title="${f.path}">${f.name}</span>`;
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
    $('btn-load-media').textContent = 'Loading…';
    const data = await api('/api/media/list', { folder, recursive: true });
    mediaFiles = data.files;
    buildMediaList(data.files);
    toast(`Loaded ${data.count} media file(s).`, 'success');
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    $('btn-load-media').disabled = false;
    $('btn-load-media').textContent = 'Load Media';
  }
});
