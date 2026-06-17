# Organize

Sort photos, downloads and documents into folders automatically — plus a
built-in media player for files your browser won't normally play.

---

## Option 1 — Run it as a desktop app (recommended)

This gives you a real "Organize" window with its own icon — no browser tab,
no terminal left open, and a **Browse…** button next to each folder field
that opens a normal Windows folder picker.

```bash
npm install
npm run electron
```

A window opens automatically. That's it.

### Turn it into a double-click `.exe` (optional)

If you'd like a proper installer (Start Menu shortcut, desktop icon,
uninstaller — the kind of thing you'd hand to someone who's never seen a
terminal):

```bash
npm install
npm run dist:win
```

This creates `dist\Organize Setup x.x.x.exe`. Run that installer once, and
afterwards "Organize" appears in the Start Menu like any other program.

> This step needs to be run on a Windows machine with internet access
> (it downloads the Electron runtime, which is ~150MB the first time).

---

## Option 2 — Run it in your browser

If you'd rather not install Electron at all:

```bash
npm install
npm start
```

Then open **http://localhost:3847** in your browser. Everything works the
same — the only difference is the **Browse…** buttons won't open a folder
picker (browsers can't do that for security reasons). Instead, copy the
folder path from File Explorer's address bar and paste it into the field.

---

## What's new in this version

- **Rebranded UI** — "Organize", with a sidebar (Sort Files / Media Player)
  and a two-column workspace: folders & options on the left, live results
  on the right.
- **Custom media player** — full custom controls (seek bar, volume, speed
  menu, skip ±10s, fullscreen, keyboard shortcuts) instead of the browser
  default player.
- **Smart sorting — no AI, no API key, fully offline.** Three independent
  toggles:
  - **Smart images** splits the generic Photos bucket into: Renders
    (detected via the EXIF "Software" tag matching known 3D engines like
    Blender, Cinema 4D, V-Ray, Maya, Unreal, etc.), Normal Maps (filename
    or the characteristic blue-tint pixel signature), Icons & UI Assets
    (small + has real alpha transparency), Textures (filename keywords
    like "diffuse"/"roughness", or square power-of-two dimensions),
    Screenshots, Scanned Documents, Line Art & Sketches and Drawings &
    Illustrations (unique-color-ratio analysis), Memes, and real Photos
    (camera EXIF present).
  - **Smart audio** splits Audio into Music (has ID3 tags, or
    stereo+high-bitrate) vs. Voice Memos & Recordings (mono, low sample
    rate, no tags).
  - **Smart documents** splits native PDFs from Scanned Documents (checks
    whether the PDF has a real text layer) and sorts text content into
    Invoices / Resumes / Contracts by keyword.
- **Duplicate detection** — SHA-256 byte-for-byte matching, with an option
  to move extra copies into a `Duplicates (Review)` folder instead of
  deleting anything automatically.
- **Desktop app** — `electron/` wraps the server in a native window with
  a real folder picker. The browser version still works exactly the same.

## Folder structure

```
organize/
├── package.json
├── electron/
│   ├── main.js       — creates the app window, starts the server, folder picker
│   └── preload.js     — exposes window.organizeAPI.pickFolder() to the page
├── src/
│   ├── server.js      — Express API
│   ├── organizer.js    — sorting logic + extension map
│   ├── smartAnalyzer.js— image/audio/document content classification + duplicates
│   └── watcher.js      — auto-sort (folder watching)
└── public/
    ├── index.html
    ├── styles.css
    └── app.js
```

## A note on the smart-sort heuristics

Every "smart" category is a deterministic rule, not a model — there's
nothing to train, nothing that calls out to the internet, and nothing
that "guesses" in the way an AI model would. That also means it has
real edges worth knowing about:

- A digital sketch drawn on an exact A4/Letter-shaped canvas will be
  filed as a Scanned Document rather than Line Art, since that aspect
  ratio is treated as the stronger signal for "this came from a scanner."
- The unique-color-ratio threshold (used for Drawings/Line Art) was
  tuned against synthetic test images, not a large set of real files —
  it may need adjusting if you notice real illustrations landing in
  Photos, or vice versa.
- Renders are only caught when the exporting software writes its name
  into the file's EXIF "Software" field, which most — but not all —
  3D/DCC tools do by default.

