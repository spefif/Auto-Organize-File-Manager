const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const sizeOf = require('image-size');
const exifr = require('exifr');
const mm = require('music-metadata');
const pdfParse = require('pdf-parse');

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
//  HEURISTIC CONTENT CLASSIFICATION
//  No cloud AI / no API key — everything below is local, pixel
//  math, metadata parsing, or filename pattern matching.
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
  /^img-\d{8}-wa\d+/i,             // WhatsApp:  IMG-20231201-WA0001
  /^received_/i,                   // Facebook Messenger
  /^fb_img_/i,                     // Facebook "save image"
  /^photo_\d{4}-\d{2}-\d{2}/i,     // Telegram
  /^image\d{4,}/i,                  // Discord-style "image1234.png"
  /^[a-f0-9]{16,}\.(jpe?g|png|gif|webp)$/i, // long hex hash names (downloads)
];

// 3D/render software that commonly writes itself into the EXIF
// "Software" tag of an exported image — a very specific, reliable
// signal that a file is a render rather than a photo or graphic.
const RENDER_SOFTWARE_RX = /\b(blender|cinema\s?4d|v-?ray|octane(\s?render)?|arnold|redshift|corona(\s?renderer)?|autodesk\s?maya|\bmaya\b|3ds\s?max|unreal(\s?engine)?|\bunity\b|lumion|keyshot|marmoset(\s?toolbag)?|houdini)\b/i;

// Filename tokens for normal maps — checked separately from other
// texture types because they get their own dedicated folder.
const NORMAL_MAP_TOKENS = ['normalmap', 'normal_map', '_normal', '-normal', '.normal', '_nrm', '-nrm', '.nrm', '_n.'];

// Filename tokens for generic PBR/game texture maps (anything that
// isn't specifically a normal map).
const TEXTURE_TOKENS = [
  'diffuse', 'albedo', 'basecolor', 'base_color', 'colormap', 'color_map',
  'roughness', '_rough', 'metallic', '_metal', 'specular', '_spec',
  'ambient', '_ao.', '_ao_', 'height', 'bump', 'displac', 'emissive',
  '_emit', 'opacity', '_mask', 'gloss', 'tex_', '_tex.', '_tex_', 'texture',
];

// Common power-of-two square texture resolutions used in games/3D.
const POWER_OF_TWO_SIZES = new Set([64, 128, 256, 512, 1024, 2048, 4096, 8192]);

// Document-content keyword patterns — run against extracted text
// from PDFs/.txt/.md files to split the generic Documents bucket.
const KEYWORD_MAP = {
  Invoices: /\b(invoice|bill\s?to|amount\s?due|total\s?due|invoice\s?number)\b/i,
  Resumes: /\b(resume|curriculum\s?vitae|\bcv\b|work\s?experience|professional\s?experience|references\s?available)\b/i,
  Contracts: /\b(agreement|contract|terms\s?and\s?conditions|hereby\s?agrees?|party\s?of\s?the\s?first\s?part|\bwhereas\b)\b/i,
};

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

function isPowerOfTwo(n) {
  return n > 0 && (n & (n - 1)) === 0;
}

function matchesAnyToken(filename, tokens) {
  const lower = filename.toLowerCase();
  return tokens.some((t) => lower.includes(t));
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
    const data = await exifr.parse(filePath, ['Make', 'Model', 'LensModel', 'Software', 'DateTimeOriginal']);
    return data || null;
  } catch (_) {
    return null;
  }
}

/**
 * Single downsized pixel pass that computes every signal the image
 * classifiers need at once (avoids re-reading/re-resizing the file
 * separately for each individual check).
 *
 * Returns null if the image can't be decoded (e.g. unsupported HEIC
 * variant) — every caller treats null as "skip this check".
 */
