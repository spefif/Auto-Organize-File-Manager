const { app, BrowserWindow, ipcMain, dialog, shell, Menu } = require('electron');
const path = require('path');

// Use a fixed port for the desktop app. If it's already taken
// (e.g. a previous instance didn't shut down cleanly), Express
// will throw EADDRINUSE — we surface that to the user instead
// of failing silently.
process.env.PORT = process.env.PORT || '3847';

let mainWindow = null;
let httpServer = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 800,
    minWidth: 860,
    minHeight: 600,
    backgroundColor: '#15171c',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Remove the default menu bar entirely (File/Edit/View/...) —
  // this is a single-purpose tool, not a browser.
  Menu.setApplicationMenu(null);

  mainWindow.loadURL(`http://localhost:${process.env.PORT}`);

  // Open any target="_blank" links (none currently, but future-proof)
  // in the user's real browser instead of a new Electron window.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function startServerThenWindow() {
  try {
    // The Express app is required here so it starts listening
    // immediately. server.js exports { app, server, PORT }.
    const { server, PORT } = require('./server');
    httpServer = server;

    httpServer.on('listening', createWindow);

    httpServer.on('error', (err) => {
      dialog.showErrorBox(
        'Organize could not start',
        `The local server failed to start on port ${PORT}.\n\n${err.message}\n\n` +
          'Another copy of Organize may already be running. Close it and try again.'
      );
      app.quit();
    });

    // In case 'listening' already fired synchronously before we attached
    // (shouldn't happen with net, but harmless safety net):
    if (httpServer.listening) createWindow();
  } catch (err) {
    dialog.showErrorBox('Organize could not start', String(err && err.stack ? err.stack : err));
    app.quit();
  }
}

app.whenReady().then(startServerThenWindow);

app.on('window-all-closed', () => {
  if (httpServer) httpServer.close();
  app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

/* ── Native folder picker ──────────────────────────────────
   Renderer calls window.organizeAPI.pickFolder() via preload.js,
   which forwards to this handler and returns an absolute path
   (or null if the user cancelled).
*/
ipcMain.handle('pick-folder', async () => {
  if (!mainWindow) return null;

  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Choose a folder',
    properties: ['openDirectory', 'createDirectory'],
  });

  if (result.canceled || !result.filePaths.length) return null;
  return result.filePaths[0];
});
