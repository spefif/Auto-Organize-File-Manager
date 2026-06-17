const chokidar = require('chokidar');
const path = require('path');
const { organizeFiles } = require('./organizer');

let activeWatcher = null;

function startWatcher(sourceFolder, destFolder, options = {}) {
  stopWatcher();

  const watcher = chokidar.watch(sourceFolder, {
    ignored: /(^|[/\\])\../,
    persistent: true,
    ignoreInitial: true,
    awaitWriteFinish: { stabilityThreshold: 2000, pollInterval: 100 },
  });

  const onNewFile = (filePath) => {
    const parentDir = path.dirname(filePath);
    if (path.resolve(parentDir) !== path.resolve(sourceFolder)) return;

    organizeFiles(sourceFolder, destFolder, {
      byDate: options.byDate ?? false,
      smartImages: options.smartImages ?? false,
      smartAudio: options.smartAudio ?? false,
      smartDocuments: options.smartDocuments ?? false,
      recursive: false,
    }).catch((err) => {
      console.error('Watch organize error:', err.message);
    });
  };

  watcher.on('add', onNewFile);
  activeWatcher = watcher;

  return {
    sourceFolder,
    destFolder,
    options,
  };
}

function stopWatcher() {
  if (activeWatcher) {
    activeWatcher.close();
    activeWatcher = null;
  }
}

function getWatcherStatus() {
  return {
    active: activeWatcher !== null,
  };
}

module.exports = { startWatcher, stopWatcher, getWatcherStatus };
