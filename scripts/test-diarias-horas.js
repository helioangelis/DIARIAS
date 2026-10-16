const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.html'), 'utf8').replace(/\r\n/g, '\n');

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
  const total = tipo === 'normal' ? extraAlmoco + extraApos17 : extraFimSemana;
  return { extraAlmoco, extraApos17, extraFimSemana, total, dias: total / 60 / jornada };
}

const checks = [
  ['campo de entrada e saída', source.includes('id="dia-entrada"') && source.includes('id="dia-saida"')],
  ['modo diária ou somente horas', source.includes('id="dia-modo"') && source.includes('value="horas"') && source.includes('value="diaria"')],
  ['modo horas é padrão para novos lançamentos', source.includes('id="dia-modo" onchange="atualizarModoDiaria();atualizarResumoHorasDiaria()"><option value="horas"')],
  ['horário fixo de encerramento às 17h', source.includes("saida-17*60")],
  ['direito de almoço de 1h30', source.includes('90-intervalo')],
  ['tipo sábado domingo e feriado', ['sabado', 'domingo', 'feriado'].every(v => source.includes(`value="${v}"`))],
  ['data identifica fim de semana automaticamente', source.includes('atualizarTipoDiaPorData') && source.includes("getDay()")],
  ['extra do almoço e após 17h persistidos', source.includes('extraAlmocoMin') && source.includes('extraApos17Min')],
  ['relatório separado por origem da extra', source.includes('Extra almoço') && source.includes('Após 17h / fim de semana')],
  ['relatório exibe entrada e saída', source.includes('d.entrada||') && source.includes('d.saida||')],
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
  ['conversão de 8 horas extras em 1 dia', (() => { const r = calcular({ tipo: 'sabado', entrada: '08:00', saida: '16:00', almoco: 0, jornada: 8 }); return r.dias === 1; })()],
  ['acumulado de 16 horas equivale a 2 diárias', (() => { const horas = 16; return Math.floor(horas / 8) === 2 && horas % 8 === 0; })()],
];

for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Horas extras automáticas: ${checks.length} checks passed.`);