async function analyzePixels(filePath) {
  if (!JimpClass) return null;
  try {
    const img = await JimpClass.read(filePath);
    img.resize({ w: 48 });

    let sumR = 0, sumG = 0, sumB = 0;
    let grayCount = 0, nearWhiteCount = 0, transparentCount = 0;
    let total = 0;
    const seenColors = new Set();

    img.scan(0, 0, img.bitmap.width, img.bitmap.height, function (x, y, idx) {
      const r = this.bitmap.data[idx];
      const g = this.bitmap.data[idx + 1];
      const b = this.bitmap.data[idx + 2];
      const a = this.bitmap.data[idx + 3];

      sumR += r; sumG += g; sumB += b;

      const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));
      if (maxDiff < 18) grayCount++;
      if (r > 235 && g > 235 && b > 235) nearWhiteCount++;
      if (a < 250) transparentCount++;

      seenColors.add((r >> 3) + ',' + (g >> 3) + ',' + (b >> 3));
      total++;
    });

    if (!total) return null;

    return {
      avgR: sumR / total,
      avgG: sumG / total,
      avgB: sumB / total,
      grayRatio: grayCount / total,
      nearWhiteRatio: nearWhiteCount / total,
      transparentRatio: transparentCount / total,
      uniqueColorRatio: seenColors.size / total,
    };
  } catch (_) {
    return null;
  }
}

// Classic tangent-space normal map signature: blue channel
// dominates because (0.5, 0.5, 1.0) is "flat" in normal encoding.
function looksLikeNormalMapPixels(pixels) {
  if (!pixels) return false;
  return pixels.avgB > 130 && (pixels.avgB - pixels.avgR) > 25 && (pixels.avgB - pixels.avgG) > 25;
}

// Extensions where Photo/Screenshot/Meme/Scan/Texture/etc. sub-
// classification makes sense. RAW formats, SVG, ICO etc. skip this.
const SMART_ELIGIBLE_EXT = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp',
  '.heic', '.heif', '.tiff', '.tif', '.jfif', '.avif',
]);

function isSmartEligible(ext) {
  return SMART_ELIGIBLE_EXT.has(ext.toLowerCase());
}

/**
 * Classify an image file into one of: 'Renders', 'Normal Maps',
 * 'Icons & UI Assets', 'Textures', 'Photos', 'Screenshots',
 * 'Scanned Documents', 'Line Art & Sketches', 'Drawings & Illustrations',
 * 'Memes'.
 *
 * First match wins, ordered from most specific signal to least:
 *  1. EXIF "Software" names a known render engine    -> Renders
 *  2. Filename or blue-tint pixel bias                -> Normal Maps
 *  3. Small + meaningful alpha transparency            -> Icons & UI Assets
 *  4. Filename or square power-of-two, no camera EXIF -> Textures
 *  5. Camera EXIF present                              -> Photos
 *  6. Exact screen resolution, no EXIF                 -> Screenshots
 *  7. Document-shaped + mostly gray                    -> Scanned Documents
 *  8. Mostly white + very few unique colors             -> Line Art & Sketches
 *  9. Few unique colors generally (flat fills)          -> Drawings & Illustrations
 * 10. Filename matches a forwarded-image pattern        -> Memes
 * 11. Fallback                                          -> Photos
 */
