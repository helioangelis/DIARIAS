/* ══ CADASTRO ═════════════════════════════════════════════ */
function cadastrar(){
  const mod=document.getElementById('eq-mod').value.trim();
  const emp=document.getElementById('eq-emp').value.trim()||'CTM – Construtora Triângulo Mineiro';
  const obra=document.getElementById('eq-obra').value.trim();
  if(!mod){toast('Informe o modelo do equipamento!','err');return;}
  DB.eqs=[...DB.eqs,{id:uid(),mod,emp,obra}];
  document.getElementById('eq-mod').value='';document.getElementById('eq-emp').value='';document.getElementById('eq-obra').value='';
  renderEqList();toast('Equipamento cadastrado!');
  autoSyncGitHub();
}
function deletarEq(id){
  const eq=DB.eqs.find(e=>e.id===id);
  const qtdLans=DB.lans.filter(l=>l.eqId===id).length;
  const msg=qtdLans>0
    ?`Remover este equipamento?\n\nIsso também excluirá ${qtdLans} lançamento(s)/movimentação(ões) registrados para "${eq?.mod||''}".\n\nEsta ação não pode ser desfeita.`
    :'Remover este equipamento?';
  if(!confirm(msg))return;
  DB.eqs=DB.eqs.filter(e=>e.id!==id);
  DB.lans=DB.lans.filter(l=>l.eqId!==id);
  renderEqList();
  toast(qtdLans>0?`Equipamento e ${qtdLans} lançamento(s) removidos.`:'Equipamento removido.');
}
function abrirEditEq(id){
  const e=DB.eqs.find(x=>x.id===id);if(!e)return;
  document.getElementById('edt-eq-id').value=e.id;
  document.getElementById('edt-eq-mod').value=e.mod||'';
  document.getElementById('edt-eq-emp').value=e.emp||'';
  setObraSelectValue('edt-eq-obra',e.obra||'');
  abrirModalA11y('modal-eq');
}
function fecharModalEq(){fecharModalA11y('modal-eq');}
function salvarEdicaoEq(){
  const id=document.getElementById('edt-eq-id').value;
  const mod=document.getElementById('edt-eq-mod').value.trim();
  const emp=document.getElementById('edt-eq-emp').value.trim()||'CTM – Construtora Triângulo Mineiro';
  const obra=document.getElementById('edt-eq-obra').value.trim();
  if(!mod){toast('Informe o modelo do equipamento!','err');return;}
  DB.eqs=DB.eqs.map(e=>e.id===id?{...e,mod,emp,obra}:e);
  fecharModalEq();renderEqList();toast('Equipamento atualizado!');
  autoSyncGitHub();
}
function renderEqList(){
  const eqs=DB.eqs;updateDBStatus();
  const el=document.getElementById('eq-list');
  if(!eqs.length){el.innerHTML='<div class="empty"><div class="ei">🔧</div><p>Nenhum equipamento cadastrado</p></div>';return;}
  el.innerHTML='<div class="eqlist">'+eqs.map(e=>`
    <div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">⚙️ ${esc(e.mod)}</div>
        <div class="eqsub">🏢 ${esc(e.emp)}</div>
        ${e.obra?`<div class="eqobra">🏗 ${esc(e.obra)}</div>`:''}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="tag">Ativo</span>
        <button class="btn btn-edit btn-sm" onclick="abrirEditEq('${e.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="deletarEq('${e.id}')">✕</button>
      </div>
    </div>`).join('')+'</div>';
}

/* ══ AUTO-OBRA ════════════════════════════════════════════ */
function autoObra(){
  const eqId=document.getElementById('lan-eq').value;
  document.getElementById('lan-obra').value=DB.eqs.find(e=>e.id===eqId)?.obra||'';
  renderLanList();
}

