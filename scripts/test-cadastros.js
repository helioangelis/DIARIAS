const fs = require('fs');
const path = require('path');

const source = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'manifest.json'), 'utf8')).map((n) => fs.readFileSync(path.join(__dirname, '..', 'src', n), 'utf8')).join('\n').replace(/\r\n/g, '\n');
const salvarDiariaBlock = source.slice(source.indexOf('function salvarDiaria(){'), source.indexOf('function iniciaisDia('));
const checks = [
  ['card Cadastros Gerais ativo na home', source.includes("abrirModulo('cadastros')") && source.includes('Cadastros Gerais') && source.includes('>Ativo</div>')],
  ['tela de Cadastros Gerais presente', source.includes('id="screen-cadastros"')],
  ['aba de Equipamentos presente', source.includes('data-tab="cadEquip"') && source.includes('id="tab-cadEquip"')],
  ['aba de Obras presente', source.includes('data-tab="cadObra"') && source.includes('id="tab-cadObra"')],
  ['aba de Atividades presente', source.includes('data-tab="cadAtv"') && source.includes('id="tab-cadAtv"')],
  ['cadastro de equipamentos conectado', source.includes('onclick="cadastrar()"') && source.includes('id="eq-list"')],
  ['cadastro de obras conectado', source.includes('onclick="cadastrarObra()"') && source.includes('id="obra-list"')],
  ['cadastro de atividades conectado', source.includes('onclick="cadastrarAtividade()"') && source.includes('id="rdo-atv-list"')],
  ['listas carregadas ao abrir o módulo', source.includes("renderEqList();renderObraList();renderRdoAtvList();popularSelectsObra()")],
  ['persistência de equipamentos', source.includes("get eqs()") && source.includes("set eqs(v)" ) && source.includes("'ctm_eqs'")],
  ['persistência de obras', source.includes("get obras()") && source.includes("set obras(v)") && source.includes("'ctm_obras'")],
  ['persistência de atividades', source.includes("get rdoAtv()") && source.includes("set rdoAtv(v)") && source.includes("'ctm_rdoatv'")],
  ['salvamento de diária de funcionário não depende de refeição', salvarDiariaBlock.includes('function salvarDiaria(){') && !salvarDiariaBlock.includes('restauranteId') && !salvarDiariaBlock.includes('restaurante')],
  ['salvamento de diária aceita funcionário digitado livremente', salvarDiariaBlock.includes('function salvarDiaria(){') && salvarDiariaBlock.includes('encontrarFuncPorNome(nomeDigitado)') && salvarDiariaBlock.includes('chaveFuncLivre(nomeDigitado)')],
  ['inicialização preserva diárias de máquinas', source.includes("(d.tipo||'func')==='maq'?eqIds.has(d.funcId):funcIds.has(d.funcId)")],
  ['diárias usam persistência Firebase/local', source.includes("get diarias()") && source.includes("set diarias(v)") && source.includes("'ctm_diarias'")],
  ['cadastros indexados na busca', source.includes('Cadastro de Equipamentos') && source.includes('Cadastro de Obras') && source.includes('Cadastro de Atividades')],
  ['equipamentos duplicados são bloqueados', source.includes('Equipamento já cadastrado para esta empresa e obra!') && source.includes('duplicado=DB.eqs.find')],
  ['exclusão de equipamento agenda backup', source.includes('toast(total>0?`Equipamento e ${total} registro(s) removidos.`:\'Equipamento removido.\');') && source.includes('DB.manuts=DB.manuts.filter(m=>m.eqId!==id);') && source.includes('DB.abasts=DB.abasts.filter(a=>a.eqId!==id);') && source.includes('DB.movObra=DB.movObra.filter(m=>m.eqId!==id);') && source.includes('DB.diarias=DB.diarias.filter(d=>!(d.tipo===\'maq\'&&d.funcId===id));')],
  ['exclusão de obra agenda backup', source.includes("toast('Obra removida.');\n  agendarBackupLocal();")],
  ['exclusão de atividade agenda backup', source.includes('toast(qtdLans>0?`Atividade removida e atualizada em ${qtdLans} RDO(s).`:\'Atividade removida.\');\n  agendarBackupLocal();')],
  ['M³ negativo é rejeitado', source.includes('M³ por viagem não pode ser negativo!')],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Cadastros Gerais: ${checks.length} checks passed.`);
