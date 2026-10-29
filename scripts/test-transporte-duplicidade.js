const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const start = source.indexOf('function localizarTicketDuplicado(');
if (start < 0) throw new Error('localizarTicketDuplicado não encontrada');
const end = source.indexOf('\n}\n\n/* ══ TRANSPORTE – SALVAR TICKET', start) + 2;
if (end < 2) throw new Error('função de duplicidade incompleta');
const sandbox = { DB: { transpLans: [
  { id: 'a', ticket: '00123', dt: '2026-09-26' },
  { id: 'b', ticket: 'T-9', dt: '2026-09-25' },
] } };
vm.runInNewContext(`${source.slice(start, end)}; this.localizarTicketDuplicado = localizarTicketDuplicado;`, sandbox);
const localizar = sandbox.localizarTicketDuplicado;

const cases = [
  ['mesmo ticket e mesma data', ['00123', '2026-09-26', ''], 'a'],
  ['espaços e maiúsculas são normalizados', [' t-9 ', '2026-09-25', ''], 'b'],
  ['mesmo registro em edição não duplica', ['00123', '2026-09-26', 'a'], null],
  ['mesmo ticket em outra data é permitido', ['00123', '2026-09-25', ''], null],
  ['ticket inexistente é permitido', ['888', '2026-09-26', ''], null],
];
for (const [name, args, expectedId] of cases) {
  const result = localizar(...args);
  const actualId = result?.id || null;
  if (actualId !== expectedId) throw new Error(`${name}: esperado ${expectedId}, obtido ${actualId}`);
  console.log(`PASS ${name}`);
}
console.log(`Duplicidade de tickets: ${cases.length} checks passed.`);
