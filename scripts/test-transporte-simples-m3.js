const fs = require('fs');
const path = require('path');
const vm = require('vm');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const lancamentoInicio = source.indexOf('<div id="tab-transpLancamento"');
const lancamentoFim = source.indexOf('<!-- MODO SIMPLES:', lancamentoInicio);
const cabecalhoLancamento = lancamentoInicio >= 0 && lancamentoFim > lancamentoInicio ? source.slice(lancamentoInicio, lancamentoFim) : '';

const start = source.indexOf('function _transpSimplesM3Informado(');
const end = source.indexOf('function renderTranspSimplesRel(', start);
if (start < 0 || end < 0) throw new Error('funções de resumo do transporte simples não encontradas');

const sandbox = {
  esc: (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
  fmtDate: (value) => value ? value.split('-').reverse().join('/') : '—',
};
vm.runInNewContext(`${source.slice(start, end)}; this.informado = _transpSimplesM3Informado; this.resumos = _transpSimplesResumos; this.tabela = _transpSimplesTabelaHTML; this.tabelaDia = _transpSimplesTabelaDiaHTML;`, sandbox);

const lans = [
  {dt:'2026-10-20',eqId:'e1',eqMod:'Basculante 1',material:'Terra',atvNome:'Escavação',qtd:3,m3PorViagem:5.5},
  {dt:'2026-10-20',eqId:'e1',eqMod:'Basculante 1',material:'Terra',atvNome:'Escavação',qtd:2},
  {dt:'2026-10-21',eqId:'e2',eqMod:'Basculante 2',material:'Brita',atvNome:'',qtd:4,m3PorViagem:2.25},
  {dt:'2026-10-21',eqId:'e3',eqMod:'Basculante 3',material:'Argila',atvNome:'Aterro',qtd:1},
];
const resumo = sandbox.resumos(lans);
const tabelaMaterial = sandbox.tabela(resumo.porMaterial, resumo.porMaterialM3, resumo.temM3);
const tabelaAtividade = sandbox.tabela(resumo.porAtv, resumo.porAtvM3, resumo.temM3);
const tabelaDia = sandbox.tabelaDia(resumo.porDia, resumo.porDiaM3, resumo.temM3);
const printStart = source.indexOf('function printRelatorioTranspSimples(){');
const printEnd = source.indexOf('/* ══ TRANSPORTE – ORIGENS', printStart);
if (printStart < 0 || printEnd < 0) throw new Error('função de impressão do transporte simples não encontrada');
let relatorioImpresso = '';
Object.assign(sandbox, {
  DB: {eqs:[],rdoAtv:[]},
  document: {getElementById:() => ({value:'',checked:true}),querySelector:() => null},
  EMP_NOME:() => 'Angelis Gerenciamento de Obras',
  EMP_FOOTER:() => 'Angelis Gerenciamento de Obras · Uberlândia, MG',
  EMP_CIDADE:() => 'Uberlândia, MG',
  logoEmpresaHTML:() => '<span class="logo-mono">AG</span>',
  relKitCSS:() => '<style>mock-kit</style>',
  transpSimplesFiltrarLans:() => lans,
  toast:() => {},
  abrirRelatorio:(html) => { relatorioImpresso = html; },
});
vm.runInNewContext(`${source.slice(printStart, printEnd)}; this.imprimir = printRelatorioTranspSimples;`, sandbox);
sandbox.imprimir();
const checks = [
  ['impresso do transporte simples traz o nome da empresa', relatorioImpresso.includes('Angelis Gerenciamento de Obras') && relatorioImpresso.includes('Uberlândia, MG')],
  ['impresso do transporte simples não tem nome fixo duplicado', !relatorioImpresso.includes('<span>Angelis Gerenciamento de Obras · Uberlândia, MG</span><span>')],
  ['m³ informado é reconhecido', sandbox.informado(lans[0]) === true],
  ['registro legado sem volume continua válido', sandbox.informado(lans[1]) === false],
  ['m³ igual a zero é um valor informado', sandbox.informado({m3PorViagem:0}) === true],
  ['soma global calcula viagens × m³ por viagem', resumo.totalM3 === 25.5],
  ['resumo sinaliza presença de volume', resumo.temM3 === true],
  ['viagens continuam somadas por material', resumo.porMaterial.Terra === 5 && resumo.porMaterial.Brita === 4],
  ['volume por material ignora registros sem m³', resumo.porMaterialM3.Terra === 16.5 && resumo.porMaterialM3.Brita === 9],
  ['volume por atividade agrega corretamente', resumo.porAtvM3.Escavação === 16.5 && resumo.porAtvM3['Sem atividade'] === 9],
  ['volume por caminhão agrega corretamente', resumo.porEqM3['Basculante 1'] === 16.5 && resumo.porEqM3['Basculante 2'] === 9],
  ['volume por dia agrega corretamente', resumo.porDiaM3['2026-10-20'] === 16.5 && resumo.porDiaM3['2026-10-21'] === 9],
  ['tabela por material inclui m³ formatado e total', tabelaMaterial.includes('16,50 m³') && tabelaMaterial.includes('25,50 m³')],
  ['grupos sem volume exibem traço', tabelaAtividade.includes('>—</td>')],
  ['tabela por dia mantém data legível e m³', tabelaDia.includes('20/10/2026') && tabelaDia.includes('16,50 m³')],
  ['sem volume informado não exibe coluna de m³', !sandbox.tabela(sandbox.resumos([{material:'Terra',qtd:2}]).porMaterial, {}, false).includes('<th')],
  ['campo de m³ está no formulário simples', source.includes('id="transps-m3"')],
  ['relatório em tela exibe o total geral', source.includes('id="transprels-m3"') && source.includes('fmtM3Transp(totalM3)')],
  ['m³ é salvo e carregado ao editar', source.includes('qtd,m3PorViagem,obs') && source.includes("value=t.m3PorViagem??''")],
  ['lista exibe o volume total do lançamento', source.includes('fmtM3Transp(Number(t.m3PorViagem)*Number(t.qtd||0))')],
  ['impressão detalha m³ por viagem e volume total', source.includes("<th>M³/viagem</th><th>Volume total</th>")],
  ['impressão agrega m³ por material, atividade, caminhão e dia', source.includes('tblResumo(porMaterial,porMaterialM3)') && source.includes('tblResumo(porAtv,porAtvM3)') && source.includes('tblResumo(porEq,porEqM3)') && source.includes('tblResumoDia(porDia,porDiaM3)')],
  ['HTML impresso mostra totais calculados e detalhe por viagem', relatorioImpresso.includes('25,50 m³') && relatorioImpresso.includes('16,50 m³') && relatorioImpresso.includes('5,50 m³')],
  ['HTML impresso mantém traços para registros legados sem volume', relatorioImpresso.includes('<td class="num">—</td><td class="num">—</td>')],
  ['modo Simples abre visível e selecionado por padrão', cabecalhoLancamento.includes('class="seg-btn active" data-v="simples"') && source.includes('<div id="transp-modo-simples">') && source.includes('<div id="transp-modo-avancado" style="display:none">') && !cabecalhoLancamento.includes('class="seg-btn active" data-v="avancado"')],
  ['modo Avançado continua acessível pelo seletor', cabecalhoLancamento.includes("onclick=\"transpSetModoLan('avancado')\"")],
];

for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Transporte simples — m³: ${checks.length} checks passed.`);
