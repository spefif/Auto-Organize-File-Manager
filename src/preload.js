const { contextBridge, ipcRenderer } = require('electron');

// Exposes a tiny, explicit API surface to the web page (public/app.js).
// Only folder picking is exposed — no general filesystem or Node access,
// keeping contextIsolation meaningful even though everything here is local.
contextBridge.exposeInMainWorld('organizeAPI', {
  pickFolder: () => ipcRenderer.invoke('pick-folder'),
  isDesktop: true,
});
