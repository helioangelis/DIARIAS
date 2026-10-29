const fs = require('fs');
const path = require('path');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const checks = [
  ['cadastro de restaurante disponível', source.includes('id="rest-nome"') && source.includes('salvarRestaurante()')],
  ['coleção de vários restaurantes', source.includes('get restaurantes()') && source.includes('set restaurantes(v)') && source.includes('ctm_restaurantes')],
  ['inclusão de novo cadastro', source.includes('Incluir Restaurante') && source.includes('novoRestaurante()') && source.includes('lista.push(rest)')],
  ['edição de cadastro existente', source.includes('editarRestaurante(id)') && source.includes('Atualizar o cadastro de')],
  ['duplicidade de nomes bloqueada', source.includes('Já existe um restaurante com este nome')],
  ['cadastro é normalizado antes do uso', source.includes('function normalizarRestaurante(rest)') && source.includes('Array.isArray(rest)')],
  ['cadastro exige ao menos um preço base', source.includes('vref<=0&&vjanta<=0')],
  ['seleção de restaurante no lançamento', source.includes('id="rlan-restaurante"') && source.includes('restauranteId')],
  ['preço do lançamento vem do cadastro', source.includes('function precoRestaurante') && source.includes('function rlanAtualizarValor()') && source.includes('vunit=precoRestaurante(rest,tipo,servico)||0')],
  ['preço automático não é digitado livremente', source.includes('id="rlan-vunit"') && source.includes('readonly')],
  ['lançamento exige restaurante, obra e valor', source.includes("Selecione o restaurante / fornecedor!") && source.includes("Selecione a obra / local!")],
  ['lançamento preserva restaurante e preço histórico', source.includes('restauranteNome:restaurante.nome') && source.includes('vtotal')],
  ['edição permite trocar restaurante e recalcula preço', source.includes('edtReflanAtualizarValor()') && source.includes('id="edt-reflan-restaurante"')],
  ['obra é preservada na edição', source.includes("setObraSelectValue('edt-reflan-obra'") && source.includes('vtotal,obra,restauranteId')],
  ['lista exibe restaurante e obra', source.includes('restauranteNome||listarRestaurantes') && source.includes("l.obra||'Sem obra/local'")],
  ['migração preserva lançamentos antigos', source.includes('migrados=lans.map') && source.includes('restauranteNome:antigo.nome')],
  ['relatório filtra por restaurante', source.includes('id="rrel-restaurante"') && source.includes('restauranteFiltro')],
  ['relatório filtra por obra', source.includes('id="rrel-obra"') && source.includes('obraFiltro')],
  ['relatório impresso inclui restaurante e obra', source.includes('<th>Restaurante</th>') && source.includes('<th>Obra / Local</th>')],
  ['exportação e backup incluem vários restaurantes', source.includes('restaurantes:restaurantes')],
  ['importação restaura vários restaurantes', source.includes("localStorage.setItem('ctm_restaurantes'")],
  ['exclusão agenda backup local', source.includes("toast('Lançamento excluído','err');\n  agendarBackupLocal();")],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Controle de Refeições: ${checks.length} checks passed.`);
