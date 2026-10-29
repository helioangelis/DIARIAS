const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('angelisDesktop', {
  downloadAndInstall: (payload) => ipcRenderer.invoke('download-and-open-update', payload),
});
