const fs = require('fs');
const path = require('path');

const CATEGORIES = {
  Photos: new Set([
    '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.heic', '.heif',
    '.tiff', '.tif', '.raw', '.cr2', '.nef', '.arw', '.svg', '.ico',
  ]),
  Documents: new Set([
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx',
    '.txt', '.rtf', '.odt', '.ods', '.odp', '.csv', '.md', '.json',
    '.xml', '.html', '.htm', '.epub',
  ]),
  Videos: new Set([
    '.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm', '.m4v',
    '.mpeg', '.mpg', '.3gp', '.ogv', '.ts', '.m2ts', '.vob',
  ]),
  Audio: new Set([
    '.mp3', '.wav', '.flac', '.aac', '.ogg', '.wma', '.m4a', '.opus',
  ]),
  Archives: new Set([
    '.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.xz',
  ]),
};

function getCategory(ext) {
  const lower = ext.toLowerCase();
  for (const [category, extensions] of Object.entries(CATEGORIES)) {
    if (extensions.has(lower)) return category;
  }
  return 'Other';
}

function isMediaFile(ext) {
  const lower = ext.toLowerCase();
  return CATEGORIES.Videos.has(lower) || CATEGORIES.Audio.has(lower);
}

function safeMove(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.renameSync(src, dest);
    return dest;
  }

  const dir = path.dirname(dest);
  const ext = path.extname(dest);
  const base = path.basename(dest, ext);
  let counter = 1;
  let candidate;

  do {
    candidate = path.join(dir, `${base} (${counter})${ext}`);
    counter++;
  } while (fs.existsSync(candidate));

  fs.renameSync(src, candidate);
  return candidate;
}

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function scanFolder(folderPath, recursive = false) {
  const results = [];

  if (!fs.existsSync(folderPath)) {
    throw new Error(`Folder not found: ${folderPath}`);
  }

  const entries = fs.readdirSync(folderPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(folderPath, entry.name);

    if (entry.isDirectory()) {
      if (recursive) {
        results.push(...scanFolder(fullPath, true));
      }
      continue;
    }

    if (!entry.isFile()) continue;

    const ext = path.extname(entry.name);
    const stat = fs.statSync(fullPath);

    results.push({
      name: entry.name,
      path: fullPath,
      ext,
      category: getCategory(ext),
      size: stat.size,
      modified: stat.mtime.toISOString(),
    });
  }

  return results;
}

function organizeFiles(sourceFolder, destFolder, options = {}) {
  const { byDate = false, dryRun = false, recursive = false } = options;
  const files = scanFolder(sourceFolder, recursive);
  const results = { moved: [], skipped: [], errors: [] };

  for (const file of files) {
    try {
      let targetDir = path.join(destFolder, file.category);

      if (byDate) {
        const date = new Date(file.modified);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        targetDir = path.join(targetDir, String(year), month);
      }

      ensureDir(targetDir);
      const targetPath = path.join(targetDir, file.name);

      if (path.resolve(file.path) === path.resolve(targetPath)) {
        results.skipped.push({ file: file.name, reason: 'Already in place' });
        continue;
      }

      if (dryRun) {
        results.moved.push({
          from: file.path,
          to: targetPath,
          category: file.category,
          dryRun: true,
        });
        continue;
      }

      const finalPath = safeMove(file.path, targetPath);
      results.moved.push({
        from: file.path,
        to: finalPath,
        category: file.category,
      });
    } catch (err) {
      results.errors.push({ file: file.path, error: err.message });
    }
  }

  return results;
}

function listMediaFiles(folderPath, recursive = true) {
  return scanFolder(folderPath, recursive).filter((f) => isMediaFile(f.ext));
}

module.exports = {
  CATEGORIES,
  getCategory,
  isMediaFile,
  scanFolder,
  organizeFiles,
  listMediaFiles,
};
