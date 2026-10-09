const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'src', 'app.html'), 'utf8').replace(/\r\n/g, '\n');
const bundle = fs.readFileSync(path.join(root, 'www', 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const main = fs.readFileSync(path.join(root, 'electron', 'main.js'), 'utf8').replace(/\r\n/g, '\n');
const preload = fs.readFileSync(path.join(root, 'electron', 'preload.js'), 'utf8').replace(/\r\n/g, '\n');
const workflowApk = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-apk.yml'), 'utf8');
const workflowDesktop = fs.readFileSync(path.join(root, '.github', 'workflows', 'build-desktop.yml'), 'utf8');
const checks = [
  ['botão Atualizar presente', source.includes('onclick="verificarAtualizacao()"')],
  ['consulta o manifesto público Firebase', source.includes('ctm-gestao.web.app/updates/manifest.json')],
  ['compara versão e build', source.includes('_atualizacaoDisponivel') && source.includes('CTM_APP_BUILD')],
  ['seleciona APK para download', source.includes('manifest.apk') && source.includes('asset.url')],
  ['ponte desktop exposta com contextBridge', preload.includes('contextBridge.exposeInMainWorld')],
  ['download desktop restrito ao Firebase', main.includes('ctm-gestao.web.app') && !main.includes("'github.com'") && !main.includes("'release-assets.githubusercontent.com'")],
  ['desktop abre o instalador baixado', main.includes('shell.openPath(destino)')],
  ['workflow APK injeta build', workflowApk.includes('CTM_APP_BUILD: ${{ github.run_number }}')],
  ['workflow desktop injeta build', workflowDesktop.includes('CTM_APP_BUILD: ${{ github.run_number }}')],
  ['bundle recebeu versão real', !bundle.includes('__CTM_APP_VERSION__') && !bundle.includes('__CTM_APP_BUILD__')],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Atualização: ${checks.length} checks passed.`);
