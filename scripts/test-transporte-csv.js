const fs = require('fs');
const path = require('path');
const vm = require('vm');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const start = source.indexOf('function csvCampoTransporte(');
const end = source.indexOf('\n\nfunction exportarTransporteFiltrado', start);
if (start < 0 || end < 0) throw new Error('funções CSV não encontradas');
const sandbox = {
  fmtTon: (v) => (+v || 0).toFixed(3).replace('.', ','),
};
vm.runInNewContext(`${source.slice(start, end)}; this.csvCampo = csvCampoTransporte; this.montar = montarCsvTransporte;`, sandbox);

const csv = sandbox.montar([{dt:'2026-09-26',ticket:'123',origemNome:'Pedreira',destino:'Obra A',eqMod:'CAM-01',material:'Brita "1"',pb:20,pl:18.5,obs:'Carga; conferida'}]);
const lines = csv.split('\r\n');
if (!csv.startsWith('\uFEFF')) throw new Error('CSV sem BOM UTF-8');
if (lines.length !== 2) throw new Error(`linhas esperadas 2, obtidas ${lines.length}`);
if (!lines[0].includes('Peso líquido (t)')) throw new Error('cabeçalho incompleto');
if (!lines[1].includes('"Brita ""1"""')) throw new Error('aspas não escapadas corretamente');
if (!lines[1].includes('"1,500"')) throw new Error('tara não calculada');
if (!lines[1].includes('"Carga; conferida"')) throw new Error('observação não preservada');
console.log('PASS CSV UTF-8 com cabeçalho e dados');
console.log('PASS escaping de aspas e separador');
console.log('PASS tara calculada');
console.log('Transporte CSV: 3 checks passed.');
