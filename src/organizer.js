const fs = require('fs');
const path = require('path');
const { resolveCategory, findDuplicates } = require('./smartAnalyzer');

// ─────────────────────────────────────────────────────────────
//  EXTENSION MAP
//  Each key is the folder name the file will land in.
//  Mix of software names (Blender, Photoshop…) and
//  type names (Photos, Videos, Audio…) as requested.
// ─────────────────────────────────────────────────────────────
const EXTENSION_MAP = {

  // ── Images / Photos ──────────────────────────────────────
  'Photos': [
    '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp',
    '.heic', '.heif', '.tiff', '.tif', '.ico', '.jfif',
    '.avif', '.pnm', '.ppm', '.pgm', '.pbm',
  ],

  // ── Raw camera formats ────────────────────────────────────
  'RAW Photos': [
    '.raw', '.cr2', '.cr3', '.nef', '.nrw', '.arw',
    '.orf', '.rw2', '.dng', '.raf', '.srw', '.x3f',
    '.pef', '.3fr', '.kdc', '.mef', '.mos', '.rwl',
  ],

  // ── Vector / SVG ──────────────────────────────────────────
  'Vector Graphics': [
    '.svg', '.svgz', '.eps', '.emf', '.wmf',
  ],

  // ── Videos ───────────────────────────────────────────────
  'Videos': [
    '.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv',
    '.webm', '.m4v', '.mpeg', '.mpg', '.3gp', '.ogv',
    '.ts', '.m2ts', '.mts', '.vob', '.divx', '.rmvb',
    '.asf', '.f4v', '.h264', '.h265', '.hevc',
  ],

  // ── Audio ─────────────────────────────────────────────────
  'Audio': [
    '.mp3', '.wav', '.flac', '.aac', '.ogg', '.wma',
    '.m4a', '.opus', '.aiff', '.aif', '.au', '.ra',
    '.mid', '.midi', '.amr', '.ape', '.wv', '.mka',
  ],

  // ── Adobe Photoshop ───────────────────────────────────────
  'Photoshop': [
    '.psd', '.psb', '.pdd',
  ],

  // ── Adobe Illustrator ─────────────────────────────────────
  'Illustrator': [
    '.ai', '.ait',
  ],

  // ── Adobe InDesign ────────────────────────────────────────
  'InDesign': [
    '.indd', '.indt', '.indl', '.indb',
  ],

  // ── Adobe Premiere / After Effects ────────────────────────
  'Adobe Video': [
    '.prproj', '.aep', '.aet', '.mogrt', '.ppj',
  ],

  // ── Adobe Acrobat / PDF ───────────────────────────────────
  'PDFs': [
    '.pdf',
  ],

  // ── Adobe XD ──────────────────────────────────────────────
  'Adobe XD': [
    '.xd',
  ],

  // ── Blender ───────────────────────────────────────────────
  'Blender': [
    '.blend', '.blend1', '.blend2',
  ],

  // ── Autodesk (3ds Max, Maya, AutoCAD, Fusion) ─────────────
  'Autodesk': [
    '.max', '.ma', '.mb', '.dwg', '.dxf', '.dwf',
    '.f3d', '.f3z', '.iam', '.ipt', '.ipj',
  ],

  // ── Cinema 4D ─────────────────────────────────────────────
  'Cinema 4D': [
    '.c4d',
  ],

  // ── ZBrush ────────────────────────────────────────────────
  'ZBrush': [
    '.ztl', '.zpr', '.zbp',
  ],

  // ── Houdini ───────────────────────────────────────────────
  'Houdini': [
    '.hip', '.hipnc', '.hiplc', '.hda', '.otl',
  ],

  // ── Unreal Engine ─────────────────────────────────────────
  'Unreal Engine': [
    '.uproject', '.uasset', '.umap', '.upk', '.udk',
  ],

  // ── Unity ─────────────────────────────────────────────────
  'Unity': [
    '.unity', '.unitypackage', '.prefab', '.mat', '.meta',
  ],

  // ── Generic 3D files ──────────────────────────────────────
  '3D Files': [
    '.obj', '.fbx', '.stl', '.dae', '.gltf', '.glb',
    '.3ds', '.ply', '.x3d', '.abc', '.usd', '.usda',
    '.usdz', '.vrm', '.wrl', '.step', '.stp', '.iges',
    '.igs', '.brep', '.3mf', '.amf',
  ],

  // ── HDRI / environment & lighting maps ────────────────────
  'HDRI / Environment Maps': [
    '.hdr', '.exr',
  ],

  // ── Game/3D texture files (by extension alone — content is
  //    already baked into the format, no pixel reading needed) ──
  'Textures': [
    '.tga', '.dds', '.ktx', '.ktx2', '.basis',
  ],

  // ── Figma ─────────────────────────────────────────────────
  'Figma': [
    '.fig',
  ],

  // ── Sketch ────────────────────────────────────────────────
  'Sketch': [
    '.sketch',
  ],

  // ── Microsoft Word ────────────────────────────────────────
  'Word Documents': [
    '.doc', '.docx', '.docm', '.dot', '.dotx', '.dotm', '.rtf', '.odt',
  ],

  // ── Microsoft Excel ───────────────────────────────────────
  'Excel Spreadsheets': [
    '.xls', '.xlsx', '.xlsm', '.xlsb', '.xlt', '.xltx',
    '.xltm', '.ods', '.csv', '.tsv',
  ],

  // ── Microsoft PowerPoint ──────────────────────────────────
  'PowerPoint Presentations': [
    '.ppt', '.pptx', '.pptm', '.pot', '.potx', '.potm',
    '.pps', '.ppsx', '.odp',
  ],

  // ── Plain text / Notes ────────────────────────────────────
  'Text Files': [
    '.txt', '.md', '.markdown', '.rst', '.log', '.nfo',
    '.text', '.1st', '.me',
  ],

  // ── eBooks ────────────────────────────────────────────────
  'eBooks': [
    '.epub', '.mobi', '.azw', '.azw3', '.fb2', '.lit',
    '.djvu', '.cbr', '.cbz', '.cb7',
  ],

  // ── Code / Programming ────────────────────────────────────
  'Code': [
    '.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs',
    '.py', '.pyw', '.ipynb',
    '.java', '.class', '.jar',
    '.c', '.cpp', '.cc', '.cxx', '.h', '.hpp',
    '.cs', '.vb',
    '.go', '.rs', '.swift', '.kt', '.kts',
    '.rb', '.php', '.pl', '.pm', '.lua',
    '.r', '.rmd', '.scala', '.groovy',
    '.sh', '.bash', '.zsh', '.fish', '.ps1', '.psm1', '.bat', '.cmd',
    '.html', '.htm', '.css', '.scss', '.sass', '.less',
    '.json', '.xml', '.yaml', '.yml', '.toml', '.ini',
    '.env', '.config', '.conf',
    '.sql', '.sqlite', '.db',
    '.asm', '.s',
    '.dart', '.ex', '.exs', '.elm', '.clj', '.cljs',
    '.vim', '.vimrc',
  ],

  // ── Web assets ────────────────────────────────────────────
  'Web Assets': [
    '.woff', '.woff2', '.ttf', '.otf', '.eot',
    '.webmanifest', '.htaccess',
  ],

  // ── Game files ────────────────────────────────────────────
  'Game Files': [
    '.sav', '.save', '.pak', '.wad', '.bsp', '.rom',
    '.iso', '.gcm', '.nds', '.gba', '.n64', '.z64',
    '.nes', '.snes', '.gb', '.gbc',
  ],

  // ── Disk images / Virtual machines ────────────────────────
  'Disk Images': [
    '.iso', '.img', '.dmg', '.vhd', '.vhdx', '.vmdk',
    '.vdi', '.qcow2', '.toast',
  ],

  // ── Archives / Compressed ─────────────────────────────────
  'Archives': [
    '.zip', '.rar', '.7z', '.tar', '.gz', '.bz2', '.xz',
    '.lz', '.lzma', '.zst', '.br', '.cab', '.arj',
    '.ace', '.lha', '.lzh', '.z', '.tgz', '.tbz2',
  ],

  // ── Executables / Installers ──────────────────────────────
  'Executables': [
    '.exe', '.msi', '.msix', '.appx', '.appxbundle',
    '.apk', '.ipa', '.deb', '.rpm', '.pkg', '.run',
    '.app', '.dmg', '.bin',
  ],

  // ── Fonts ─────────────────────────────────────────────────
  'Fonts': [
    '.ttf', '.otf', '.woff', '.woff2', '.eot', '.fon', '.fnt',
  ],

  // ── Data / Database ───────────────────────────────────────
  'Data Files': [
    '.db', '.sqlite', '.sqlite3', '.mdb', '.accdb',
    '.dbf', '.sql', '.bak', '.dump',
  ],

  // ── Subtitle files ────────────────────────────────────────
  'Subtitles': [
    '.srt', '.sub', '.ass', '.ssa', '.vtt', '.sbv',
  ],

  // ── Torrent ───────────────────────────────────────────────
  'Torrents': [
    '.torrent',
  ],

  // ── Config / System files ─────────────────────────────────
  'System Files': [
    '.dll', '.sys', '.drv', '.inf', '.reg', '.lnk',
    '.url', '.desktop', '.service',
  ],

  // ── Shortcut / Link ───────────────────────────────────────
  'Shortcuts': [
    '.lnk', '.url', '.webloc', '.desktop',
  ],

};

