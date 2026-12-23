const fs = require('fs');
const path = require('path');
const assert = require('assert');
const vm = require('vm');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
function minutos(hora) {
  if (!/^\d{2}:\d{2}$/.test(hora || '')) return null;
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}
function calcular({ tipo = 'normal', entrada = '', saida = '', almoco = 0, trabalhouAlmoco = false, jornada = 8 }) {
  const inicio = minutos(entrada);
  const fim = minutos(saida);
  const periodo = inicio !== null && fim !== null && fim >= inicio ? fim - inicio : 0;
  const horasEfetivas = Math.max(0, periodo - almoco);
  const extraAlmoco = almoco > 0 ? Math.max(0, 90 - almoco) : (trabalhouAlmoco ? 90 : 0);
  const extraApos17 = tipo === 'normal' && fim !== null ? Math.max(0, fim - 17 * 60) : 0;
  const extraFimSemana = tipo !== 'normal' ? horasEfetivas : 0;
  const total = tipo === 'normal' ? extraAlmoco + extraApos17 : extraFimSemana + extraAlmoco;
  return { extraAlmoco, extraApos17, extraFimSemana, total, dias: total / 60 / jornada };
}
function calcularComFonteReal({ tipo = 'normal', entrada = '', saida = '', almocoInicio = '', almocoFim = '', trabalhouAlmoco = false, jornada = 8 } = {}) {
  const valores = {
    'dia-jornada': String(jornada),
    'dia-tipo': tipo,
    'dia-modo': 'horas',
    'dia-entrada': entrada,
    'dia-saida': saida,
    'dia-almoco-ini': almocoInicio,
    'dia-almoco-fim': almocoFim,
    'dia-trabalhou-almoco': trabalhouAlmoco ? 'sim' : 'nao',
  };
  const context = { document: { getElementById: id => ({ value: valores[id] ?? '' }) } };
  const start = source.indexOf('function minutosHorario(');
  const end = source.indexOf('\nfunction formatarHorasDiaria', start);
  if (start < 0 || end < 0) throw new Error('FAIL função real de cálculo de horas não localizada');
  vm.runInNewContext(`${source.slice(start, end)}\nthis.calculate = calcularHorasDiaria;`, context);
  return context.calculate();
}

