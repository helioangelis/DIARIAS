const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'src', 'manifest.json'), 'utf8'));
const source = manifest.map((nome) => fs.readFileSync(path.join(root, 'src', nome), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const bundle = fs.readFileSync(path.join(root, 'www', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const main = fs.readFileSync(path.join(root, 'electron', 'main.js'), 'utf8').replace(/\r\n/g, '\n');
const preload = fs.readFileSync(path.join(root, 'electron', 'preload.js'), 'utf8').replace(/\r\n/g, '\n');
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
  ['valida origem do link antes do download', source.includes('Link de atualização não autorizado') && source.includes('github\\.com')],
  ['ponte desktop exposta com contextBridge', preload.includes('contextBridge.exposeInMainWorld') && preload.includes('angelisDesktop')],
  ['download desktop restrito ao Firebase e GitHub Releases', main.includes('apontaiapp.web.app') && main.includes('angelis-gerenciamento.web.app') && main.includes("'github.com'") && main.includes("'release-assets.githubusercontent.com'") && main.includes("request.protocol !== 'https:'")],
  ['desktop abre o instalador baixado', main.includes('shell.openPath(destino)')],
  ['workflow APK injeta build', workflowApk.includes('APP_BUILD: ${{ github.run_number }}')],
  ['workflow desktop injeta build', workflowDesktop.includes('APP_BUILD: ${{ github.run_number }}')],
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

const selectorStart = source.indexOf('function _releaseAssetFromGithub(');
const selectorEnd = source.indexOf('\nasync function _buscarJSON', selectorStart);
if (selectorStart < 0 || selectorEnd < 0) throw new Error('FAIL seletor testável de releases APK');
const selectorContext = { APP_VERSION: '1.1.0' };
vm.runInNewContext(`${source.slice(selectorStart, selectorEnd)}\nthis.selectRelease = _releaseAssetFromGithub;`, selectorContext);
const selectedRelease = selectorContext.selectRelease([
  { tag_name: 'angelis-build-49', name: 'Angelis v1.0.0 — build 49', assets: [{ name: 'angelis-gerenciamento.apk', browser_download_url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-build-49/angelis-gerenciamento.apk' }] },
  { tag_name: 'angelis-build-52', name: 'Angelis v1.2.0 — build 52', assets: [{ name: 'angelis-gerenciamento.apk', browser_download_url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-build-52/angelis-gerenciamento.apk' }] },
  { tag_name: 'angelis-desktop-90', name: 'Angelis Desktop', assets: [{ name: 'angelis-gerenciamento-desktop.exe', browser_download_url: 'https://github.com/helioangelis/Angelis-Gerenciamento-Releases/releases/download/angelis-desktop-90/angelis-gerenciamento-desktop.exe' }] },
  { tag_name: 'angelis-build-99', draft: true, assets: [{ name: 'angelis-gerenciamento.apk', browser_download_url: 'https://example.invalid/draft.apk' }] },
], 'apk');
if (selectedRelease.build !== 52 || selectedRelease.version !== '1.2.0' || !selectedRelease.url.endsWith('/angelis-build-52/angelis-gerenciamento.apk')) {
  throw new Error('FAIL seleciona a Release APK publicada mais recente');
}
console.log('PASS seletor escolhe a Release APK mais recente e ignora Desktop/drafts');

for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Atualização: ${checks.length} checks passed.`);
