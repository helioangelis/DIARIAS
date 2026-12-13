// QA crosscheck: botões onclick sem função, ids usados sem existir,
// mutações sem fsPush, templates com dados sem escId. Ferramenta de análise.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'src');
const manifest = fs.readFileSync(path.join(srcDir, 'manifest.json'), 'utf8');
const files = manifest.match(/[\w.-]+\.html/g) || [];
const load = f => fs.readFileSync(path.join(srcDir, f), 'utf8');
const htmlFiles = files.filter(f => !/vendor|tail|head/.test(f));
const allHtml = htmlFiles.map(load).join('\n');
const allJs = htmlFiles.map(f => /-js\.html$/.test(f) ? load(f) : '').join('\n');
const allUi = htmlFiles.map(f => /-js\.html$/.test(f) ? '' : load(f)).join('\n');

// 1) funções chamadas em onclick/onchange/oninput/onsubmit/onkeyup etc. nos HTML de UI
const calls = new Map(); // nome -> [arquivo:linha]
const handlerRe = /on(click|change|input|submit|keyup|keydown|blur|focus)="([^"]+)"/g;
let m;
for (const f of htmlFiles) {
  const txt = load(f);
  const lines = txt.split('\n');
  lines.forEach((line, i) => {
    let mm;
    handlerRe.lastIndex = 0;
    while ((mm = handlerRe.exec(line))) {
      const expr = mm[2];
      const nameRe = /([a-zA-Z_$][\w$]*)\s*\(/g;
      let nn;
      while ((nn = nameRe.exec(expr))) {
        const name = nn[1];
        if (['confirm','alert','parseInt','parseFloat','String','Number','event','this','encodeURIComponent','decodeURIComponent','setTimeout','Date'].includes(name)) continue;
        if (!calls.has(name)) calls.set(name, []);
        calls.get(name).push(`${f}:${i + 1}`);
      }
    }
  });
}

// funções definidas no JS
const defined = new Set();
for (const mm of allJs.matchAll(/function\s+([a-zA-Z_$][\w$]*)\s*\(/g)) defined.add(mm[1]);
for (const mm of allJs.matchAll(/(?:const|let|var)\s+([a-zA-Z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^)]*\)|\w+)\s*=>/g)) defined.add(mm[1]);
// funções definidas em qualquer fragmento (inclusive UI inline)
for (const f of htmlFiles) { const t = load(f); for (const mm of t.matchAll(/function\s+([a-zA-Z_$][\w$]*)\s*\(/g)) defined.add(mm[1]); }
// globais do vendor
const vendor = load('21-vendor.html');
for (const mm of vendor.matchAll(/function\s+([a-zA-Z_$][\w$]*)\s*\(/g)) defined.add(mm[1]);

const missing = [];
for (const [name, locs] of [...calls.entries()].sort()) {
  if (!defined.has(name)) missing.push(`${name}  <- ${[...new Set(locs)].slice(0, 3).join(', ')}`);
}

// 2) getElementById no JS com id inexistente no HTML estático (noise esperado: ids dinâmicos)
const idsInHtml = new Set();
for (const mm of allUi.matchAll(/id="([^"]+)"/g)) idsInHtml.add(mm[1]);
for (const mm of allJs.matchAll(/id="([^"]+)"/g)) idsInHtml.add(mm[1]); // gerados no JS
const jsIds = new Map();
for (const f of htmlFiles) {
  if (!/-js\.html$/.test(f)) continue;
  const t = load(f);
  const lines = t.split('\n');
  lines.forEach((line, i) => {
    for (const mm of line.matchAll(/getElementById\('([^']+)'\)/g)) {
      const id = mm[1];
      if (!/^(dia|filf)/.test(id) === false) {}
      if (!jsIds.has(id)) jsIds.set(id, []);
      jsIds.get(id).push(`${f}:${i + 1}`);
    }
  });
}
const idMissing = [];
for (const [id, locs] of [...jsIds.entries()].sort()) {
  if (!idsInHtml.has(id)) idMissing.push(`${id}  <- ${[...new Set(locs)].slice(0, 2).join(', ')}`);
}

// 3) mutações de arrays DB.* sem fsPush logo depois (heurística por função)
const fsPushCount = (allJs.match(/fsPush\(/g) || []).length;
const agendarCount = (allJs.match(/agendarBackupLocal\(\)/g) || []).length;

// 4) onclick em templates JS usando variáveis sem escId (procura ${ dentro de onclick="...')
const rawTpl = [];
for (const f of htmlFiles) {
  const t = load(f);
  const lines = t.split('\n');
  lines.forEach((line, i) => {
    if (/onclick="[^"]*\$\{(?!\{)/.test(line) && /-js\.html$/.test(f)) {
      if (!/escId|esc\(/.test(line)) rawTpl.push(`${f}:${i + 1}: ${line.trim().slice(0, 120)}`);
    }
  });
}

console.log('=== 1) HANDLERS SEM FUNÇÃO DEFINIDA (' + missing.length + ') ===');
missing.forEach(x => console.log('  ' + x));
console.log('\n=== 2) getElementById SEM ID NO HTML (' + idMissing.length + ') ===');
idMissing.forEach(x => console.log('  ' + x));
console.log('\n=== 3) MUTAÇÕES ===');
console.log('  fsPush: ' + fsPushCount + ' chamadas | agendarBackupLocal: ' + agendarCount + ' chamadas');
console.log('\n=== 4) ONCLICK COM ${} SEM escId (' + rawTpl.length + ') ===');
rawTpl.forEach(x => console.log('  ' + x));