// ─────────────────────────────────────────────────────────────
//  Build a fast reverse lookup: ext → folder name
// ─────────────────────────────────────────────────────────────
const EXT_TO_FOLDER = new Map();
for (const [folder, exts] of Object.entries(EXTENSION_MAP)) {
  for (const ext of exts) {
    // First registration wins (handles .ttf appearing in both Fonts & Web Assets)
    if (!EXT_TO_FOLDER.has(ext)) {
      EXT_TO_FOLDER.set(ext, folder);
    }
  }
}

function getCategory(ext) {
  return EXT_TO_FOLDER.get(ext.toLowerCase()) ?? 'Other';
}

function isMediaFile(ext) {
  const folder = getCategory(ext);
  return folder === 'Videos' || folder === 'Audio';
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
      if (recursive) results.push(...scanFolder(fullPath, true));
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

async function organizeFiles(sourceFolder, destFolder, options = {}) {
  const {
    byDate = false,
    dryRun = false,
    recursive = false,
    smartImages = false,
    smartAudio = false,
    smartDocuments = false,
    detectDuplicates = false,
    moveDuplicatesToReview = false,
  } = options;

  const files = scanFolder(sourceFolder, recursive);
  const results = { moved: [], skipped: [], errors: [], duplicates: [] };

  // ── Duplicate detection runs first, on the ORIGINAL source paths,
  //    before anything gets moved. ──────────────────────────────
  const duplicateExtraPaths = new Set();

  if (detectDuplicates) {
    const dupGroups = await findDuplicates(files);

    results.duplicates = dupGroups.map((g) => ({
      hash: g.hash,
      size: g.size,
      count: g.count,
      files: g.files.map((f) => ({ name: f.name, path: f.path, modified: f.modified })),
    }));

    if (moveDuplicatesToReview) {
      for (const group of dupGroups) {
        // Keep the OLDEST copy in its normal category folder;
        // every other copy gets redirected to "Duplicates (Review)".
        const sorted = [...group.files].sort(
          (a, b) => new Date(a.modified) - new Date(b.modified)
        );
        for (let i = 1; i < sorted.length; i++) {
          duplicateExtraPaths.add(path.resolve(sorted[i].path));
        }
      }
    }
  }

  for (const file of files) {
    try {
      // ── Smart content sub-classification (images / audio / documents) ──
      const category = await resolveCategory(file, { smartImages, smartAudio, smartDocuments });
      const isExtraDuplicate = duplicateExtraPaths.has(path.resolve(file.path));

      let targetDir;
      if (isExtraDuplicate) {
        targetDir = path.join(destFolder, 'Duplicates (Review)', category);
      } else {
        targetDir = path.join(destFolder, category);

        if (byDate) {
          const date = new Date(file.modified);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          targetDir = path.join(targetDir, String(year), month);
        }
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
          category,
          dryRun: true,
          duplicate: isExtraDuplicate,
        });
        continue;
      }

      const finalPath = safeMove(file.path, targetPath);
      results.moved.push({
        from: file.path,
        to: finalPath,
        category,
        duplicate: isExtraDuplicate,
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

// Export the folder list so the frontend can show it
const ALL_FOLDERS = Object.keys(EXTENSION_MAP);

module.exports = {
  EXTENSION_MAP,
  EXT_TO_FOLDER,
  ALL_FOLDERS,
  getCategory,
  isMediaFile,
  scanFolder,
  organizeFiles,
  listMediaFiles,
  resolveCategory,
  findDuplicates,
};
