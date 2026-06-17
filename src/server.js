const express = require('express');
const fs = require('fs');
const path = require('path');
const mime = require('mime-types');
const { organizeFiles, scanFolder, listMediaFiles, resolveCategory, findDuplicates } = require('./organizer');
const { startWatcher, stopWatcher, getWatcherStatus } = require('./watcher');

const app = express();
const PORT = process.env.PORT || 3847;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

function resolveSafePath(inputPath) {
  const resolved = path.resolve(inputPath);
  if (!fs.existsSync(resolved)) {
    throw new Error('Path does not exist');
  }
  return resolved;
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/scan', async (req, res) => {
  try {
    const {
      folder, recursive = false,
      smartImages = false, smartAudio = false, smartDocuments = false,
    } = req.body;
    const resolved = resolveSafePath(folder);
    const stat = fs.statSync(resolved);
    if (!stat.isDirectory()) {
      return res.status(400).json({ error: 'Path is not a directory' });
    }
    const files = scanFolder(resolved, recursive);

    if (smartImages || smartAudio || smartDocuments) {
      for (const file of files) {
        file.category = await resolveCategory(file, { smartImages, smartAudio, smartDocuments });
      }
    }

    res.json({ folder: resolved, count: files.length, files });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/organize', async (req, res) => {
  try {
    const {
      source,
      destination,
      byDate = false,
      dryRun = false,
      recursive = false,
      smartImages = false,
      smartAudio = false,
      smartDocuments = false,
      detectDuplicates = false,
      moveDuplicatesToReview = false,
    } = req.body;
    if (!source || !destination) {
      return res.status(400).json({ error: 'source and destination are required' });
    }
    const src = resolveSafePath(source);
    const dest = resolveSafePath(destination);
    const results = await organizeFiles(src, dest, {
      byDate,
      dryRun,
      recursive,
      smartImages,
      smartAudio,
      smartDocuments,
      detectDuplicates,
      moveDuplicatesToReview,
    });
    res.json(results);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/duplicates', async (req, res) => {
  try {
    const { folder, recursive = false } = req.body;
    const resolved = resolveSafePath(folder);
    const files = scanFolder(resolved, recursive);
    const groups = await findDuplicates(files);
    const extraFiles = groups.reduce((sum, g) => sum + (g.count - 1), 0);
    const reclaimable = groups.reduce((sum, g) => sum + g.size * (g.count - 1), 0);
    res.json({ folder: resolved, groups, totalGroups: groups.length, extraFiles, reclaimable });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/watch/start', (req, res) => {
  try {
    const {
      source, destination, byDate = false,
      smartImages = false, smartAudio = false, smartDocuments = false,
    } = req.body;
    if (!source || !destination) {
      return res.status(400).json({ error: 'source and destination are required' });
    }
    const src = resolveSafePath(source);
    const dest = resolveSafePath(destination);
    const status = startWatcher(src, dest, { byDate, smartImages, smartAudio, smartDocuments });
    res.json({ message: 'Watcher started', ...status });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/watch/stop', (_req, res) => {
  stopWatcher();
  res.json({ message: 'Watcher stopped' });
});

app.get('/api/watch/status', (_req, res) => {
  res.json(getWatcherStatus());
});

app.post('/api/media/list', (req, res) => {
  try {
    const { folder, recursive = true } = req.body;
    const resolved = resolveSafePath(folder);
    const files = listMediaFiles(resolved, recursive);
    res.json({ folder: resolved, count: files.length, files });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/media/stream', (req, res) => {
  try {
    const filePath = resolveSafePath(req.query.path);
    const stat = fs.statSync(filePath);

    if (!stat.isFile()) {
      return res.status(400).json({ error: 'Not a file' });
    }

    const contentType = mime.lookup(filePath) || 'application/octet-stream';
    const range = req.headers.range;

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;

      if (start >= stat.size || end >= stat.size) {
        res.status(416).set({
          'Content-Range': `bytes */${stat.size}`,
        });
        return res.end();
      }

      const chunkSize = end - start + 1;
      const stream = fs.createReadStream(filePath, { start, end });

      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${stat.size}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': contentType,
      });
      stream.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': stat.size,
        'Content-Type': contentType,
        'Accept-Ranges': 'bytes',
      });
      fs.createReadStream(filePath).pipe(res);
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Auto Organize File Manager running at http://localhost:${PORT}`);
});

module.exports = { app, server, PORT };
