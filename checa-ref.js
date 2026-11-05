const fs = require('fs');
let t = fs.readFileSync('src/32-maquinas-js.html', 'utf8');
// como o lançamento salva ref/par/efe/tot
const re = /ref[\s\S]{0,120}/g;
const hits = [...t.matchAll(/(par|ref|ali|man):\s*[^,\n]{1,60}/g)].slice(0, 20);
hits.forEach(h => console.log('>>', h[0].replace(/\s+/g, ' ').slice(0, 110)));