/* ══ CADASTRO DE OBRAS ════════════════════════════════════ */
function cadastrarObra(){
  const nome=document.getElementById('obra-nome').value.trim();
  if(!nome){toast('Informe o nome da obra!','err');return;}
  const duplicado=DB.obras.find(o=>o.nome.toLowerCase()===nome.toLowerCase());
  if(duplicado){toast('Obra já cadastrada!','err');return;}
  DB.obras=[...DB.obras,{id:uid(),nome}];
  document.getElementById('obra-nome').value='';
  renderObraList();popularSelectsObra();
  toast('Obra cadastrada!');
  autoSyncGitHub();
}
function contarUsosObra(nome){
  const neq=DB.eqs.filter(e=>e.obra===nome).length;
  const ndi=DB.diarias.filter(d=>d.obra===nome).length;
  const nrd=DB.rdoLans.filter(l=>l.obra===nome).length;
  return neq+ndi+nrd;
}
function deletarObra(id){
  const o=DB.obras.find(x=>x.id===id);if(!o)return;
  const qtd=contarUsosObra(o.nome);
  const msg=qtd>0
    ?`Remover a obra "${o.nome}"?\n\nEla está sendo usada em ${qtd} registro(s) (equipamentos, diárias ou RDO). Os registros existentes NÃO serão apagados, mas a obra sairá da lista de seleção.\n\nEsta ação não pode ser desfeita.`
    :`Remover a obra "${o.nome}"?`;
  if(!confirm(msg))return;
  DB.obras=DB.obras.filter(x=>x.id!==id);
  renderObraList();popularSelectsObra();
  toast('Obra removida.');
}
function renderObraList(){
  const obras=DB.obras;updateDBStatus();
  const el=document.getElementById('obra-list');if(!el)return;
  if(!obras.length){el.innerHTML='<div class="empty"><div class="ei">🏗</div><p>Nenhuma obra cadastrada</p></div>';return;}
  el.innerHTML='<div class="eqlist">'+[...obras].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR')).map(o=>{
    const qtd=contarUsosObra(o.nome);
    return`<div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">🏗 ${esc(o.nome)}</div>
        <div class="eqsub">${qtd} registro(s) usando esta obra</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="tag">Ativa</span>
        <button class="btn btn-edit btn-sm" onclick="abrirEditObra('${o.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="deletarObra('${o.id}')">✕</button>
      </div>
    </div>`;
  }).join('')+'</div>';
}
function abrirEditObra(id){
  const o=DB.obras.find(x=>x.id===id);if(!o)return;
  document.getElementById('edt-obra-id').value=o.id;
  document.getElementById('edt-obra-nome').value=o.nome||'';
  abrirModalA11y('modal-obra');
}
function fecharModalObra(){fecharModalA11y('modal-obra');}
function salvarEdicaoObra(){
  const id=document.getElementById('edt-obra-id').value;
  const nome=document.getElementById('edt-obra-nome').value.trim();
  if(!nome){toast('Informe o nome da obra!','err');return;}
  const obraAtual=DB.obras.find(o=>o.id===id);
  const nomeAntigo=obraAtual?.nome;
  const duplicado=DB.obras.find(o=>o.id!==id&&o.nome.toLowerCase()===nome.toLowerCase());
  if(duplicado){toast('Já existe uma obra com esse nome!','err');return;}
  // Atualiza o nome em todos os registros que referenciam esta obra
  DB.obras=DB.obras.map(o=>o.id===id?{...o,nome}:o);
  if(nomeAntigo&&nomeAntigo!==nome){
    DB.eqs=DB.eqs.map(e=>e.obra===nomeAntigo?{...e,obra:nome}:e);
    DB.diarias=DB.diarias.map(d=>d.obra===nomeAntigo?{...d,obra:nome}:d);
    DB.rdoLans=DB.rdoLans.map(l=>l.obra===nomeAntigo?{...l,obra:nome}:l);
    DB.lans=DB.lans.map(l=>l.obra===nomeAntigo?{...l,obra:nome}:l);
  }
  fecharModalObra();renderObraList();popularSelectsObra();toast('Obra atualizada!');
  autoSyncGitHub();
}

/* Preenche todos os <select> de obra do app com o cadastro central,
   preservando o valor atualmente selecionado em cada um. */
