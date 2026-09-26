/* ══ DESTACAR CAMPOS OBRIGATÓRIOS ══════════════════════════ */
function destacarCamposObrigatorios(){
  document.querySelectorAll('.fg > label').forEach(lb=>{
    if(lb.textContent.includes('*')){
      lb.classList.add('req');
      const fg=lb.closest('.fg');
      const field=fg?.querySelector('input:not([type=checkbox]),select');
      if(field)field.classList.add('req-field');
    }
  });
}

/* ══ INIT ═════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',()=>{
  // Migração: na primeira execução após esta atualização, cria o cadastro
  // de Obras a partir dos nomes já digitados em equipamentos, diárias e RDO.
  if(localStorage.getItem('ctm_obras')===null){
    const nomes=new Set();
    DB.eqs.forEach(e=>{if(e.obra)nomes.add(e.obra.trim());});
    DB.diarias.forEach(d=>{if(d.obra)nomes.add(d.obra.trim());});
    DB.rdoLans.forEach(l=>{if(l.obra)nomes.add(l.obra.trim());});
    DB.obras=[...nomes].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR')).map(nome=>({id:uid(),nome}));
  }

  // Limpa lançamentos órfãos (de equipamentos já excluídos anteriormente)
  const eqIds=new Set(DB.eqs.map(e=>e.id));
  const lansAtuais=DB.lans;
  const lansLimpos=lansAtuais.filter(l=>eqIds.has(l.eqId));
  if(lansLimpos.length!==lansAtuais.length)DB.lans=lansLimpos;

  // Limpa diárias órfãs (de funcionários já excluídos anteriormente)
  const funcIds=new Set(DB.func.map(f=>f.id));
  const diasAtuais=DB.diarias;
  const diasLimpas=diasAtuais.filter(d=>funcIds.has(d.funcId));
  if(diasLimpas.length!==diasAtuais.length)DB.diarias=diasLimpas;

  document.getElementById('lan-dt').value=todayISO();
  // inicializar campos do módulo refeição
  const rlanDt=document.getElementById('rlan-dt');
  if(rlanDt)rlanDt.value=todayISO();
  const mesAtual=todayISO().slice(0,7);
  const rlanMes=document.getElementById('rlan-filtro-mes');
  if(rlanMes)rlanMes.value=mesAtual;
  // relatório: período padrão = mês atual (dia 1 até hoje)
  const rrelDtIni=document.getElementById('rrel-dt-ini');
  const rrelDtFim=document.getElementById('rrel-dt-fim');
  if(rrelDtIni)rrelDtIni.value=mesAtual+'-01';
  if(rrelDtFim)rrelDtFim.value=todayISO();
  // inicializar campo de data do RDO
  const rdoLanDt=document.getElementById('rdo-lan-dt');
  if(rdoLanDt)rdoLanDt.value=todayISO();
  // inicializar campo de data do Transporte
  const transpDt=document.getElementById('transp-dt');
  if(transpDt)transpDt.value=todayISO();
  renderEqList();
  renderFuncList();
  renderObraList();
  renderRdoAtvList();
  popularSelectsObra();
  renderColSelector();
  updateDBStatus();
  destacarCamposObrigatorios();
  configurarAbasA11y();
  const ne=DB.eqs.length,nl=DB.lans.length,nf=DB.func.length,nd=DB.diarias.length,nrl=DB.rdoLans.length,nr=DB.refLans.length,nra=DB.rdoAtv.length,no=DB.obras.length,nori=DB.origens.length,ntr=DB.transpLans.length,nma=DB.manuts.length,nmo=DB.movObra.length,nts=DB.transpSimples.length,nab=DB.abasts.length,nmm=DB.matMov.length,temRest=!!DB.restaurante;
  setTimeout(()=>{
    if(ne===0&&nl===0&&nf===0&&nd===0&&nr===0&&nrl===0&&nra===0&&no===0&&nori===0&&ntr===0&&nma===0&&nmo===0&&nts===0&&nab===0&&nmm===0&&!temRest){
      toast('⚠ Banco vazio — buscando dados na nuvem (Firebase)...','ok');
    } else {
      toast(`✓ ${nl} lanç. · ${ne} equip. · ${nf} func. · ${nd} diárias · ${nrl} viagens · ${ntr} transp. carregados`,'ok');
    }
  },700);
});
