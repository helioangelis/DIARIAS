const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('angelisDesktop', {
  downloadAndInstall: (payload) => ipcRenderer.invoke('download-and-open-update', payload),
  // Impressão via main: window.open é bloqueado pelo setWindowOpenHandler.
  imprimirHtml: (html) => ipcRenderer.invoke('imprimir-relatorio', html),
});