function popularSelectsObra(){
  const obras=[...DB.obras].sort((a,b)=>a.nome.localeCompare(b.nome,'pt-BR'));
  ['eq-obra','edt-eq-obra','dia-obra','edt-dia-obra','rdo-lan-obra','transp-destino','trel-destino','matmov-obra','matmov-fil-obra'].forEach(id=>{
    const sel=document.getElementById(id);if(!sel)return;
    const cur=sel.value;
    let opts=obras.map(o=>`<option value="${esc(o.nome)}">${esc(o.nome)}</option>`).join('');
    if(cur&&!obras.some(o=>o.nome===cur))opts+=`<option value="${esc(cur)}">${esc(cur)} (não cadastrada)</option>`;
    const placeholder=(id.startsWith('trel')||id==='matmov-fil-obra')?'Todas as obras':'— Selecione a obra —';
    sel.innerHTML=`<option value="">${placeholder}</option>`+opts;
    sel.value=cur||'';
  });
}
/* Define o valor de um <select> de obra, criando uma opção temporária
   se o valor não estiver no cadastro central (ex: dado antigo/editado). */
function setObraSelectValue(selId,value){
  popularSelectsObra();
  const sel=document.getElementById(selId);if(!sel)return;
  if(value&&![...sel.options].some(o=>o.value===value)){
    const opt=document.createElement('option');
    opt.value=value;opt.textContent=value+' (não cadastrada)';
    sel.appendChild(opt);
  }
  sel.value=value||'';
}

/* ══ MODO FRACIONADO ══════════════════════════════════════ */
function setModo(modo){
  document.getElementById('lan-modo-horas').value=modo;
  document.getElementById('horario-normal').style.display=modo==='normal'?'block':'none';
  document.getElementById('horario-frac').style.display=modo==='frac'?'block':'none';
  document.getElementById('horario-horim').style.display=modo==='horim'?'block':'none';
  document.getElementById('btn-normal').className='mode-btn'+(modo==='normal'?' active':'');
  document.getElementById('btn-frac').className='mode-btn'+(modo==='frac'?' active':'');
  document.getElementById('btn-horim').className='mode-btn'+(modo==='horim'?' active':'');
  document.getElementById('lan-tot').value='';document.getElementById('lan-efe').value='';document.getElementById('lan-extra').value='';
  if(modo!=='normal'){document.getElementById('lan-ini').value='';document.getElementById('lan-ter').value='';}
  if(modo!=='horim'){document.getElementById('lan-horim-ini').value='';document.getElementById('lan-horim-fim').value='';}
  if(modo!=='frac'){document.getElementById('lan-hfrac').value='';}
}

/* ══ CAMINHÃO-PIPA — VIAGEM OU HORÁRIO ═══════════════════════
   O cadastro de equipamento não tem um campo "tipo" estruturado — a
   identificação é só por texto (modelo). Por isso detectamos o
   caminhão-pipa procurando "pipa" no nome do modelo cadastrado. Para
   esse equipamento, o lançamento pode ser feito por horário (padrão,
   igual aos demais) ou por número de viagens no dia. */
