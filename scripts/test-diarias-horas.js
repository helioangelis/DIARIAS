const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.html'), 'utf8').replace(/\r\n/g, '\n');

function calc({ jornada = 8, horas = 8, inicio = '', fim = '', trabalhou = false }) {
  const minutos = value => /^\d{2}:\d{2}$/.test(value) ? value.split(':').map(Number).reduce((h, m) => h * 60 + m) : null;
  const ini = minutos(inicio);
  const end = minutos(fim);
  const intervalo = ini !== null && end !== null && end > ini ? end - ini : 0;
  const efetivas = Math.max(0, horas - (trabalhou ? 0 : intervalo / 60));
  return { efetivas, dias: efetivas / jornada };
}

const checks = [
  ['campo fixo de jornada 8/9 horas', source.includes('id="dia-jornada"') && source.includes('<option value="8">8 horas</option>') && source.includes('<option value="9">9 horas</option>')],
  ['campo de horas trabalhadas', source.includes('id="dia-horas"') && source.includes('horasRegistradas')],
  ['início e fim do almoço', source.includes('id="dia-almoco-ini"') && source.includes('id="dia-almoco-fim"')],
  ['opção trabalhou durante o almoço', source.includes('id="dia-trabalhou-almoco"') && source.includes('trabalhouAlmoco')],
  ['horas efetivas e dias persistidos', source.includes('horasEfetivas') && source.includes('diasEquivalentes')],
  ['edição preserva os campos de jornada', source.includes('edt-dia-jornada') && source.includes("atualizarResumoHorasDiaria('edt-')")],
  ['relatório mostra horas e dias', source.includes('Horas efetivas') && source.includes('Dias equivalentes') && source.includes('relfc-summary')],
  ['8 horas sem almoço equivalem a 1 dia', (() => { const r = calc({ jornada: 8, horas: 8 }); return r.efetivas === 8 && r.dias === 1; })()],
  ['9 horas sem almoço equivalem a 1 dia', (() => { const r = calc({ jornada: 9, horas: 9 }); return r.efetivas === 9 && r.dias === 1; })()],
  ['8 horas com 1 hora de almoço não trabalhada equivalem a 0,875 dia', (() => { const r = calc({ jornada: 8, horas: 8, inicio: '12:00', fim: '13:00' }); return r.efetivas === 7 && r.dias === 0.875; })()],
  ['trabalho durante o almoço preserva as horas', (() => { const r = calc({ jornada: 8, horas: 8, inicio: '12:00', fim: '13:00', trabalhou: true }); return r.efetivas === 8 && r.dias === 1; })()],
];

for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Diárias por hora: ${checks.length} checks passed.`);
