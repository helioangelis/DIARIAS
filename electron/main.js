const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const https = require('https');
const crypto = require('crypto');

const RELEASE_DOWNLOAD_PREFIX = '/helioangelis/Angelis-Gerenciamento-Releases/releases/download/';
const RELEASE_CDN_HOSTS = new Set([
  'release-assets.githubusercontent.com',
  'objects.githubusercontent.com',
]);
const MAX_BYTES = 300 * 1024 * 1024;

function normalizarSha256(value) {
  const raw = String(value || '').trim().replace(/^sha256:/i, '');
  if (!/^[a-f0-9]{64}$/i.test(raw)) return null;
  return raw.toLowerCase();
}

function validarUrlDownload(urlString, { allowCdn = false } = {}) {
  let request;
  try { request = new URL(urlString); } catch {
    throw new Error('URL de atualização inválida');
  }
  if (request.protocol !== 'https:' || request.username || request.password) {
    throw new Error('Origem do instalador não autorizada');
  }
  if (request.hostname === 'github.com') {
    if (!request.pathname.startsWith(RELEASE_DOWNLOAD_PREFIX)) {
      throw new Error('Repositório de atualização não autorizado');
    }
    return request;
  }
  if (allowCdn && RELEASE_CDN_HOSTS.has(request.hostname)) {
    return request;
  }
  throw new Error('Origem do instalador não autorizada');
}

function sha256Arquivo(caminho) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(caminho);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('error', reject);
    stream.on('end', () => resolve(hash.digest('hex')));
  });
}

function baixarInstalador(url, destino, expectedSha256, options = {}) {
  const expected = normalizarSha256(expectedSha256);
  if (!expected) {
    return Promise.reject(new Error('Hash SHA-256 da atualização não informado'));
  }

  return new Promise((resolve, reject) => {
    let request;
    try {
      request = validarUrlDownload(url, { allowCdn: options.allowCdn === true });
    } catch (err) {
      reject(err);
      return;
    }

    const arquivo = fs.createWriteStream(destino);
    let totalBytes = 0;
    let settled = false;

    const falhar = (err) => {
      if (settled) return;
      settled = true;
      arquivo.destroy();
      fs.unlink(destino, () => {});
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    const seguir = (res) => {
      if ([301, 302, 307, 308].includes(res.statusCode) && res.headers.location) {
        arquivo.close();
        fs.unlink(destino, () => {});
        let nextUrl;
        try {
          nextUrl = new URL(res.headers.location, request).href;
        } catch {
          falhar(new Error('Redirect de atualização inválido'));
          return;
        }
        baixarInstalador(nextUrl, destino, expected, { allowCdn: true }).then((value) => {
          if (!settled) {
            settled = true;
            resolve(value);
          }
        }, falhar);
        return;
      }
      if (res.statusCode !== 200) {
        falhar(new Error(`Download falhou (${res.statusCode})`));
        return;
      }
      res.on('data', (chunk) => {
        totalBytes += chunk.length;
        if (totalBytes > MAX_BYTES) {
          req.destroy();
          falhar(new Error('Arquivo de atualização excede o tamanho máximo permitido'));
        }
      });
      res.pipe(arquivo);
      arquivo.once('finish', () => {
        arquivo.close((closeErr) => {
          if (closeErr) return falhar(closeErr);
          if (!settled) {
            settled = true;
            resolve();
          }
        });
      });
      arquivo.once('error', falhar);
      res.once('error', falhar);
    };

    const req = https.get(request, { headers: { 'User-Agent': 'Angelis-Gerenciamento-Updater' } }, seguir);
    req.setTimeout(30000, () => {
      req.destroy();
      falhar(new Error('Timeout ao baixar atualização'));
    });
    req.on('error', falhar);
  });
}

// SEC-07: o IPC do updater só aceita pedidos da própria janela do app
// (arquivo local www/index.html) — bloqueia iframes/frames injetados.
function frameAutorizado(event) {
  const url = event && event.senderFrame ? String(event.senderFrame.url || '') : '';
  let decodificada = url;
  try { decodificada = decodeURIComponent(url); } catch (e) { /* mantém */ }
  decodificada = decodificada.split('#')[0].split('?')[0];
  const esperado = 'file:///' + path.join(__dirname, '..', 'www', 'index.html').replace(/\\/g, '/');
  return decodificada.toLowerCase() === esperado.toLowerCase();
}

ipcMain.handle('download-and-open-update', async (event, payload = {}) => {
  if (!frameAutorizado(event)) throw new Error('Origem não autorizada para atualização');
  if (!payload.url) throw new Error('Arquivo de atualização não informado');
  const expected = normalizarSha256(payload.sha256);
  if (!expected) throw new Error('Hash SHA-256 da atualização não informado');
  validarUrlDownload(payload.url, { allowCdn: false });

  const destino = path.join(app.getPath('temp'), `angelis-gerenciamento-update-${Date.now()}.exe`);
  await baixarInstalador(payload.url, destino, expected, { allowCdn: false });

  const calculated = await sha256Arquivo(destino);
  if (calculated !== expected) {
    fs.unlink(destino, () => {});
    throw new Error('Falha de integridade: SHA-256 do instalador não confere');
  }

  const erro = await shell.openPath(destino);
  if (erro) throw new Error(`Download concluído, mas não foi possível abrir o instalador: ${erro}`);
  return { path: destino };
});

// Impressão de relatórios: abre uma janela oculta com o HTML e imprime.
// O renderer não pode usar window.open (bloqueado) nem acessar webContents.
ipcMain.handle('imprimir-relatorio', async (event, html) => {
  // SEC-07: mesma validação do updater — só a janela local www/index.html.
  if (!frameAutorizado(event)) throw new Error('Origem não autorizada para impressão');
  if (typeof html !== 'string' || html.length > 8 * 1024 * 1024) throw new Error('HTML de relatório inválido');
  const arquivo = path.join(app.getPath('temp'), 'angelis-relatorio-' + Date.now() + '.html');
  fs.writeFileSync(arquivo, html, 'utf8');
  const win = new BrowserWindow({ show: false, width: 1100, height: 850, webPreferences: { nodeIntegration: false, contextIsolation: true } });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  try {
    // loadFile() já resolve quando did-finish-load dispara; esperar de novo travaria.
    await win.loadFile(arquivo);
    // O callback do print só dispara quando o diálogo nativo é fechado — pode
    // levar o tempo que o usuário precisar; NÃO usar timeout (cancelaria a
    // impressão no meio do diálogo).
    const ok = await new Promise((resolve) => {
      win.webContents.print({ printBackground: true }, (sucesso) => {
        try { if (!win.isDestroyed()) win.destroy(); } catch (_) {}
        resolve(!!sucesso);
      });
    });
    return { ok };
  } finally {
    try { if (!win.isDestroyed()) win.destroy(); } catch (_) {}
    try { fs.unlinkSync(arquivo); } catch (_) {}
  }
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
