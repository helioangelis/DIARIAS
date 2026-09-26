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

fs.mkdirSync(path.dirname(outFile), {recursive:true});
fs.writeFileSync(outFile, saida, 'utf8');
// Assets modulares: core/features permanecem arquivos separados e os módulos
// de domínio são concatenados na mesma ordem do manifest para preservar o
// escopo global compatível com a aplicação legada.
const jsSrc = path.join(srcDir, 'js');
const jsOut = path.join(__dirname, '..', 'www', 'js');
fs.mkdirSync(jsOut, {recursive:true});
const cssSrc = path.join(srcDir, 'styles.css');
if (fs.existsSync(cssSrc)) fs.copyFileSync(cssSrc, path.join(__dirname, '..', 'www', 'styles.css'));
for (const dir of ['core','features']) {
  const sourceDir = path.join(jsSrc, dir);
  const targetDir = path.join(jsOut, dir);
  if (fs.existsSync(sourceDir)) fs.cpSync(sourceDir, targetDir, {recursive:true});
}
const modules = JSON.parse(fs.readFileSync(path.join(jsSrc, 'modules.json'), 'utf8'));
const appBundle = modules.map(nome => fs.readFileSync(path.join(jsSrc, 'modules', nome), 'utf8')).join('');
fs.writeFileSync(path.join(jsOut, 'app.js'), appBundle, 'utf8');
console.log('Build OK: ' + arquivos.length + ' arquivo(s) + ' + modules.length + ' módulos -> www/index.html (' + saida.length + ' chars)');
