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
// Assets extraídos do monólito são copiados para o bundle web.
const cssSrc = path.join(srcDir, 'styles.css');
if (fs.existsSync(cssSrc)) fs.copyFileSync(cssSrc, path.join(__dirname, '..', 'www', 'styles.css'));
const jsSrc = path.join(srcDir, 'js');
const jsOut = path.join(__dirname, '..', 'www', 'js');
if (fs.existsSync(jsSrc)) fs.cpSync(jsSrc, jsOut, {recursive:true});
console.log('Build OK: ' + arquivos.length + ' arquivo(s) + assets -> www/index.html (' + saida.length + ' chars)');
