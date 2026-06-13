const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sizeOf = require('image-size');
const exifr = require('exifr');

// jimp is optional — if it fails to load for any reason, classification
// degrades gracefully to aspect-ratio/EXIF-only logic.
let JimpClass = null;
try {
  // jimp v1.x exports { Jimp } (not a default constructor)
  // eslint-disable-next-line global-require
  JimpClass = require('jimp').Jimp;
} catch (_) {
  JimpClass = null;
}

// ─────────────────────────────────────────────────────────────
//  HEURISTIC IMAGE CLASSIFICATION
//  No cloud AI / no API key — everything below runs locally.
// ─────────────────────────────────────────────────────────────

// Common desktop + mobile screen resolutions (both orientations
// are checked, so only one entry per pair is needed).
const SCREEN_RESOLUTIONS = new Set([
  '1920x1080', '2560x1440', '3840x2160', '1366x768', '1280x720',
  '1440x900', '1680x1050', '2560x1600', '3440x1440', '1600x900',
  '1920x1200', '2880x1800', '1280x800', '1024x768', '1280x1024',
  // common phone resolutions (portrait)
  '1080x1920', '1080x2340', '1080x2400', '1170x2532', '1284x2778',
  '750x1334', '828x1792', '1242x2688', '1440x3040', '1440x3200',
  '720x1280', '1080x2160', '1080x2280', '1080x2310', '1080x2400',
]);

// Filenames that strongly suggest a shared / forwarded image
// (memes, reaction images, screenshots forwarded via chat apps)
// rather than a personal photo.
const SHARED_IMAGE_PATTERNS = [
  /^img-\d{8}-wa\d+/i,            // WhatsApp:  IMG-20231201-WA0001
  /^received_/i,                   // Facebook Messenger
  /^fb_img_/i,                      // Facebook "save image"
  /^photo_\d{4}-\d{2}-\d{2}/i,     // Telegram
  /^image\d{4,}/i,                  // Discord-style "image1234.png"
  /^[a-f0-9]{16,}\.(jpe?g|png|gif|webp)$/i, // long hex hash names (downloads)
];

function resKey(w, h) {
  return `${w}x${h}`;
}

function isScreenResolution(w, h) {
  return SCREEN_RESOLUTIONS.has(resKey(w, h)) || SCREEN_RESOLUTIONS.has(resKey(h, w));
}

function looksLikeSharedImage(filename) {
  return SHARED_IMAGE_PATTERNS.some((rx) => rx.test(filename));
}

// Document-shaped images: A4 (~1.414) or US Letter (~1.294), either orientation
function isDocumentAspect(w, h) {
  const longSide = Math.max(w, h);
  const shortSide = Math.min(w, h);
  if (!shortSide) return false;
  const ratio = longSide / shortSide;
  return ratio > 1.25 && ratio < 1.48;
}

function getDimensions(filePath) {
  try {
    const { width, height } = sizeOf(filePath);
    return { width, height };
  } catch (_) {
    return null;
  }
}

async function getExifData(filePath) {
  try {
    const data = await exifr.parse(filePath, ['Make', 'Model', 'LensModel', 'DateTimeOriginal']);
    return data || null;
  } catch (_) {
    return null;
  }
}

/**
 * Returns the fraction (0-1) of sampled pixels that are close to
 * grayscale (R ≈ G ≈ B). Used to detect scanned text documents.
 * Returns null if the image can't be read (e.g. HEIC via jimp).
 */
async function getGrayscaleRatio(filePath) {
  if (!JimpClass) return null;
  try {
    const img = await JimpClass.read(filePath);
    img.resize({ w: 48 });

    let grayCount = 0;
    let total = 0;

    img.scan(0, 0, img.bitmap.width, img.bitmap.height, function (x, y, idx) {
      const r = this.bitmap.data[idx];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
      if (maxDiff < 18) grayCount++;
      total++;
    });

    return total ? grayCount / total : null;
  } catch (_) {
    return null;
  }
}

// Extensions where Screenshot/Meme/Scan/Photo sub-classification makes sense.
// (RAW formats, SVG, ICO etc. are unambiguous and skip this step.)
const SMART_ELIGIBLE_EXT = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp',
  '.heic', '.heif', '.tiff', '.tif', '.jfif', '.avif',
]);

function isSmartEligible(ext) {
  return SMART_ELIGIBLE_EXT.has(ext.toLowerCase());
}

/**
 * Classify an image file into one of:
 *   'Photos', 'Screenshots', 'Memes', 'Scanned Documents'
 *
 * Order of checks (first match wins):
 *  1. Camera EXIF present              -> Photos
 *  2. Exact screen-resolution, no EXIF -> Screenshots
 *  3. Document aspect + mostly gray    -> Scanned Documents
 *  4. Filename matches share patterns  -> Memes
 *  5. Fallback                         -> Photos
 */
async function classifyImage(filePath) {
  const name = path.basename(filePath);
  const dims = getDimensions(filePath);

  const exif = await getExifData(filePath);
  if (exif && (exif.Make || exif.Model || exif.LensModel)) {
    return 'Photos';
  }

  if (dims && dims.width && dims.height) {
    if (isScreenResolution(dims.width, dims.height)) {
      return 'Screenshots';
    }

    if (isDocumentAspect(dims.width, dims.height)) {
      const grayRatio = await getGrayscaleRatio(filePath);
      if (grayRatio === null || grayRatio > 0.6) {
        return 'Scanned Documents';
      }
    }
  }

  if (looksLikeSharedImage(name)) {
    return 'Memes';
  }

  return 'Photos';
}

/**
 * Given a scanned file descriptor ({ path, ext, category, ... }),
 * return the category to actually use — applying smart image
 * sub-classification only when requested and applicable.
 */
async function resolveCategory(file, smartImages) {
  if (smartImages && file.category === 'Photos' && isSmartEligible(file.ext)) {
    return classifyImage(file.path);
  }
  return file.category;
}

// ─────────────────────────────────────────────────────────────
//  DUPLICATE DETECTION (SHA-256, exact byte-for-byte matches)
// ─────────────────────────────────────────────────────────────

function hashFile(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

/**
 * Given a list of file descriptors ({ path, size, name, modified, ... }),
 * return groups of files that are byte-for-byte identical.
 * Each group: { hash, size, count, files: [...] }
 * Groups are sorted by total recoverable space (largest first).
 */
async function findDuplicates(files) {
  const bySize = new Map();
  for (const f of files) {
    if (!f.size) continue;
    if (!bySize.has(f.size)) bySize.set(f.size, []);
    bySize.get(f.size).push(f);
  }

  const groups = [];

  for (const [size, group] of bySize) {
    if (group.length < 2) continue;

    const byHash = new Map();
    for (const f of group) {
      try {
        const hash = await hashFile(f.path);
        if (!byHash.has(hash)) byHash.set(hash, []);
        byHash.get(hash).push(f);
      } catch (_) {
        // unreadable file — skip silently
      }
    }

    for (const [hash, dupFiles] of byHash) {
      if (dupFiles.length > 1) {
        groups.push({ hash, size, count: dupFiles.length, files: dupFiles });
      }
    }
  }

  groups.sort((a, b) => (b.size * (b.count - 1)) - (a.size * (a.count - 1)));
  return groups;
}

module.exports = {
  classifyImage,
  resolveCategory,
  isSmartEligible,
  getDimensions,
  getExifData,
  findDuplicates,
  hashFile,
};