async function classifyImage(filePath) {
  const name = path.basename(filePath);
  const dims = getDimensions(filePath);
  const exif = await getExifData(filePath);
  const pixels = await analyzePixels(filePath);

  if (exif && exif.Software && RENDER_SOFTWARE_RX.test(exif.Software)) {
    return 'Renders';
  }

  if (matchesAnyToken(name, NORMAL_MAP_TOKENS) || looksLikeNormalMapPixels(pixels)) {
    return 'Normal Maps';
  }

  if (
    dims && Math.max(dims.width, dims.height) <= 256 &&
    pixels && pixels.transparentRatio > 0.03 && pixels.transparentRatio < 0.97
  ) {
    return 'Icons & UI Assets';
  }

  const hasCameraExif = !!(exif && (exif.Make || exif.Model || exif.LensModel));

  if (matchesAnyToken(name, TEXTURE_TOKENS)) {
    return 'Textures';
  }
  if (dims && dims.width === dims.height && isPowerOfTwo(dims.width) && POWER_OF_TWO_SIZES.has(dims.width) && !hasCameraExif) {
    return 'Textures';
  }

  if (hasCameraExif) {
    return 'Photos';
  }

  if (dims && dims.width && dims.height) {
    if (isScreenResolution(dims.width, dims.height)) {
      return 'Screenshots';
    }

    if (isDocumentAspect(dims.width, dims.height)) {
      if (!pixels || pixels.grayRatio > 0.6) {
        return 'Scanned Documents';
      }
    }
  }

  if (pixels && pixels.nearWhiteRatio >= 0.55 && pixels.nearWhiteRatio <= 0.985 && pixels.uniqueColorRatio < 0.05) {
    return 'Line Art & Sketches';
  }

  if (pixels && pixels.uniqueColorRatio < 0.05) {
    return 'Drawings & Illustrations';
  }

  if (looksLikeSharedImage(name)) {
    return 'Memes';
  }

  return 'Photos';
}

/**
 * Classify an audio file into 'Music' or 'Voice Memos & Recordings'
 * based on embedded tags and stream format — no AI involved.
 *  - Has artist/album/title tags          -> Music
 *  - Mono + low sample rate, no tags      -> Voice Memos & Recordings
 *  - Stereo + high sample rate            -> Music
 *  - Anything else                        -> null (leave as-is)
 */
async function classifyAudio(filePath) {
  try {
    const meta = await mm.parseFile(filePath);
    const hasTags = !!(meta.common.artist || meta.common.album || meta.common.title);
    const channels = meta.format.numberOfChannels;
    const sampleRate = meta.format.sampleRate;

    if (hasTags) return 'Music';
    if (channels === 1 && sampleRate && sampleRate <= 22050) return 'Voice Memos & Recordings';
    if (channels && channels >= 2 && sampleRate && sampleRate >= 32000) return 'Music';
    return null;
  } catch (_) {
    return null;
  }
}

function classifyTextContent(text) {
  for (const [category, rx] of Object.entries(KEYWORD_MAP)) {
    if (rx.test(text)) return category;
  }
  return null;
}

/**
 * Classify a document file (.pdf, .txt, .md):
 *  - PDFs with no real text layer (per-page text < threshold) -> Scanned Documents
 *  - PDFs/.txt/.md whose text matches invoice/resume/contract  -> that category
 *  - Otherwise                                                  -> null (leave as-is)
 */
async function classifyDocument(filePath, ext) {
  try {
    if (ext === '.pdf') {
      const buffer = fs.readFileSync(filePath);
      const data = await pdfParse(buffer);
      const text = data.text || '';
      const perPage = data.numpages ? text.trim().length / data.numpages : text.trim().length;

      if (perPage < 20) return 'Scanned Documents';
      return classifyTextContent(text) || null;
    }

    if (ext === '.txt' || ext === '.md') {
      const text = fs.readFileSync(filePath, 'utf8').slice(0, 8000);
      return classifyTextContent(text);
    }
  } catch (_) {
    return null;
  }
  return null;
}

/**
 * Given a scanned file descriptor ({ path, ext, category, ... }),
 * return the category to actually use — applying smart sub-
 * classification only when requested and applicable to that file's
 * type.
 */
async function resolveCategory(file, options = {}) {
  const { smartImages = false, smartAudio = false, smartDocuments = false } = options;

  if (smartImages && file.category === 'Photos' && isSmartEligible(file.ext)) {
    return classifyImage(file.path);
  }

  if (smartAudio && file.category === 'Audio') {
    const result = await classifyAudio(file.path);
    if (result) return result;
  }

  if (smartDocuments && (file.category === 'PDFs' || file.category === 'Text Files')) {
    const result = await classifyDocument(file.path, file.ext.toLowerCase());
    if (result) return result;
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
  classifyAudio,
  classifyDocument,
  resolveCategory,
  isSmartEligible,
  getDimensions,
  getExifData,
  findDuplicates,
  hashFile,
};
