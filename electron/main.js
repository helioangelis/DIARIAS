const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const crypto = require('crypto');

function baixarInstalador(url, destino, expectedSha256) {
  return new Promise((resolve, reject) => {
    let request;
    try { request = new URL(url); } catch { reject(new Error('URL de atualização inválida')); return; }
    if (request.protocol !== 'https:' || !['apontaiapp.web.app', 'angelis-gerenciamento.web.app', 'angelis-gerenciamento.firebaseapp.com', 'github.com', 'release-assets.githubusercontent.com', 'objects.githubusercontent.com'].includes(request.hostname)) {
      reject(new Error('Origem do instalador não autorizada')); return;
    }
    if (request.hostname === 'github.com' && !request.pathname.startsWith('/helioangelis/Angelis-Gerenciamento-Releases/releases/download/')) {
      reject(new Error('Repositório de atualização não autorizado')); return;
    }
    const arquivo = fs.createWriteStream(destino);
    const hash = crypto.createHash('sha256');
    let totalBytes = 0;
    const MAX_BYTES = 300 * 1024 * 1024; // 300 MB

    const seguir = (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        arquivo.close(); fs.unlink(destino, () => {});
        baixarInstalador(res.headers.location, destino, expectedSha256).then(resolve, reject);
        return;
      }
      if (res.statusCode !== 200) {
        arquivo.close(); fs.unlink(destino, () => {});
        reject(new Error(`Download falhou (${res.statusCode})`));
        return;
      }
      res.on('data', (chunk) => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_BYTES) {
          req.destroy(new Error('Arquivo de atualização excede o tamanho máximo permitido'));
          arquivo.close();
          fs.unlink(destino, () => {});
        } else {
          hash.update(chunk);
        }
      });
      res.pipe(arquivo);
      arquivo.once('finish', () => {
        arquivo.close(() => {
          if (expectedSha256) {
            const calculated = hash.digest('hex');
            if (calculated.toLowerCase() !== String(expectedSha256).toLowerCase().trim()) {
              fs.unlink(destino, () => {});
              return reject(new Error('Falha de integridade: SHA-256 do instalador não confere'));
            }
          }
          resolve();
        });
      });
    };
    const req = https.get(request, { headers: { 'User-Agent': 'Angelis-Gerenciamento-Updater' } }, seguir);
    req.setTimeout(30000, () => {
      req.destroy(new Error('Timeout ao baixar atualização'));
      arquivo.close();
      fs.unlink(destino, () => {});
    });
    req.on('error', (err) => { arquivo.close(); fs.unlink(destino, () => {}); reject(err); });
  });
}

ipcMain.handle('download-and-open-update', async (_event, payload = {}) => {
  if (!payload.url) throw new Error('Arquivo de atualização não informado');
  const destino = path.join(app.getPath('temp'), `angelis-gerenciamento-update-${Date.now()}.exe`);
  await baixarInstalador(payload.url, destino, payload.sha256);
  const erro = await shell.openPath(destino);
  if (erro) throw new Error(`Download concluído, mas não foi possível abrir o instalador: ${erro}`);
  return { path: destino };
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 640,
    useContentSize: true,
    resizable: true,
    center: true,
    show: false,
    title: 'Apont.AI',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) event.preventDefault();
  });

  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '..', 'www', 'index.html'));
  win.once('ready-to-show', () => win.show());
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
