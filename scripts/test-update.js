const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src', 'app.html'), 'utf8').replace(/\r\n/g, '\n');
const bundle = fs.readFileSync(path.join(root, 'www', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const main = fs.readFileSync(path.join(root, 'electron', 'main.js'), 'utf8').replace(/\r\n/g, '\n');
const preload = fs.readFileSync(path.join(root, 'electron', 'preload.js'), 'utf8').replace(/\r\n/g, '\n');
const workflowApk = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-apk.yml'), 'utf8');
const workflowDesktop = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-desktop.yml'), 'utf8');
const firebaseConfig = fs.readFileSync(path.join(root, 'firebase.json'), 'utf8');
const checks = [
  ['botão Atualizar presente', source.includes('onclick="verificarAtualizacao()"')],
  ['consulta o manifesto público Firebase', source.includes('ctm-gestao.web.app/updates/manifest.json')],
  ['compara versão e build', source.includes('_atualizacaoDisponivel') && source.includes('CTM_APP_BUILD')],
  ['seleciona APK para download', source.includes('manifest.apk') && source.includes('asset.url')],
  ['consulta manifesto com CORS e cache busting', source.includes("mode:'cors'") && source.includes("?t=${Date.now()}")],
  ['valida origem do link antes do download', source.includes('Link de atualização não autorizado') && source.includes('github\\.com')],
  ['ponte desktop exposta com contextBridge', preload.includes('contextBridge.exposeInMainWorld')],
  ['download desktop restrito ao Firebase e GitHub Releases', main.includes('ctm-gestao.web.app') && main.includes("'github.com'") && main.includes("'release-assets.githubusercontent.com'") && main.includes("request.protocol !== 'https:'")],
  ['desktop abre o instalador baixado', main.includes('shell.openPath(destino)')],
  ['workflow APK injeta build', workflowApk.includes('CTM_APP_BUILD: ${{ github.run_number }}')],
  ['workflow desktop injeta build', workflowDesktop.includes('CTM_APP_BUILD: ${{ github.run_number }}')],
  ['workflow APK publica Release externa', workflowApk.includes('CTM-Manus-Releases') && workflowApk.includes('RELEASES_REPO_TOKEN') && !workflowApk.includes('cp android/app/build/outputs/apk/release/app-release.apk www/updates')],
  ['workflow Desktop publica Release externa', workflowDesktop.includes('CTM-Manus-Releases') && workflowDesktop.includes('RELEASES_REPO_TOKEN') && !workflowDesktop.includes('cp dist-electron/*.exe www/updates')],
  ['manifesto Firebase não recebe executáveis', workflowApk.includes('Publicar somente o manifesto') && workflowDesktop.includes('Publicar somente o manifesto')],
  ['APK preserva o manifesto existente', workflowApk.includes('curl -fsSL https://ctm-gestao.web.app/updates/manifest.json')],
  ['Release ocorre antes do manifesto APK', workflowApk.indexOf('Publicar APK no repositório') < workflowApk.indexOf('Publicar somente o manifesto')],
  ['Release ocorre antes do manifesto Desktop', workflowDesktop.indexOf('Publicar Desktop no repositório') < workflowDesktop.indexOf('Publicar somente o manifesto')],
  ['asset APK tem nome estável', workflowApk.includes('release-assets/ctm-manus.apk') && workflowApk.includes('ctm-manus.apk')],
  ['asset Desktop tem nome estável', workflowDesktop.includes('release-assets/ctm-manus-desktop.exe') && workflowDesktop.includes('ctm-manus-desktop.exe')],
  ['bundle recebeu versão real', !bundle.includes('__CTM_APP_VERSION__') && !bundle.includes('__CTM_APP_BUILD__')],
  ['Hosting libera CORS do manifesto', firebaseConfig.includes('Access-Control-Allow-Origin') && firebaseConfig.includes('application/json; charset=utf-8')],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Atualização: ${checks.length} checks passed.`);