function isPipa(eqId){
  const eq=DB.eqs.find(e=>e.id===eqId);
  return!!(eq&&/pipa/i.test(eq.mod||''));
}
function atualizarCardPipa(){
  const eqId=document.getElementById('lan-eq').value;
  const pipaCard=document.getElementById('lan-pipa-card');
  if(!pipaCard)return;
  const ehPipa=isPipa(eqId);
  pipaCard.style.display=ehPipa?'block':'none';
  if(!ehPipa)setModoLancPipa('horario');
}
function setModoLancPipa(modo){
  const viagem=modo==='viagem';
  const modoEl=document.getElementById('lan-modo-pipa');if(modoEl)modoEl.value=modo;
  const bH=document.getElementById('btn-lan-horario'),bV=document.getElementById('btn-lan-viagem');
  if(bH)bH.className='mode-btn'+(!viagem?' active':'');
  if(bV)bV.className='mode-btn'+(viagem?' active':'');
  const horCard=document.getElementById('lan-horarios-card'),viaCard=document.getElementById('lan-viagens-card');
  const extras=document.getElementById('lan-horas-extras'),efeWrap=document.getElementById('lan-efe-wrap');
  if(horCard)horCard.style.display=viagem?'none':'block';
  if(viaCard)viaCard.style.display=viagem?'block':'none';
  if(extras)extras.style.display=viagem?'none':'block';
  if(efeWrap)efeWrap.style.display=viagem?'none':'block';
}
/* Mesma lógica de viagem/horário, só que para o modal de edição */
function atualizarCardPipaEdit(){
  const eqId=document.getElementById('edt-lan-eq').value;
  const card=document.getElementById('edt-lan-pipa-card');
  if(!card)return;
  const ehPipa=isPipa(eqId);
  card.style.display=ehPipa?'block':'none';
  if(!ehPipa)setModoLancPipaEdit('horario');
}
function setModoLancPipaEdit(modo){
  const viagem=modo==='viagem';
  const modoEl=document.getElementById('edt-lan-modo-pipa');if(modoEl)modoEl.value=modo;
  const bH=document.getElementById('edt-btn-lan-horario'),bV=document.getElementById('edt-btn-lan-viagem');
  if(bH)bH.className='mode-btn'+(!viagem?' active':'');
  if(bV)bV.className='mode-btn'+(viagem?' active':'');
  const viagensWrap=document.getElementById('edt-lan-viagens-wrap');
  const fracSelectWrap=document.getElementById('edt-lan-frac-select-wrap');
  const horasFields=document.getElementById('edt-lan-horas-fields');
  if(viagensWrap)viagensWrap.style.display=viagem?'block':'none';
  if(fracSelectWrap)fracSelectWrap.style.display=viagem?'none':'block';
  if(horasFields)horasFields.style.display=viagem?'none':'block';
}

/* ══ CÁLCULO ══════════════════════════════════════════════ */
const NORMAL_H=9; // jornada normal fixa, usada para calcular horas extras
function ehFimDeSemana(dt){
  if(!dt)return false;
  const p=dt.split('-').map(Number);
  const dia=new Date(p[0],p[1]-1,p[2]).getDay();
  return dia===0||dia===6;
}
(function migrarExtraFimDeSemana(){
  if(localStorage.getItem('ctm_migrado_extra_fds'))return;
  try{
    let alterou=false;
    const atualizados=DB.lans.map(function(l){
      if(l.tot&&ehFimDeSemana(l.dt)&&l.extra!==l.tot){alterou=true;return Object.assign({},l,{extra:l.tot});}
      return l;
    });
    if(alterou)DB.lans=atualizados;
  }catch(e){console.warn('Migracao extra FDS falhou',e);}
  localStorage.setItem('ctm_migrado_extra_fds','1');
})();
function calcH(){
  const modo=document.getElementById('lan-modo-horas').value;
  let totH=0;
  if(modo==='normal'){
    const ini=document.getElementById('lan-ini').value,ter=document.getElementById('lan-ter').value;
    if(!ini||!ter){document.getElementById('lan-tot').value='';document.getElementById('lan-efe').value='';document.getElementById('lan-extra').value='';return;}
    const[h1,m1]=ini.split(':').map(Number),[h2,m2]=ter.split(':').map(Number);
    let totM=(h2*60+m2)-(h1*60+m1);if(totM<0)totM+=1440;totH=totM/60;
  }else if(modo==='horim'){
    const hi=parseFloat(document.getElementById('lan-horim-ini').value);
    const hf=parseFloat(document.getElementById('lan-horim-fim').value);
    if(isNaN(hi)||isNaN(hf)){document.getElementById('lan-tot').value='';document.getElementById('lan-efe').value='';document.getElementById('lan-extra').value='';return;}
    totH=Math.max(0,hf-hi);
  }else{
    totH=parseFloat(document.getElementById('lan-hfrac').value)||0;
  }
  document.getElementById('lan-tot').value=totH>0?fmtH(totH):'';
  const _dtCalc=document.getElementById('lan-dt')?.value||'';
  document.getElementById('lan-extra').value=totH>0?fmtH(ehFimDeSemana(_dtCalc)?totH:Math.max(0,totH-NORMAL_H)):'';
  const par=parseFloat(document.getElementById('lan-par').value)||0;
  const ref=parseFloat(document.getElementById('lan-ref').value)||0;
  const ali=parseFloat(document.getElementById('lan-ali').value)||0;
  // dis NÃO subtrai
  document.getElementById('lan-efe').value=totH>0?fmtH(Math.max(0,totH-par-ref-ali)):'';
}
function fmtH(h){const hh=Math.floor(h);const mm=Math.round((h-hh)*60);return`${String(hh).padStart(2,'0')}h ${String(mm).padStart(2,'0')}m`}
function parseHStr(s){if(!s)return 0;const m=s.match(/(\d+)h\s*(\d+)m/);return m?(parseInt(m[1])+parseInt(m[2])/60):0}

