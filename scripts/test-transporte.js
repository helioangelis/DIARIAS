const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const start = source.indexOf('function validarPesosTransporte(');
if (start < 0) throw new Error('validarPesosTransporte não encontrada');
const bodyStart = source.indexOf('{', start);
let depth = 0;
let end = -1;
for (let i = bodyStart; i < source.length; i += 1) {
  if (source[i] === '{') depth += 1;
  if (source[i] === '}') {
    depth -= 1;
    if (depth === 0) { end = i + 1; break; }
  }
}
if (end < 0) throw new Error('função de validação incompleta');
const sandbox = {};
vm.runInNewContext(`${source.slice(start, end)}; this.validarPesosTransporte = validarPesosTransporte;`, sandbox);
const validar = sandbox.validarPesosTransporte;

const cases = [
  ['peso válido', 30, 25, true],
  ['pesos iguais', 25, 25, true],
  ['líquido maior que bruto', 20, 21, false],
  ['bruto zero', 0, 1, false],
  ['líquido zero', 20, 0, false],
  ['valor inválido', Number.NaN, 10, false],
];
for (const [name, pb, pl, expected] of cases) {
  const actual = validar(pb, pl);
  if (actual !== expected) throw new Error(`${name}: esperado ${expected}, obtido ${actual}`);
  console.log(`PASS ${name}`);
}
console.log(`Transporte: ${cases.length} checks passed.`);
