const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src');
const outFile = path.join(__dirname, '..', 'www', 'index.html');

const manifestPath = path.join(srcDir, 'manifest.json');
let arquivos;
if (fs.existsSync(manifestPath)) {
  arquivos = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
} else {
  arquivos = fs.readdirSync(srcDir).filter(f => f.endsWith('.html')).sort();
}

let saida = '';
arquivos.forEach(function(nome){
  const conteudo = fs.readFileSync(path.join(srcDir, nome), 'utf8');
  saida += conteudo;
});

const versionFile = path.join(__dirname, '..', 'VERSION_NAME');
const appVersion = process.env.CTM_APP_VERSION || (fs.existsSync(versionFile) ? fs.readFileSync(versionFile, 'utf8').trim() : '0.0');
const appBuild = process.env.CTM_APP_BUILD || '0';
saida = saida.replaceAll('__CTM_APP_VERSION__', appVersion).replaceAll('__CTM_APP_BUILD__', appBuild);

fs.mkdirSync(path.dirname(outFile), {recursive:true});
fs.writeFileSync(outFile, saida, 'utf8');
console.log('Build OK: ' + arquivos.length + ' arquivo(s) -> www/index.html (' + saida.length + ' chars)');
