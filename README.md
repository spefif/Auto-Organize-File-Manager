# Auto-Organize File Manager

A powerful file organization tool with a universal media player. Automatically sort photos and documents into intelligent folders based on file type, date, or smart image analysis. Includes duplicate detection and a feature-rich media player.

**Features:**
- 📁 Intelligent file organization (by type, date, or smart analysis)
- 🖼️ Smart image categorization (Screenshots, Memes, Scanned Documents)
- 🎥 Universal media player with format support
- 🔍 Duplicate file detection and removal
- 👁️ Real-time folder watching and auto-organization
- 🖥️ Clean web-based UI

## Installation

### Prerequisites
- Node.js 14+ (check with `node --version`)
- npm (comes with Node.js)

### Quick Start

1. **Clone the repository:**
```bash
git clone https://github.com/spefif/Auto-Organize-File-Manager.git
cd Auto-Organize-File-Manager
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the application:**
```bash
npm start
```

4. **Open in browser:**
Navigate to `http://localhost:3847`

### Development Mode
```bash
npm run dev
```
Auto-restarts the server when files change.

## Usage

### Organize Files Tab
1. **Select folders:**
   - Source folder (messy files)
   - Destination folder (where organized files go)

2. **Choose organization method:**
   - **By date**: Organizes into `Year/Month` folders
   - **Include subfolders**: Recursively scans nested directories
   - **Smart image sort**: Analyzes images to categorize as Screenshots, Memes, or Scanned Documents
   - **Detect duplicates**: Finds duplicate files

3. **Preview or execute:**
   - Click **Scan** to preview changes
   - Click **Organize Now** to apply changes
   - Check "Preview only" to see what would happen without making changes

### Media Player Tab
1. **Load media folder:** Select a directory with video/audio files
2. **Select a file:** Click any file in the media library
3. **Control playback:**
   - Play/Pause (Space)
   - Skip forward/backward (10s)
   - Adjust volume and playback speed
   - Toggle fullscreen (F)

## Configuration

### Environment Variables
Create a `.env` file in the project root (copy from `.env.example`):

```env
PORT=3847
```

- **PORT**: Server port (default: 3847)

## API Reference

### File Organization
**POST** `/api/organize`
```json
{
  "source": "/path/to/files",
  "destination": "/path/to/organized",
  "byDate": false,
  "recursive": false,
  "smartImages": false,
  "detectDuplicates": false,
  "dryRun": false
}
```

### Folder Scanning
**POST** `/api/scan`
```json
{
  "folder": "/path/to/scan",
  "recursive": false,
  "smartImages": false
}
```

### Duplicate Detection
**POST** `/api/duplicates`
```json
{
  "folder": "/path/to/scan",
  "recursive": false
}
```

### Media Streaming
**GET** `/api/media/stream?path=/path/to/file`

Supports range requests for efficient streaming.

## Architecture

```
src/
├── server.js           # Express server & API endpoints
├── organizer.js        # File organization logic
├── organizer2.js       # Additional organization utilities
├── watcher.js          # File system watcher for auto-organization
├── smartAnalyzer.js    # Image analysis and categorization
public/
├── index.html          # Web UI
├── app.js              # Frontend application logic
├── styles.css          # UI styling
```

## Development

### Project Structure
- **Backend**: Express.js server with file system operations
- **Frontend**: Vanilla JavaScript with responsive UI
- **Image Analysis**: EXIF data reading and image classification
- **File Watching**: Real-time monitoring with Chokidar

### Key Dependencies
- `express` - Web framework
- `chokidar` - File system watcher
- `exifr` - EXIF data extraction
- `jimp` - Image processing
- `image-size` - Image dimension detection
- `mime-types` - File type detection

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

MIT License - see [LICENSE](LICENSE) file for details.

## Troubleshooting

**Server won't start:**
- Check if port 3847 is already in use
- Try: `PORT=3848 npm start`

**Files not organizing:**
- Ensure both source and destination folders exist
- Check file permissions
- Try "Preview only" first to see what would happen

**Media player not playing:**
- Check browser codec support (Chrome/Firefox recommended)
- Try a different file format

## Support

For issues or suggestions, please visit: https://github.com/spefif/Auto-Organize-File-Manager/issues
