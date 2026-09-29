const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ctmDesktop', {
  downloadAndInstall: (payload) => ipcRenderer.invoke('download-and-open-update', payload),
});