/* ══ LANÇAMENTO ═══════════════════════════════════════════ */
function fillLanSel(){
  const sel=document.getElementById('lan-eq');const cur=sel.value;
  sel.innerHTML='<option value="">— Selecione —</option>'+
    DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  if(cur){sel.value=cur;autoObra();atualizarCardPipa();}
  renderLanList();
}
function salvar(){
  const eqId=document.getElementById('lan-eq').value;const dt=document.getElementById('lan-dt').value;
  if(!eqId||!dt){toast('Selecione equipamento e data!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM',obra:''};
  const modoPipa=document.getElementById('lan-modo-pipa')?.value||'horario';
  const ehViagem=isPipa(eqId)&&modoPipa==='viagem';
  if(ehViagem){
    const viagens=parseInt(document.getElementById('lan-viagens').value)||0;
    if(viagens<=0){toast('Informe o número de viagens!','err');return;}
    DB.lans=[{
      id:uid(),eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac:false,modoPipa:'viagem',
      viagens,ini:'',ter:'',tot:'',
      par:'0',ref:'0',man:'0',ali:'0',dis:'0',extra:'0',
      abs:document.getElementById('lan-abs').value||'0',efe:'',
      ts:new Date().toISOString()
    },...DB.lans];
    limpar();renderLanList();toast(`Lançamento salvo — ${viagens} viagem(ns)!`);
    autoSyncGitHub();
    return;
  }
  const modoH=document.getElementById('lan-modo-horas').value;
  const totHSalvar=parseHStr(document.getElementById('lan-tot').value);
  DB.lans=[{
    id:uid(),eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac:modoH!=='normal',modoH,modoPipa:'horario',
    ini:modoH==='normal'?document.getElementById('lan-ini').value:'',
    ter:modoH==='normal'?document.getElementById('lan-ter').value:'',
    horimIni:modoH==='horim'?document.getElementById('lan-horim-ini').value:'',
    horimFim:modoH==='horim'?document.getElementById('lan-horim-fim').value:'',
    tot:document.getElementById('lan-tot').value,
    par:document.getElementById('lan-par').value||'0',
    ref:document.getElementById('lan-ref').value||'0',
    man:'0',
    ali:document.getElementById('lan-ali').value||'0',
    dis:document.getElementById('lan-dis').value||'0',
    abs:document.getElementById('lan-abs').value||'0',
    efe:document.getElementById('lan-efe').value,
    extra:totHSalvar>0?fmtH(ehFimDeSemana(dt)?totHSalvar:Math.max(0,totHSalvar-NORMAL_H)):'0',
    ts:new Date().toISOString()
  },...DB.lans];
  limpar();renderLanList();toast('Lançamento salvo!');
  autoSyncGitHub();
}
function limpar(){
  ['lan-eq','lan-obra','lan-ini','lan-ter','lan-tot','lan-par','lan-ref',
   'lan-ali','lan-dis','lan-abs','lan-efe','lan-hfrac','lan-horim-ini','lan-horim-fim','lan-viagens','lan-extra']
    .forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  // Limpa registros RDO com obra "undefined" (dados legados corrompidos)
  const rdoLansFix=DB.rdoLans.map(l=>({...l,obra:(l.obra&&l.obra!=='undefined')?l.obra:''}));
  if(JSON.stringify(rdoLansFix)!==JSON.stringify(DB.rdoLans))DB.rdoLans=rdoLansFix;

  document.getElementById('lan-dt').value=todayISO();
  setModo('normal');
  atualizarCardPipa();
  renderLanList();
}

/* ══ LISTA DE LANÇAMENTOS (aba Lançamento) ═══════════════════ */
function renderLanList(){
  const el=document.getElementById('lan-list');if(!el)return;
  const eqId=document.getElementById('lan-eq')?.value||'';
  let lans=[...DB.lans];
  if(eqId)lans=lans.filter(l=>l.eqId===eqId);
  lans.sort((a,b)=>b.dt.localeCompare(a.dt)||b.ts.localeCompare(a.ts));
  const tituloEl=document.getElementById('lan-list-titulo');
  if(tituloEl){
    if(eqId){
      const eq=DB.eqs.find(e=>e.id===eqId);
      tituloEl.textContent=`📋 Lançamentos — ${eq?eq.mod:'Equipamento'} (${lans.length})`;
    }else{
      tituloEl.textContent='📋 Lançamentos Realizados (todos)';
    }
  }
  if(!lans.length){
    el.innerHTML=`<div class="empty"><div class="ei">📄</div><p>${eqId?'Nenhum lançamento para este equipamento':'Nenhum lançamento registrado'}</p></div>`;
    return;
  }
  el.innerHTML='<div class="eqlist">'+lans.map(l=>{
    const viagemMode=l.modoPipa==='viagem';
    const fracTag=(!viagemMode&&l.frac)?'<span class="frac-tag">Frac.</span>':(viagemMode?'<span class="frac-tag">🚚 Viagem</span>':'');
    const hr=viagemMode?`${l.viagens||0} viagem(ns)`:(l.frac?`${l.tot||'—'} (direto)`:`${l.ini||'—'} → ${l.ter||'—'} (${l.tot||'—'})`);
    const linha2=viagemMode
      ?`<div class="eqsub">🚚 ${l.viagens||0} viagem(ns) · ⛽ ${l.abs||0} L</div>`
      :`<div class="eqsub">✅ Efetivas: ${l.efe||'—'} · ⛽ ${l.abs||0} L</div>`;
    return`<div class="eqitem">
      <div style="flex:1;min-width:0">
        <div class="eqname">📅 ${fmtDate(l.dt)} ${fracTag}</div>
        <div class="eqsub">⚙️ ${esc(l.mod)} — ${viagemMode?'🚚':'⏱'} ${hr}</div>
        ${linha2}
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <button class="btn btn-edit btn-sm" onclick="abrirEditLan('${l.id}')">✎ Editar</button>
        <button class="btn btn-er btn-sm" onclick="excluirLanDireto('${l.id}')">✕</button>
      </div>
    </div>`;
  }).join('')+'</div>';
}
function excluirLanDireto(id){
  if(!confirm('Excluir este lançamento?'))return;
  DB.lans=DB.lans.filter(l=>l.id!==id);renderLanList();renderRel();toast('Excluído.');
}

/* ══ EDIÇÃO DE LANÇAMENTO ═════════════════════════════════════ */
function abrirEditLan(id){
  const l=DB.lans.find(x=>x.id===id);if(!l)return;
  const sel=document.getElementById('edt-lan-eq');
  sel.innerHTML=DB.eqs.map(e=>`<option value="${e.id}">${esc(e.mod)} — ${esc(e.emp)}</option>`).join('');
  document.getElementById('edt-lan-id').value=l.id;
  sel.value=l.eqId;
  document.getElementById('edt-lan-dt').value=l.dt;
  document.getElementById('edt-lan-frac').value=l.frac?'1':'0';
  document.getElementById('edt-lan-ini').value=l.ini||'';
  document.getElementById('edt-lan-ter').value=l.ter||'';
  document.getElementById('edt-lan-hfrac').value=l.frac?parseHStr(l.tot):'';
  document.getElementById('edt-lan-par').value=l.par||'0';
  document.getElementById('edt-lan-ref').value=l.ref||'0';
  document.getElementById('edt-lan-ali').value=l.ali||'0';
  document.getElementById('edt-lan-dis').value=l.dis||'0';
  document.getElementById('edt-lan-abs').value=l.abs||'0';
  document.getElementById('edt-lan-viagens').value=l.viagens||'';
  atualizarCardPipaEdit();
  setModoLancPipaEdit(l.modoPipa==='viagem'?'viagem':'horario');
  abrirModalA11y('modal-lan');
}
function fecharModalLan(){fecharModalA11y('modal-lan');}
function salvarEdicaoLan(){
  const id=document.getElementById('edt-lan-id').value;
  const eqId=document.getElementById('edt-lan-eq').value;
  const dt=document.getElementById('edt-lan-dt').value;
  if(!eqId||!dt){toast('Selecione equipamento e data!','err');return;}
  const eq=DB.eqs.find(e=>e.id===eqId)||{mod:'—',emp:'CTM',obra:''};
  const modoPipa=document.getElementById('edt-lan-modo-pipa')?.value||'horario';
  const ehViagem=isPipa(eqId)&&modoPipa==='viagem';
  if(ehViagem){
    const viagens=parseInt(document.getElementById('edt-lan-viagens').value)||0;
    if(viagens<=0){toast('Informe o número de viagens!','err');return;}
    DB.lans=DB.lans.map(l=>l.id===id?{
      ...l,eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac:false,modoPipa:'viagem',
      viagens,ini:'',ter:'',tot:'',par:'0',ref:'0',ali:'0',efe:'',extra:'0',
      abs:document.getElementById('edt-lan-abs').value||'0'
    }:l);
    fecharModalLan();renderLanList();renderRel();toast('Lançamento atualizado!');
    autoSyncGitHub();
    return;
  }
  const frac=document.getElementById('edt-lan-frac').value==='1';
  let totH=0,ini='',ter='';
  if(frac){
    totH=parseFloat(document.getElementById('edt-lan-hfrac').value)||0;
  }else{
    ini=document.getElementById('edt-lan-ini').value;
    ter=document.getElementById('edt-lan-ter').value;
    if(ini&&ter){
      const[h1,m1]=ini.split(':').map(Number),[h2,m2]=ter.split(':').map(Number);
      let totM=(h2*60+m2)-(h1*60+m1);if(totM<0)totM+=1440;totH=totM/60;
    }
  }
  const par=parseFloat(document.getElementById('edt-lan-par').value)||0;
  const ref=parseFloat(document.getElementById('edt-lan-ref').value)||0;
  const ali=parseFloat(document.getElementById('edt-lan-ali').value)||0;
  const lOrig=DB.lans.find(x=>x.id===id);
  const man=parseFloat(lOrig?.man)||0; // campo legado, preservado como estava (não editável mais aqui)
  const efeH=Math.max(0,totH-par-ref-man-ali);
  DB.lans=DB.lans.map(l=>l.id===id?{
    ...l,eqId,mod:eq.mod,emp:eq.emp,obra:eq.obra||'',dt,frac,modoPipa:'horario',viagens:undefined,
    ini,ter,
    tot:totH>0?fmtH(totH):'',
    par:String(par),ref:String(ref),ali:String(ali),
    dis:document.getElementById('edt-lan-dis').value||'0',
    abs:document.getElementById('edt-lan-abs').value||'0',
    efe:totH>0?fmtH(efeH):'',
    extra:totH>0?fmtH(ehFimDeSemana(dt)?totH:Math.max(0,totH-NORMAL_H)):'0'
  }:l);
  fecharModalLan();renderLanList();renderRel();toast('Lançamento atualizado!');
  autoSyncGitHub();
}

