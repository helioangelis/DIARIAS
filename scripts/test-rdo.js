const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const checks = [
  ['máquinas filtradas pela obra selecionada', source.includes("DB.eqs.filter(e=>(e.obra||'')===obra)") && source.includes('Selecione a obra para ver suas máquinas')],
  ['observação de parada/manutenção por máquina', source.includes('rdo-maq-obs') && source.includes('maquinasObs') && source.includes('atualizarObsMaqRdo')],
  ['viagens atualizadas por atividade e data', source.includes('atualizarViagensAtividadeRdo') && source.includes('onchange="atualizarViagensAtividadeRdo()"')],
  ['campo de viagens somente leitura', source.includes('id="rdo-lan-qtd"') && source.includes('readonly')],
  ['material manual removido do lançamento', !source.includes('id="rdo-lan-atv-material"')],
  ['status estruturado das máquinas', source.includes('RDO_MAQ_STATUS') && source.includes('rdo-maq-status') && source.includes('maquinasStatus')],
  ['rascunho local do RDO', source.includes('RDO_DRAFT_KEY') && source.includes('restaurarRdoRascunho') && source.includes('salvarRdoRascunhoAgendado')],
  ['rascunho removido após salvar ou limpar', source.includes('localStorage.removeItem(RDO_DRAFT_KEY)')],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}

const start = source.indexOf('function calcularViagensAtividadeDia(');
const end = source.indexOf('\nfunction atualizarViagensAtividadeRdo', start);
if (start < 0 || end < 0) throw new Error('helper de viagens não encontrado');
const sandbox = {
  DB: {
    eqs: [{id:'eq1',obra:'Obra A'}],
    transpSimples: [
      {dt:'2026-09-28',atvId:'atv1',eqId:'eq1',qtd:3},
      {dt:'2026-09-27',atvId:'atv1',eqId:'eq1',qtd:9},
      {dt:'2026-09-28',atvId:'atv2',eqId:'eq1',qtd:4},
    ],
    transpLans: [
      {dt:'2026-09-28',atvId:'atv1',destino:'Obra A'},
      {dt:'2026-09-28',atvId:'atv1',destino:'Obra B'},
    ],
  },
};
vm.runInNewContext(`${source.slice(start, end)}; this.calcular = calcularViagensAtividadeDia;`, sandbox);
const casos = [
  ['soma viagens da atividade na data e obra', ['Obra A','atv1','2026-09-28'], 4],
  ['ignora data diferente', ['Obra A','atv1','2026-09-27'], 9],
  ['ignora atividade diferente', ['Obra A','atv2','2026-09-28'], 4],
  ['obra vazia não consulta', ['','atv1','2026-09-28'], 0],
];
for (const [name, args, expected] of casos) {
  const actual = sandbox.calcular(...args);
  if (actual !== expected) throw new Error(`${name}: esperado ${expected}, obtido ${actual}`);
  console.log(`PASS ${name}`);
}
console.log(`RDO: ${checks.length + casos.length} checks passed.`);