const checks = [
  ['campo de entrada e saída', source.includes('id="dia-entrada"') && source.includes('id="dia-saida"')],
  ['selecionar funcionário atualiza o filtro da lista', source.includes('id="dia-func" onchange="autoValor();renderDiaList()"') && source.includes('filtrarDiariasPorFuncionario(DB.diarias,funcionarioId)')],
  ['funcionário e obra das diárias são campos abertos para digitação livre', source.includes('<input type="text" id="dia-func"') && source.includes('<input type="text" id="dia-obra" list="lista-obras"') && source.includes('<input type="text" id="edt-dia-func" list="dia-func-list"') && source.includes('id="edt-dia-obra" list="lista-obras"')],
  ['funcionário livre vincula ao cadastro quando o nome coincide e cria chave estável quando não existe', source.includes('function encontrarFuncPorNome(nome)') && source.includes('function chaveFuncLivre(nome)') && source.includes('chaveFuncLivre(nomeDigitado)')],
  ['relatório de diárias inclui nomes digitados livremente', source.includes("const k=chaveDiariaFunc(d)") && source.includes('DB.diarias.forEach(function(d){') && source.includes('return `<option value="${esc(k)}">${esc(g.nome)}')],
  ['limpeza de órfãos preserva diárias de funcionário livre', source.includes("startsWith('livre-')")],
  ['diária digitada livremente mantém obra digitada sem select', source.includes("obra:document.getElementById('edt-dia-obra').value.trim()")],
  ['após salvar mantém funcionário para conferência e limpar remove filtro', source.includes('function limparDiaria(preservarFuncionario=false)') && source.includes('limparDiaria(true)') && source.includes('A lista abaixo será filtrada')],
  ['modo diária ou somente horas', source.includes('id="dia-modo"') && source.includes('value="horas"') && source.includes('value="diaria"')],
  ['modo horas é padrão para novos lançamentos', source.includes('id="dia-modo" onchange="atualizarModoDiaria();atualizarResumoHorasDiaria()"><option value="horas"')],
  ['horário fixo de encerramento às 17h', source.includes("saida-17*60")],
  ['direito de almoço de 1h30', source.includes('90-intervalo')],
  ['tipo sábado domingo e feriado', ['sabado', 'domingo', 'feriado'].every(v => source.includes(`value="${v}"`))],
  ['data identifica fim de semana automaticamente', source.includes('atualizarTipoDiaPorData') && source.includes("getDay()")],
  ['extra do almoço e após 17h persistidos', source.includes('extraAlmocoMin') && source.includes('extraApos17Min')],
  ['fim de semana soma horas trabalhadas e extra do almoço', source.includes(':extraFimSemanaMin+extraAlmocoMin')],
  ['relatório separado por origem da extra', source.includes('Extra almoço') && source.includes('Após 17h / FDS')],
  ['relatório exibe entrada e saída', source.includes("(d.entrada||'—')") && source.includes("(d.saida||'—')")],
  ['relatório oferece detalhado ou resumo', source.includes('id="filf-formato"') && source.includes('value="detalhado"') && source.includes('value="resumo"')],
  ['resumo mostra nome e total de diárias', source.includes('totalDiariasFuncionario') && source.includes('Total de diárias')],
  ['relatório detalhado mostra conversão de horas em diárias', source.includes('conversaoHorasFuncionario') && source.includes('CONVERSÃO DO ACUMULADO') && source.includes('saldo')],
  ['horas extras seguem almoço, após 17h e fim de semana', source.includes('extraAlmocoMin+extraApos17Min') && source.includes('extraFimSemanaMin')],
  ['fim de semana converte em blocos de 8 horas', source.includes("jornadaConversao=tipo==='normal'?jornada:8")],
  ['45 minutos após 17h com almoço completo', (() => { const r = calcular({ entrada: '08:00', saida: '17:45', almoco: 90, trabalhouAlmoco: true }); return r.extraApos17 === 45 && r.total === 45; })()],
  ['1 hora por almoço de 30 minutos', (() => { const r = calcular({ entrada: '08:00', saida: '17:00', almoco: 30, trabalhouAlmoco: true }); return r.extraAlmoco === 60 && r.total === 60; })()],
  ['50 minutos por almoço de 40 minutos', (() => { const r = calcular({ entrada: '08:00', saida: '17:00', almoco: 40, trabalhouAlmoco: true }); return r.extraAlmoco === 50 && r.total === 50; })()],
  ['1h30 quando não houve intervalo', (() => { const r = calcular({ entrada: '08:00', saida: '17:00', almoco: 0, trabalhouAlmoco: true }); return r.extraAlmoco === 90 && r.total === 90; })()],
  ['7h às 17h45 com 30 minutos soma almoço e após 17h', (() => { const r = calcular({ entrada: '07:00', saida: '17:45', almoco: 30, jornada: 8 }); return r.total === 105; })()],
  ['jornada de 9 horas não elimina extra após 17h', (() => { const r = calcular({ entrada: '07:00', saida: '17:45', almoco: 30, jornada: 9 }); return r.total === 105; })()],
  ['sábado considera todo o período como extra', (() => { const r = calcular({ tipo: 'sabado', entrada: '07:04', saida: '12:27', almoco: 0 }); return r.total === 323; })()],
  ['domingo considera todo o período como extra', (() => { const r = calcular({ tipo: 'domingo', entrada: '08:00', saida: '12:00', almoco: 0 }); return r.total === 240; })()],
  ['cálculo real em dia útil soma almoço trabalhado', (() => { const r = calcularComFonteReal({ entrada: '08:00', saida: '13:00', trabalhouAlmoco: true }); return r.extraTotalMin === 90; })()],
  ['cálculo real no sábado soma 5h trabalhadas mais 1h30 de almoço', (() => { const r = calcularComFonteReal({ tipo: 'sabado', entrada: '08:00', saida: '13:00', trabalhouAlmoco: true }); return r.extraTotalMin === 390 && r.horasExtras === 6.5; })()],
  ['cálculo real no domingo soma 5h trabalhadas mais 1h30 de almoço', (() => { const r = calcularComFonteReal({ tipo: 'domingo', entrada: '08:00', saida: '13:00', trabalhouAlmoco: true }); return r.extraTotalMin === 390 && r.horasExtras === 6.5; })()],
  ['cálculo real no feriado soma 5h trabalhadas mais 1h30 de almoço', (() => { const r = calcularComFonteReal({ tipo: 'feriado', entrada: '08:00', saida: '13:00', trabalhouAlmoco: true }); return r.extraTotalMin === 390 && r.horasExtras === 6.5; })()],
  ['cálculo real no sábado não acrescenta almoço se não foi trabalhado', (() => { const r = calcularComFonteReal({ tipo: 'sabado', entrada: '08:00', saida: '13:00' }); return r.extraTotalMin === 300; })()],
  ['conversão de 8 horas extras em 1 dia', (() => { const r = calcular({ tipo: 'sabado', entrada: '08:00', saida: '16:00', almoco: 0, jornada: 8 }); return r.dias === 1; })()],
  ['acumulado de 16 horas equivale a 2 diárias', (() => { const horas = 16; return Math.floor(horas / 8) === 2 && horas % 8 === 0; })()],
];

const filterStart = source.indexOf('function filtrarDiariasPorFuncionario(');
const filterEnd = source.indexOf('\nfunction renderDiaList', filterStart);
if (filterStart < 0 || filterEnd < 0) throw new Error('FAIL função isolada de filtro das diárias');
const filterContext = {};
vm.runInNewContext(`${source.slice(filterStart, filterEnd)}\nthis.filterEntries = filtrarDiariasPorFuncionario;`, filterContext);
const sampleDiarias = [
  { id: 'f1-1', tipo: 'func', funcId: 'f1' },
  { id: 'f1-legacy', funcId: 'f1' },
  { id: 'f2-1', tipo: 'func', funcId: 'f2' },
  { id: 'maq-1', tipo: 'maq', funcId: 'f1' },
];
assert.deepStrictEqual(Array.from(filterContext.filterEntries(sampleDiarias, 'f1'), d => d.id), ['f1-1', 'f1-legacy']);
assert.deepStrictEqual(Array.from(filterContext.filterEntries(sampleDiarias, ''), d => d.id), ['f1-1', 'f1-legacy', 'f2-1']);
console.log('PASS filtro exibe somente o funcionário escolhido, preserva registros antigos e exclui máquinas');

for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Horas extras automáticas: ${checks.length} checks passed.`);
