const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const main = fs.readFileSync(path.join(root, 'electron', 'main.js'), 'utf8');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const checks = [
  ['menu superior desktop presente', source.includes('id="desktop-menu"') && source.includes('Menu principal do DIARIAS')],
  ['menu desktop possui o módulo de diárias', source.includes("abrirModulo('funcctrl')") && !source.includes("abrirModulo('cadastros')") && !source.includes("abrirModulo('transporte')")],
  ['menu desktop possui backup e fechamento', source.includes('exportData();fecharDesktopMenus()') && source.includes('importData();fecharDesktopMenus()') && source.includes('onclick="fecharApp()"')],
  ['menu desktop possui atualização', source.includes('Atualizar aplicativo') && source.includes('verificarAtualizacao();fecharDesktopMenus()')],
  ['Ajuda desktop exibe versão/build instalada', source.includes('id="app-version-desktop"') && source.includes('rev __APP_VERSION__ · build __APP_BUILD__')],
  ['home móvel exibe Ajuda/Sobre e versão/build', source.includes('id="app-version-home"') && source.includes('Ajuda / Sobre') && source.includes('rev __APP_VERSION__ · build __APP_BUILD__')],
  ['menu é ocultado no móvel', source.includes('#desktop-menu{display:none') && source.includes('#desktop-menu{display:block}')],
  ['menus fecham ao clicar fora', source.includes('document.addEventListener(\'click\'') && source.includes('fecharDesktopMenus')],
  ['conteúdo desktop usa largura fluida', source.includes('width:100%;max-width:1440px') && source.includes('clamp(24px,4vw,56px)')],
  ['janela Electron é redimensionável', main.includes('resizable: true') && main.includes('useContentSize: true')],
  ['janela Electron tem dimensões mínimas adequadas', main.includes('minWidth: 960') && main.includes('minHeight: 640')],
  ['script de teste desktop registrado', pkg.scripts && pkg.scripts['test:desktop-ui'] === 'node scripts/test-desktop-ui.js'],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Desktop UI: ${checks.length} checks passed.`);
