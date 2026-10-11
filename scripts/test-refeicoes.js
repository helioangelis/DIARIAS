const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.html'), 'utf8').replace(/\r\n/g, '\n');
const checks = [
  ['cadastro de restaurante permanece disponível', source.includes('id="rest-nome"') && source.includes('salvarRestaurante()')],
  ['cadastro é normalizado antes do uso', source.includes('function normalizarRestaurante(rest)') && source.includes('Array.isArray(rest)')],
  ['cadastro exige ao menos um preço base', source.includes('vref<=0&&vjanta<=0')],
  ['alteração do cadastro pede confirmação', source.includes('Atualizar o cadastro de') && source.includes('confirm(')],
  ['botão identifica salvar ou atualizar', source.includes('rest-btn-label') && source.includes('Atualizar Cadastro')],
  ['preço do lançamento vem do cadastro', source.includes('function precoRestaurante') && source.includes('vunit=precoRestaurante')],
  ['preço automático não é digitado livremente', source.includes('id="rlan-vunit"') && source.includes('readonly')],
  ['obra obrigatória no novo lançamento', source.includes('id="rlan-obra"') && source.includes("if(!obra){toast('Selecione a obra / local!'")],
  ['obra é preservada na edição', source.includes("setObraSelectValue('edt-reflan-obra'") && source.includes('vtotal,obra,obs')],
  ['obra é exibida na lista', source.includes("l.obra||'Sem obra/local'")],
  ['relatório filtra por obra', source.includes('id="rrel-obra"') && source.includes('obraFiltro')],
  ['relatório impresso inclui obra', source.includes('<th>Obra / Local</th>') && source.includes('colspan="4"')],
  ['exclusão agenda backup local', source.includes("toast('Lançamento excluído','err');\n  agendarBackupLocal();")],
  ['obras populam os campos de refeições', source.includes("'rlan-obra','edt-reflan-obra','rrel-obra'")],
  ['dados antigos sem obra continuam legíveis', source.includes("l.obra||'Sem obra/local'")],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Controle de Refeições: ${checks.length} checks passed.`);
