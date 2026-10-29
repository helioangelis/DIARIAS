const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
function extract(name, nextMarker) {
  const start = source.indexOf(`function ${name}(`);
  if (start < 0) throw new Error(`${name} não encontrada`);
  const end = source.indexOf(nextMarker, start);
  if (end < 0) throw new Error(`${name} sem limite`);
  return source.slice(start, end);
}
const code = `${extract('resumoTicketsTransporte', '\n\nfunction renderResumoTicketsTransporte')}\n${extract('intervaloDatasTransporteValido', '\n\n/* ══ TRANSPORTE – LISTA')}; this.resumo = resumoTicketsTransporte; this.intervalo = intervaloDatasTransporteValido;`;
const sandbox = {};
vm.runInNewContext(code, sandbox);

const lans = [
  {id:'1',eqId:'e1',pb:20,pl:15},
  {id:'2',eqId:'e1',pb:10,pl:8.5},
  {id:'3',eqId:'e2',pb:5,pl:5},
  {id:'4',eqId:'',pb:0,pl:0},
];
const resumo = sandbox.resumo(lans);
const expected = {tickets:4,pesoBruto:35,pesoLiquido:28.5,tara:6.5,caminhoes:2};
for (const key of Object.keys(expected)) {
  if (resumo[key] !== expected[key]) throw new Error(`${key}: esperado ${expected[key]}, obtido ${resumo[key]}`);
  console.log(`PASS resumo ${key}`);
}
const dates = [
  ['sem limites','', '', true],
  ['início antes do fim','2026-09-01','2026-09-30',true],
  ['mesma data','2026-09-30','2026-09-30',true],
  ['início depois do fim','2026-10-01','2026-09-30',false],
];
for (const [name, ini, fim, expectedValue] of dates) {
  const actual = sandbox.intervalo(ini, fim);
  if (actual !== expectedValue) throw new Error(`${name}: esperado ${expectedValue}, obtido ${actual}`);
  console.log(`PASS ${name}`);
}
console.log(`Resumo de Transporte: ${Object.keys(expected).length + dates.length} checks passed.`);
