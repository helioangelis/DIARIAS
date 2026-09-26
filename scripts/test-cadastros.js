const fs = require('fs');
const path = require('path');

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.html'), 'utf8');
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
  ['cadastros indexados na busca', source.includes('Cadastro de Equipamentos') && source.includes('Cadastro de Obras') && source.includes('Cadastro de Atividades')],
];
for (const [name, ok] of checks) {
  if (!ok) throw new Error(`FAIL ${name}`);
  console.log(`PASS ${name}`);
}
console.log(`Cadastros Gerais: ${checks.length} checks passed.`);
