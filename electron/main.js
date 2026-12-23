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
const MAX_REDIRECTS = 5;
const CSP_RELATORIO = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";
let mainWindow = null;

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
  const maxRedirects = Number.isInteger(options.maxRedirects) ? options.maxRedirects : MAX_REDIRECTS;

  return new Promise((resolve, reject) => {
    let settled = false;

    const falhar = (err) => {
      if (settled) return;
      settled = true;
      try { fs.rmSync(destino, { force: true }); } catch (_) {}
      reject(err instanceof Error ? err : new Error(String(err)));
    };

    const abrir = (atualUrl, restantes, allowCdn) => {
      let request;
      try {
        request = validarUrlDownload(atualUrl, { allowCdn });
      } catch (err) {
        falhar(err);
        return;
      }

      const req = https.get(request, { headers: { 'User-Agent': 'Angelis-Gerenciamento-Updater' } }, (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location) {
          res.resume();
          if (restantes <= 0) {
            falhar(new Error('Excesso de redirecionamentos no download da atualização'));
            return;
          }
          let nextUrl;
          try {
            nextUrl = new URL(res.headers.location, request).href;
          } catch {
            falhar(new Error('Redirect de atualização inválido'));
            return;
          }
          abrir(nextUrl, restantes - 1, true);
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          falhar(new Error(`Download falhou (${res.statusCode})`));
          return;
        }

        let arquivo;
        try {
          arquivo = fs.createWriteStream(destino, { flags: 'wx' });
        } catch (err) {
          res.destroy();
          falhar(err);
          return;
        }

        let totalBytes = 0;
        res.on('data', (chunk) => {
          totalBytes += chunk.length;
          if (totalBytes > MAX_BYTES) {
            req.destroy();
            res.destroy();
            arquivo.destroy();
            falhar(new Error('Arquivo de atualização excede o tamanho máximo permitido'));
          }
        });
        res.once('error', (err) => {
          arquivo.destroy();
          falhar(err);
        });
        arquivo.once('error', falhar);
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
      });
      req.setTimeout(30000, () => {
        req.destroy();
        falhar(new Error('Timeout ao baixar atualização'));
      });
      req.on('error', falhar);
    };

    abrir(url, maxRedirects, options.allowCdn === true);
  });
}

function versaoNumerica(v) {
  return String(v || '0').split('.').map((n) => parseInt(n, 10) || 0).slice(0, 3).reduce((n, x) => n * 1000 + x, 0);
}

function obterVersaoInstalada() {
  const fallback = { version: String(app.getVersion() || '0.0'), build: 0 };
  try {
    const html = fs.readFileSync(path.join(__dirname, '..', 'www', 'index.html'), 'utf8');
    const mv = html.match(/const APP_VERSION='([^']+)'/);
    const mb = html.match(/const APP_BUILD=Number\('(\d+)'\)/);
    return {
      version: mv ? mv[1] : fallback.version,
      build: mb ? Number(mb[1]) || 0 : fallback.build,
    };
  } catch (_) {
    return fallback;
  }
}

function validarAtualizacaoSuperior(payload) {
  const atual = obterVersaoInstalada();
  const alvoBuild = Number(payload.build);
  const alvoVersion = String(payload.version || '');
  if (!Number.isFinite(alvoBuild) || alvoBuild <= 0 || !/^\d+\.\d+(?:\.\d+)?$/.test(alvoVersion)) {
    throw new Error('Metadados da atualização inválidos');
  }
  if (alvoBuild <= atual.build) {
    throw new Error('Atualização recusada: build igual ou anterior à instalada (anti-rollback)');
  }
  if (versaoNumerica(alvoVersion) < versaoNumerica(atual.version)) {
    throw new Error('Atualização recusada: versão anterior à instalada (anti-rollback)');
  }
}

function urlAppLocalPermitida(url) {
  let decodificada = String(url || '');
  try { decodificada = decodeURIComponent(decodificada); } catch (e) { /* mantém */ }
  decodificada = decodificada.split('#')[0].split('?')[0];
  const esperado = 'file:///' + path.join(__dirname, '..', 'www', 'index.html').replace(/\\/g, '/');
  return decodificada.toLowerCase() === esperado.toLowerCase();
}

function injetarCspRelatorio(html) {
  if (/http-equiv=["']?Content-Security-Policy/i.test(html)) return html;
  const meta = `<meta http-equiv="Content-Security-Policy" content="${CSP_RELATORIO}">`;
  if (/<head[^>]*>/i.test(html)) return html.replace(/<head[^>]*>/i, (m) => m + meta);
  return meta + html;
}

// SEC-07: o IPC do updater só aceita pedidos da própria janela do app
// (arquivo local www/index.html) — bloqueia iframes/frames injetados.
function frameAutorizado(event) {
  if (!event || !event.sender || !event.senderFrame || !mainWindow) return false;
  if (event.sender !== mainWindow.webContents) return false;
  if (event.senderFrame !== event.sender.mainFrame) return false;
  return urlAppLocalPermitida(event.senderFrame.url);
}

ipcMain.handle('download-and-open-update', async (event, payload = {}) => {
  if (!frameAutorizado(event)) throw new Error('Origem não autorizada para atualização');
  if (!payload || typeof payload !== 'object') throw new Error('Pedido de atualização inválido');
  if (!payload.url) throw new Error('Arquivo de atualização não informado');
  const expected = normalizarSha256(payload.sha256);
  if (!expected) throw new Error('Hash SHA-256 da atualização não informado');
  validarUrlDownload(payload.url, { allowCdn: false });
  validarAtualizacaoSuperior(payload);

  const dir = fs.mkdtempSync(path.join(app.getPath('temp'), 'angelis-update-'));
  const destino = path.join(dir, 'angelis-gerenciamento-update.exe');
  try {
    await baixarInstalador(payload.url, destino, expected, { allowCdn: false });

    const calculated = await sha256Arquivo(destino);
    if (calculated !== expected) {
      throw new Error('Falha de integridade: SHA-256 do instalador não confere');
    }

    const erro = await shell.openPath(destino);
    if (erro) throw new Error(`Download concluído, mas não foi possível abrir o instalador: ${erro}`);
    return { path: destino };
  } catch (err) {
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
    throw err;
  }
});

// Impressão de relatórios: abre uma janela oculta com o HTML e imprime.
// O renderer não pode usar window.open (bloqueado) nem acessar webContents.
ipcMain.handle('imprimir-relatorio', async (event, html) => {
  // SEC-07: mesma validação do updater — só a janela local www/index.html.
  if (!frameAutorizado(event)) throw new Error('Origem não autorizada para impressão');
  if (typeof html !== 'string' || html.length > 8 * 1024 * 1024) throw new Error('HTML de relatório inválido');
  const dir = fs.mkdtempSync(path.join(app.getPath('temp'), 'angelis-relatorio-'));
  const arquivo = path.join(dir, 'relatorio.html');
  fs.writeFileSync(arquivo, injetarCspRelatorio(html), { encoding: 'utf8', flag: 'wx' });
  const win = new BrowserWindow({
    show: false,
    width: 1100,
    height: 850,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true, javascript: false }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.webContents.on('will-redirect', (e) => e.preventDefault());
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
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch (_) {}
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
      sandbox: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  mainWindow = win;
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', (event, url) => {
    if (!urlAppLocalPermitida(url)) event.preventDefault();
  });
  win.on('closed', () => {
    if (mainWindow === win) mainWindow = null;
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
