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
console.log('Build OK: ' + arquivos.length + ' arquivo(s) -> www/index.html (' + saida.length + ' chars)');
