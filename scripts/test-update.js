const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const vm = require('vm');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'manifest.json'), 'utf8'));
const source = manifest.map((nome) => fs.readFileSync(path.join(root, 'src', nome), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const bundle = fs.readFileSync(path.join(root, 'www', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const main = fs.readFileSync(path.join(root, 'electron', 'main.js'), 'utf8').replace(/\r\n/g, '\n');
const preload = fs.readFileSync(path.join(root, 'electron', 'preload.js'), 'utf8').replace(/\r\n/g, '\n');
const writeManifest = fs.readFileSync(path.join(root, 'scripts', 'write-update-manifest.js'), 'utf8');
const workflowApk = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-apk.yml'), 'utf8');
const workflowDesktop = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-desktop.yml'), 'utf8');
const firebaseConfig = fs.readFileSync(path.join(root, 'firebase.json'), 'utf8');
const deployScript = fs.readFileSync(path.join(root, 'scripts', 'deploy-firebase-manifest.js'), 'utf8');
const checks = [
  ['botão Atualizar presente', source.includes('onclick="verificarAtualizacao()"')],
  ['consulta o manifesto público Firebase', source.includes('apontaiapp.web.app/updates/manifest.json') && source.includes('angelis-gerenciamento.web.app/updates/manifest.json')],
  ['consulta GitHub Releases como fallback público', source.includes('api.github.com/repos/helioangelis/Angelis-Gerenciamento-Releases/releases?per_page=100') && source.includes('_releaseAssetFromGithub')],
  ['consulta Firebase e GitHub em paralelo com timeout', source.includes('Promise.allSettled') && source.includes("setTimeout(function(){controller.abort();},7000)")],
  ['deploy REST clona o live e altera somente manifest.json', deployScript.includes('/channels/live') && deployScript.includes('/versions:clone') && deployScript.includes("'/updates/manifest.json'") && deployScript.includes('finalize: false')],
  ['compara versão e build', source.includes('_atualizacaoDisponivel') && source.includes('APP_BUILD')],
  ['seleciona APK para download', source.includes('manifest.apk') && source.includes('asset.url')],
  ['consulta manifesto com CORS e cache busting', source.includes("mode:'cors'") && source.includes("?t=${Date.now()}")],
  ['valida origem do link antes do download', source.includes('Link de atualização não autorizado') && source.includes('_urlAtualizacaoAutorizada')],
  ['allowlist de download limitada ao repositório de release', source.includes('_urlAtualizacaoAutorizada') && source.includes('helioangelis\\/Angelis-Gerenciamento-Releases\\/releases\\/download\\/') && !source.includes('apontaiapp\\.web\\.app') && !source.includes('angelis-gerenciamento\\.web\\.app')],
  ['todas as plataformas exigem SHA-256 do manifesto', source.includes('Atualização sem hash SHA-256 no manifesto.') && source.includes('_normalizarSha256') && !source.includes('Atualização desktop sem hash')],
  ['ponte desktop exposta com contextBridge', preload.includes('contextBridge.exposeInMainWorld') && preload.includes('angelisDesktop')],
  ['download desktop restrito ao repositório de release', main.includes("'/helioangelis/Angelis-Gerenciamento-Releases/releases/download/'") && main.includes("'release-assets.githubusercontent.com'") && main.includes("'objects.githubusercontent.com'") && main.includes('allowCdn') && !main.includes('apontaiapp.web.app')],
  ['desktop exige e verifica SHA-256 antes de abrir', main.includes('Hash SHA-256 da atualização não informado') && main.includes('sha256Arquivo(destino)') && main.includes('shell.openPath(destino)') && main.indexOf('sha256Arquivo(destino)') < main.indexOf('shell.openPath(destino)')],
  ['IPC do updater valida a origem (senderFrame — SEC-07)', main.includes('frameAutorizado(event)') && main.includes("event.senderFrame.url") && main.includes("path.join(__dirname, '..', 'www', 'index.html')")],
  ['manifesto inclui campo sha256', writeManifest.includes('sha256') && writeManifest.includes('<sha256|caminho-local>')],
  ['workflow APK injeta build', workflowApk.includes('APP_BUILD: ${{ github.run_number }}')],
  ['workflow desktop injeta build', workflowDesktop.includes('APP_BUILD: ${{ github.run_number }}')],
  ['workflow APK publica SHA-256 no manifesto', workflowApk.includes('write-update-manifest.js apk') && workflowApk.includes('release-assets/angelis-gerenciamento.apk')],
  ['workflow Desktop publica SHA-256 no manifesto', workflowDesktop.includes('write-update-manifest.js desktop') && workflowDesktop.includes('release-assets/angelis-gerenciamento-desktop.exe')],
  ['workflow APK publica Release externa', workflowApk.includes('Angelis-Gerenciamento-Releases') && workflowApk.includes('RELEASES_REPO_TOKEN') && !workflowApk.includes('cp android/app/build/outputs/apk/release/app-release.apk www/updates')],
  ['workflow Desktop publica Release externa', workflowDesktop.includes('Angelis-Gerenciamento-Releases') && workflowDesktop.includes('RELEASES_REPO_TOKEN') && !workflowDesktop.includes('cp dist-electron/*.exe www/updates')],
  ['APK e Desktop publicam somente o manifesto pela API REST', workflowApk.includes('deploy-firebase-manifest.js') && workflowDesktop.includes('deploy-firebase-manifest.js') && !workflowApk.includes('FirebaseExtended/action-hosting-deploy') && !workflowDesktop.includes('FirebaseExtended/action-hosting-deploy')],
  ['APK preserva o manifesto existente', workflowApk.includes('curl -fsSL https://apontaiapp.web.app/updates/manifest.json')],
  ['Release ocorre antes do manifesto APK', workflowApk.indexOf('Publicar APK no repositório') < workflowApk.indexOf('Publicar manifesto Firebase via REST')],
  ['Release ocorre antes do manifesto Desktop', workflowDesktop.indexOf('Publicar Desktop no repositório') < workflowDesktop.indexOf('Publicar manifesto Firebase via REST')],
  ['asset APK tem nome estável', workflowApk.includes('release-assets/angelis-gerenciamento.apk') && workflowApk.includes('angelis-gerenciamento.apk')],
  ['asset Desktop tem nome estável', workflowDesktop.includes('release-assets/angelis-gerenciamento-desktop.exe') && workflowDesktop.includes('angelis-gerenciamento-desktop.exe')],
  ['bundle recebeu versão real', !bundle.includes('__APP_VERSION__') && !bundle.includes('__APP_BUILD__')],
  ['Hosting libera CORS do manifesto', firebaseConfig.includes('Access-Control-Allow-Origin') && firebaseConfig.includes('application/json; charset=utf-8')],
];

const helperStart = source.indexOf('function _normalizarSha256(');
const helperEnd = source.indexOf('\nasync function _buscarJSON', helperStart);
if (helperStart < 0 || helperEnd < 0) throw new Error('FAIL helpers de atualização testáveis');
const helperContext = { APP_VERSION: '1.1.0' };
vm.runInNewContext(`${source.slice(helperStart, helperEnd)}\nthis.normalize = _normalizarSha256;\nthis.authorized = _urlAtualizacaoAutorizada;\nthis.selectRelease = _releaseAssetFromGithub;`, helperContext);

if (helperContext.normalize('SHA256:ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789ABCDEF0123456789') !== 'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789') {
  throw new Error('FAIL normaliza digest SHA-256');
}
if (helperContext.authorized('https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-desktop-17/angelis-gerenciamento-desktop.exe') !== true) {
  throw new Error('FAIL allowlist aceita repositório de release');
}
if (helperContext.authorized('https://github.com/outro/repo/releases/download/x/y.exe') !== false) {
  throw new Error('FAIL allowlist rejeita outro repositório');
}
if (helperContext.authorized('https://apontaiapp.web.app/updates/angelis-gerenciamento-desktop.exe') !== false) {
  throw new Error('FAIL allowlist rejeita hosting do site');
}
console.log('PASS helpers SHA-256 e allowlist do repositório de release');

const selectedRelease = helperContext.selectRelease([
  { tag_name: 'angelis-build-49', name: 'Angelis v1.0.0 — build 49', assets: [{ name: 'angelis-gerenciamento.apk', browser_download_url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-build-49/angelis-gerenciamento.apk', digest: 'sha256:aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' }] },
  { tag_name: 'angelis-build-52', name: 'Angelis v1.2.0 — build 52', assets: [{ name: 'angelis-gerenciamento.apk', browser_download_url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-build-52/angelis-gerenciamento.apk', digest: 'sha256:bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' }] },
  { tag_name: 'angelis-desktop-90', name: 'Angelis Desktop', assets: [{ name: 'angelis-gerenciamento-desktop.exe', browser_download_url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-desktop-90/angelis-gerenciamento-desktop.exe', digest: 'sha256:cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc' }] },
  { tag_name: 'angelis-build-99', draft: true, assets: [{ name: 'angelis-gerenciamento.apk', browser_download_url: 'https://example.invalid/draft.apk' }] },
], 'apk');
if (selectedRelease.build !== 52 || selectedRelease.version !== '1.2.0' || !selectedRelease.url.endsWith('/angelis-build-52/angelis-gerenciamento.apk') || selectedRelease.sha256 !== 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb') {
  throw new Error('FAIL seleciona a Release APK publicada mais recente com digest');
}
console.log('PASS seletor escolhe a Release APK mais recente e ignora Desktop/drafts');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'angelis-manifest-'));
const binPath = path.join(tmp, 'installer.bin');
const payload = Buffer.from('apont-ai-update-fixture');
fs.writeFileSync(binPath, payload);
const expectedSha = crypto.createHash('sha256').update(payload).digest('hex');
const manifestDir = path.join(tmp, 'www', 'updates');
fs.mkdirSync(manifestDir, { recursive: true });
const repoManifest = path.join(root, 'www', 'updates', 'manifest.json');
const backup = fs.existsSync(repoManifest) ? fs.readFileSync(repoManifest) : null;
try {
  const result = spawnSync(process.execPath, [
    path.join(root, 'scripts', 'write-update-manifest.js'),
    'desktop', '1.6', '17', 'angelis-gerenciamento-desktop.exe',
    'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-desktop-17/angelis-gerenciamento-desktop.exe',
    binPath,
  ], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`FAIL write-update-manifest exit ${result.status}: ${result.stderr || result.stdout}`);
  const written = JSON.parse(fs.readFileSync(repoManifest, 'utf8'));
  if (!written.desktop || written.desktop.sha256 !== expectedSha || written.desktop.build !== 17) {
    throw new Error('FAIL write-update-manifest não gravou sha256/build');
  }
  console.log('PASS write-update-manifest grava SHA-256 do binário');
} finally {
  if (backup === null) {
    if (fs.existsSync(repoManifest)) fs.unlinkSync(repoManifest);
  } else {
    fs.writeFileSync(repoManifest, backup);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
}

for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Atualização: ${checks.length} checks passed.`);
