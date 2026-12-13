// Teste do validador de import (F1) — extrai as funções do fragmento e roda com stubs.
const fs = require('fs');
const src = fs.readFileSync('src/31-script-core.html', 'utf8');
// extrai de _BAK_ID_RE até o fim de _validarBackupConteudo
const ini = src.indexOf('const _BAK_ID_RE=');
const fim = src.indexOf('function importData()');
if (ini < 0 || fim < 0) { console.log('ERRO: trecho não encontrado'); process.exit(1); }
let codigo = src.slice(ini, fim);
// stubs de ambiente
global.toast = () => {};
const consts = codigo.match(/const _BAK_ID_RE=[^\n]*\nconst _BAK_ITENS=[^\n]*/)[0];
const _higienizar_fn = codigo.match(/function _higienizar[\s\S]*?\n}/)[0];
const _validar_fn = codigo.match(/function _validarBackupConteudo[\s\S]*?\n}/)[0];
eval(consts + '\n' + _higienizar_fn + '\n' + _validar_fn);

// backup sintético REALISTA (como o app exporta)
const backup = {
  versao: '1.8', app: 'Angelis-Gerenciamento-V1', exportadoEm: new Date().toISOString(),
  equipamentos: [{ id: 'abc123', mod: 'Caminhão Pipa', emp: 'Angelis', obra: 'Obra Centro' }],
  lancamentos: [{ id: 'lan1', eqId: 'abc123', dt: '2026-12-12', tot: '09h 00m', extra: '00h 00m', par: 1, ref: 1, abs: 0, frac: false, obs: '' }],
  funcionarios: [{ id: 'f1', nome: 'José da Silva', funcao: 'Pedreiro "A"', valor: 150, tipo: 'clt', situacao: 'ativo' }],
  diarias: [{ id: 'd1', tipo: 'func', funcId: 'f1', nome: 'José', valor: 150, dt: '2026-12-12', status: 'pendente', entrada: '07:00', saida: '17:30', extraAlmocoMin: 0, extraApos17Min: 30, horasExtras: 0.5 }],
  restaurante: null,
  restaurantes: [{ id: 'r1', nome: 'Restaurante Bom Preço', valor: 22 }],
  refLans: [{ id: 'rl1', dt: '2026-12-12', restauranteId: 'r1', qtd: 5, vunit: 22, vtotal: 110 }],
  rdoAtv: [{ id: 'a1', nome: 'Implantação', m3: 3 }],
  rdoLans: [{ id: 'rd1', obra: 'Obra Centro', dt: '2026-12-12', atividades: [{ atvId: 'a1', qtd: 4 }], efetivo: [{ funcao: 'Pedreiro', qtd: 3 }], maquinas: ['abc123'], desc: 'Serviço normal' }],
  obras: [{ id: 'o1', nome: 'Obra Centro' }],
  origens: [{ id: 'or1', nome: 'Pedreira' }],
  transpLans: [{ id: 't1', dt: '2026-12-12', destino: 'Obra Centro', eqId: 'abc123', material: 'Terra', pb: 25.3, pl: 24.1 }],
  manuts: [{ id: 'm1', eqId: 'abc123', dtIni: '2026-12-10', hIni: '08:00', status: 'fechada' }],
  movObra: [{ id: 'mv1', eqId: 'abc123', dt: '2026-12-11', hora: '07:00', tipo: 'chegada' }],
  transpSimples: [{ id: 'ts1', dt: '2026-12-12', eqId: 'abc123', material: 'Brita', atvId: 'a1', qtd: 3, m3PorViagem: 3, obra: 'Obra Centro' }],
  abasts: [{ id: 'ab1', eqId: 'abc123', data: '2026-12-12', litros: 80, tipo: 'diesel', obra: 'Obra Centro' }],
  matMov: [{ id: 'mm1', tipo: 'chegada', dt: '2026-12-12', hora: '09:00', obra: 'Obra Centro', material: 'Cimento', qtd: 10, un: 'sc' }]
};

const r = _validarBackupConteudo(backup);
if (!r) { console.log('FALHA CRÍTICA: validador recusou o backup inteiro'); process.exit(1); }
let total = 0, recusas = 0;
const esperado = { equipamentos: 1, lancamentos: 1, funcionarios: 1, diarias: 1, restaurantes: 1, refLans: 1, rdoAtv: 1, rdoLans: 1, obras: 1, origens: 1, transpLans: 1, manuts: 1, movObra: 1, transpSimples: 1, abasts: 1, matMov: 1 };
let ok = true;
for (const k of Object.keys(esperado)) {
  const n = Array.isArray(r[k]) ? r[k].length : -1;
  total += Math.max(0, n);
  if (n !== esperado[k]) { console.log(`FALHA: ${k} = ${n} (esperado ${esperado[k]})`); ok = false; }
}
if (typeof r.restaurante !== 'object' || r.restaurante !== null) { console.log('FALHA: restaurante alterado'); ok = false; }
// protótipos devem ser plain (Firestore rejeita null-proto)
const item = r.equipamentos[0];
if (Object.getPrototypeOf(item) !== Object.prototype) { console.log('FALHA: item com prototype não-plain'); ok = false; }
// payload hostil deve ser neutralizado
const hostil = { equipamentos: [{ id: 'ok1', nome: 'x'.repeat(5000) }, { id: 'BAD ID!', nome: 'y' }, { __proto__: { veneno: 1 }, id: 'ok2', nome: 'z' }], lancamentos: [] };
const r2 = _validarBackupConteudo(hostil);
// esperado: item com nome 5000 e id inválido recusados; ok2 entra SANITIZADO (sem __proto__)
const hostilOk = r2 && r2.equipamentos.length === 1 && r2.equipamentos[0].id === 'ok2'
  && r2.equipamentos[0].nome === 'z' && !('veneno' in r2.equipamentos[0])
  && Object.getPrototypeOf(r2.equipamentos[0]) === Object.prototype;
if (!hostilOk) { console.log('FALHA: payload hostil passou algo: ' + JSON.stringify(r2 && r2.equipamentos)); ok = false; }
console.log(ok ? `VALIDADOR OK — ${total} itens aceitos, hostil neutralizado` : 'VALIDADOR COM FALHAS');
process.exit(ok ? 0 : 1);
