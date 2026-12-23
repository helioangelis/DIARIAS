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
const workflowUni = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-unificado.yml'), 'utf8');
const buildNumberFile = fs.readFileSync(path.join(root, 'BUILD_NUMBER'), 'utf8').trim();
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
  ['allowlist de download limitada ao repositório de release', (() => {
    const fn = (source.match(/function _urlAtualizacaoAutorizada\([^)]*\)\{.*?\}/) || [''])[0];
    return source.includes('_urlAtualizacaoAutorizada') && fn.includes('helioangelis\\/Angelis-Gerenciamento-Releases\\/releases\\/download\\/') && !/web\.app|hosting|googleapis|firebase/i.test(fn);
  })()],
  ['todas as plataformas exigem SHA-256 do manifesto', source.includes('Atualização sem hash SHA-256 no manifesto.') && source.includes('_normalizarSha256') && !source.includes('Atualização desktop sem hash')],
  ['ponte desktop exposta com contextBridge', preload.includes('contextBridge.exposeInMainWorld') && preload.includes('angelisDesktop')],
  ['download desktop restrito ao repositório de release', main.includes("'/helioangelis/Angelis-Gerenciamento-Releases/releases/download/'") && main.includes("'release-assets.githubusercontent.com'") && main.includes("'objects.githubusercontent.com'") && main.includes('allowCdn') && !main.includes('apontaiapp.web.app')],
  ['desktop exige e verifica SHA-256 antes de abrir', main.includes('Hash SHA-256 da atualização não informado') && main.includes('sha256Arquivo(destino)') && main.includes('shell.openPath(destino)') && main.indexOf('sha256Arquivo(destino)') < main.indexOf('shell.openPath(destino)')],
  ['IPC do updater valida a origem (senderFrame — SEC-07)', main.includes('frameAutorizado(event)') && main.includes("event.senderFrame.url") && main.includes("path.join(__dirname, '..', 'www', 'index.html')")],
  ['manifesto inclui campo sha256', writeManifest.includes('sha256') && writeManifest.includes('<sha256|caminho-local>')],
  ['workflow DIARIAS existe e dispara no push', workflowUni.includes('Build DIARIAS (APK)') && workflowUni.includes('branches: [ main ]') && workflowUni.includes('workflow_dispatch')],
  ['numero de build vem do arquivo BUILD_NUMBER', /^\d+$/.test(buildNumberFile) && parseInt(buildNumberFile, 10) >= 80 && workflowUni.includes("< BUILD_NUMBER") && !workflowUni.includes('github.run_number')],
  ['build somente APK (sem EXE, site ou landing)', workflowUni.includes('assembleRelease') && !workflowUni.includes('electron:build') && !workflowUni.includes('hosting:apontaiapp') && !workflowUni.includes('hosting:angelis-gerenciamento') && !workflowUni.includes('bundleRelease')],
  ['release somente com APK no proprio repositorio', workflowUni.includes('gh release upload') && workflowUni.includes('release-assets/angelis-gerenciamento.apk') && workflowUni.includes('sha-apk.txt') && !workflowUni.includes('write-update-manifest.js') && !workflowUni.includes('needs: [apk, desktop, site, landing]')],
  ['sem publicacao em canal externo (Firebase/Hosting)', !workflowUni.includes('deploy-firebase-manifest.js') && !workflowUni.includes('FirebaseExtended/action-hosting-deploy') && !workflowUni.includes('FIREBASE_SERVICE_ACCOUNT') && !workflowUni.includes('www/updates')],
  ['release usa o token do proprio repositorio', workflowUni.includes('GH_TOKEN: ${{ github.token }}') && workflowUni.includes('-R "$GITHUB_REPOSITORY"') && !workflowUni.includes('RELEASES_REPO_TOKEN')],
  ['workflow nao depende do canal publico do Apont.AI', !workflowUni.includes('apontaiapp.web.app') && !workflowUni.includes('Angelis-Gerenciamento-Releases') && !workflowUni.includes('angelis-gerenciamento.web.app')],
  ['uma unica release por build (tag diarias-N)', !workflowUni.includes('action-gh-release') && workflowUni.includes('TAG="diarias-${BUILD_NUM}"') && (workflowUni.match(/gh release (view|create|edit|upload)/g) || []).length >= 4 && !workflowUni.includes('site-build-')],
  ['fallback do updater aceita tag unica e antigas', source.includes('/^angelis(?:-desktop)?-(\\d+)$/i') && source.includes('/^angelis(?:-build)?-(\\d+)$/i')],
  ['release dentro do proprio repositorio privado', workflowUni.includes('repos/$GITHUB_REPOSITORY/releases') && !workflowUni.includes('helioangelis/Angelis-Gerenciamento-Releases') && !workflowUni.includes('RELEASES_REPO_TOKEN')],
  ['instalaveis nao sao publicados no site', !workflowUni.includes('angelis-gerenciamento.apk www/updates') && !workflowUni.includes('angelis-gerenciamento-desktop.exe www/updates') && !workflowUni.includes('app-release.apk www/updates') && !workflowUni.includes('.exe www/updates')],
  ['APK publicado como asset da release', workflowUni.includes('gh release upload') && workflowUni.includes('sha256sum') && workflowUni.includes('angelis-gerenciamento.apk') && !workflowUni.includes('upload-artifact') && !workflowUni.includes('download-artifact')],
  ['job APK le BUILD_NUMBER para o bundle', (() => { const s = workflowUni.slice(workflowUni.indexOf('\n  apk:')); return s.includes('BUILD_NUMBER') && s.includes('APP_BUILD: ${{ env.BUILD_NUM }}'); })()],
  ['bundle recebeu versão real', !bundle.includes('__APP_VERSION__') && !bundle.includes('__APP_BUILD__')],
  ['Hosting libera CORS do manifesto', firebaseConfig.includes('Access-Control-Allow-Origin') && firebaseConfig.includes('application/json; charset=utf-8')],
  ['build da Play abre a Play Store em vez de baixar APK', source.includes('_instaladoPelaPlayStore') && source.includes('play.google.com/store/apps/details?id=br.com.angelis.gerenciamento') && source.includes('InstallerInfo')],
  ['workflow gera apenas APK e nao gera AAB', workflowUni.includes('assembleRelease') && !workflowUni.includes('bundleRelease') && !workflowUni.includes('app-release.aab')],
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

const playStart = source.indexOf('async function _instaladoPelaPlayStore(');
const playEnd = source.indexOf('\nasync function verificarAtualizacao()', playStart);
if (playStart < 0 || playEnd < 0) throw new Error('FAIL helper Play Store testável');

(async () => {
  const playCases = [
    [null, false],
    [{ isNativePlatform: () => false, Plugins: {} }, false],
    [{ isNativePlatform: () => true, Plugins: {} }, false],
    [{ isNativePlatform: () => true, Plugins: { InstallerInfo: { getInfo: async () => ({ playStore: false, installer: 'com.android.packageinstaller' }) } } }, false],
    [{ isNativePlatform: () => true, Plugins: { InstallerInfo: { getInfo: async () => ({ playStore: true, installer: 'com.android.vending' }) } } }, true],
  ];
  for (const [cap, expected] of playCases) {
    const ctx = { window: { Capacitor: cap } };
    vm.runInNewContext(`${source.slice(playStart, playEnd)}\nthis.checkPlay = _instaladoPelaPlayStore;`, ctx);
    const got = await ctx.checkPlay();
    if (got !== expected) throw new Error(`FAIL detecção Play Store (esperava ${expected}, veio ${got})`);
  }
  console.log('PASS detecção de instalação via Play Store');
  for (const [name, ok] of checks) {
    if (!ok) throw new Error(`FAIL ${name}`);
    console.log(`PASS ${name}`);
  }
  console.log(`Atualização: ${checks.length + 1} checks passed.`);
})().catch((e) => { console.error(e.message || e); process.exit(1); });
